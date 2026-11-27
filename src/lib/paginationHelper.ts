export const PANTHER_PAGE_1_CAPACITY = 540;
export const PANTHER_PAGE_N_CAPACITY = 618;

export const KAVACH_PAGE_1_CAPACITY = 600;
export const KAVACH_PAGE_N_CAPACITY = 740;

// Default alias for backward compatibility
export const PAGE_1_CAPACITY = PANTHER_PAGE_1_CAPACITY;
export const PAGE_N_CAPACITY = PANTHER_PAGE_N_CAPACITY;

const CONTENT_WIDTH = 517; // 595px page - 39px left - 39px right
const SAFETY_PX = 4; // keep a few px free so the editor never clips the last line
const BREAK_ATTR = "data-manual-break";

const isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";

// -------------------------------------------------------------------------------------------------
// Parsing: pages (html strings) -> top-level nodes -> atoms
// -------------------------------------------------------------------------------------------------
type Atom = {
  kind: "block" | "break";
  html: string;
  // list items are split into atoms so long lists flow across pages; they are re-joined per page
  listKey?: number;
  listTag?: "ul" | "ol";
  listOpen?: string;
  liHtml?: string;
  keepWithNext?: boolean;
};

const INLINE_TAGS = new Set(["SPAN", "STRONG", "B", "EM", "I", "U", "S", "A", "BR", "CODE", "FONT", "SUB", "SUP", "MARK", "SMALL"]);
const WRAPPER_TAGS = new Set(["DIV", "SECTION", "ARTICLE", "MAIN", "BODY", "FORM"]);
const BLOCKY_TAGS = new Set(["TABLE", "THEAD", "TBODY", "TFOOT", "TR", "UL", "OL", "BLOCKQUOTE"]);

const isList = (el: Element) => el.tagName === "UL" || el.tagName === "OL";
const isBreakHr = (el: Element) => el.tagName === "HR" && el.getAttribute(BREAK_ATTR) === "true";
const directLis = (el: Element) => Array.from(el.children).filter((c) => c.tagName === "LI");
const olStart = (el: Element) => {
  const n = parseInt(el.getAttribute("start") || "1", 10);
  return Number.isFinite(n) ? n : 1;
};

function collectTopNodes(pages: string[], mergeSeams: boolean): HTMLElement[] {
  const out: HTMLElement[] = [];

  pages.forEach((html, pageIdx) => {
    const startIdx = out.length;
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    let inlineRun: Node[] = [];

    const flushInline = () => {
      if (!inlineRun.length) return;
      const text = inlineRun.map((n) => n.textContent || "").join("");
      if (text.trim() || inlineRun.some((n) => n.nodeType === 1)) {
        const p = document.createElement("p");
        inlineRun.forEach((n) => p.appendChild(n));
        out.push(p);
      }
      inlineRun = [];
    };

    const visit = (node: Node) => {
      if (node.nodeType === 3) {
        if ((node.textContent || "").trim() || inlineRun.length) inlineRun.push(node);
        return;
      }
      if (node.nodeType !== 1) return;
      const el = node as HTMLElement;
      const tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE") return;
      if (INLINE_TAGS.has(tag)) {
        inlineRun.push(el);
        return;
      }
      flushInline();
      if (WRAPPER_TAGS.has(tag)) {
        Array.from(el.childNodes).forEach(visit);
        flushInline();
        return;
      }
      if (tag === "HR") {
        if (isBreakHr(el)) out.push(el); // generic <hr> is dropped
        return;
      }
      out.push(el);
    };

    Array.from(tpl.content.childNodes).forEach(visit);
    flushInline();

    // A list that was split across a page boundary is glued back together before re-paginating
    if (mergeSeams && pageIdx > 0 && startIdx > 0 && startIdx < out.length) {
      const prev = out[startIdx - 1];
      const next = out[startIdx];
      if (isList(prev) && prev.tagName === next.tagName) {
        const continues =
          prev.tagName === "UL" || olStart(next) === olStart(prev) + directLis(prev).length;
        if (continues) {
          directLis(next).forEach((li) => prev.appendChild(li));
          out.splice(startIdx, 1);
        }
      }
    }
  });

  return out;
}

function stripBlockWhitespace(el: Element) {
  const first = el.firstElementChild;
  if (BLOCKY_TAGS.has(el.tagName) || (el.tagName === "LI" && first && /^(P|UL|OL)$/.test(first.tagName))) {
    Array.from(el.childNodes).forEach((n) => {
      if (n.nodeType === 3 && !(n.textContent || "").trim()) el.removeChild(n);
    });
  }
  Array.from(el.children).forEach(stripBlockWhitespace);
}

function isHeadingLike(el: Element): boolean {
  if (/^H[1-6]$/.test(el.tagName)) return true;
  if (el.tagName !== "P") return false;
  const text = (el.textContent || "").trim();
  const only = el.children.length === 1 ? el.firstElementChild : null;
  return !!(text && text.length < 80 && only && /^(STRONG|B)$/.test(only.tagName) && (only.textContent || "").trim() === text);
}

function toAtoms(nodes: HTMLElement[]): Atom[] {
  const atoms: Atom[] = [];
  let listKey = 0;

  for (const el of nodes) {
    if (el.tagName === "HR") {
      atoms.push({ kind: "break", html: `<hr ${BREAK_ATTR}="true">` });
      continue;
    }
    stripBlockWhitespace(el);

    if (isList(el)) {
      const tag = el.tagName.toLowerCase() as "ul" | "ol";
      const lis = directLis(el);
      if (lis.length > 1) {
        const key = ++listKey;
        const base = olStart(el);
        lis.forEach((li, idx) => {
          const open = tag === "ol" ? `<ol start="${base + idx}">` : "<ul>";
          atoms.push({
            kind: "block",
            html: `${open}${li.outerHTML}</${tag}>`,
            listKey: key,
            listTag: tag,
            listOpen: open,
            liHtml: li.outerHTML,
          });
        });
        continue;
      }
    }
    atoms.push({ kind: "block", html: el.outerHTML, keepWithNext: isHeadingLike(el) });
  }
  return atoms;
}

function countPageAtoms(pageHtml: string): number {
  const nodes = collectTopNodes([pageHtml], false);
  let n = 0;
  for (const el of nodes) {
    if (el.tagName === "HR") n += 1;
    else if (isList(el) && directLis(el).length > 1) n += directLis(el).length;
    else n += 1;
  }
  return n;
}

// -------------------------------------------------------------------------------------------------
// Measuring (real DOM, same width / font / line-height / CSS as the editor)
// -------------------------------------------------------------------------------------------------
function getMeasurer(fontSize: number): HTMLDivElement {
  let m = document.getElementById("dom-pagination-measurer") as HTMLDivElement | null;
  if (!m) {
    m = document.createElement("div");
    m.id = "dom-pagination-measurer";
    m.setAttribute("aria-hidden", "true");
    Object.assign(m.style, {
      position: "fixed",
      left: "-9999px",
      top: "-9999px",
      visibility: "hidden",
      pointerEvents: "none",
      zIndex: "-9999",
      margin: "0",
      padding: "0",
    });
    document.body.appendChild(m);
  }
  m.className = "tiptap-content-wrapper tiptap-rendered-content ProseMirror";
  Object.assign(m.style, {
    width: `${CONTENT_WIDTH}px`,
    boxSizing: "border-box",
    fontSize: `${fontSize}px`,
    fontFamily: "var(--font-inter), 'Inter', sans-serif",
    lineHeight: "1.38",
    letterSpacing: "0.005em",
    textAlign: "left",
  });
  m.innerHTML = "";
  return m;
}

function newWrapper(measurer: HTMLDivElement): HTMLDivElement {
  measurer.innerHTML = "";
  const w = document.createElement("div");
  // flow-root: child margins stay INSIDE the box, exactly like inside the editor's padded area
  Object.assign(w.style, { width: "100%", margin: "0", padding: "0", display: "flow-root" });
  measurer.appendChild(w);
  return w;
}

function appendHtml(wrapper: HTMLElement, html: string): Node[] {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  // an empty <p></p> has 0 height in a plain DOM but one full line inside ProseMirror
  holder.querySelectorAll("p,h1,h2,h3,h4,h5,h6").forEach((el) => {
    if (!el.textContent && !el.querySelector("br,img")) el.innerHTML = "<br>";
  });
  const nodes = Array.from(holder.childNodes);
  nodes.forEach((n) => wrapper.appendChild(n));
  return nodes;
}

function paginateAtoms(
  atoms: Atom[],
  fontSize: number,
  cap1: number,
  capN: number,
  signOffConfig: boolean | { hasSignature?: boolean; hasStamp?: boolean } = false
): Atom[][] {
  const measurer = getMeasurer(fontSize);
  let wrapper = newWrapper(measurer);
  const pages: Atom[][] = [[]];
  let cur = 0;

  let reservedBottomPx = 0;
  if (typeof signOffConfig === "object" && signOffConfig !== null) {
    if (signOffConfig.hasSignature) {
      reservedBottomPx = 115;
    } else if (signOffConfig.hasStamp) {
      reservedBottomPx = 75;
    }
  } else if (signOffConfig === true) {
    reservedBottomPx = 115;
  }

  const height = () => wrapper.getBoundingClientRect().height;
  const cap = () => (cur === 0 ? cap1 : capN) - SAFETY_PX;

  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i];

    if (a.kind === "break") {
      pages[cur].push(a);
      cur++;
      pages[cur] = [];
      wrapper = newWrapper(measurer);
      continue;
    }

    const added = appendHtml(wrapper, a.html);
    let over = height() > cap();

    // If this is the last atom and sign-off or stamp is enabled, reserve space for signature block (~115px) or standalone stamp (~75px)
    if (!over && reservedBottomPx > 0 && i === atoms.length - 1 && height() + reservedBottomPx > cap() && pages[cur].length > 0) {
      over = true;
    }

    // keep a heading together with the block that follows it
    if (!over && a.keepWithNext) {
      const nxt = atoms[i + 1];
      if (nxt && nxt.kind === "block") {
        const probe = appendHtml(wrapper, nxt.html);
        over = height() > cap();
        probe.forEach((n) => wrapper.removeChild(n));
      }
    }

    if (over && pages[cur].length > 0) {
      added.forEach((n) => wrapper.removeChild(n));
      cur++;
      pages[cur] = [];
      wrapper = newWrapper(measurer);
      i--; // place the same atom again on the fresh page
      continue;
    }
    pages[cur].push(a);
  }

  measurer.innerHTML = "";
  return pages;
}

function atomsToHtml(page: Atom[]): string {
  let out = "";
  let i = 0;
  while (i < page.length) {
    const a = page[i];
    if (a.listKey !== undefined) {
      let j = i;
      let lis = "";
      while (j < page.length && page[j].listKey === a.listKey) {
        lis += page[j].liHtml;
        j++;
      }
      out += `${a.listOpen}${lis}</${a.listTag}>`;
      i = j;
      continue;
    }
    out += a.html;
    i++;
  }
  return out;
}

function buildPages(pagesAtoms: Atom[][]): string[] {
  const res = pagesAtoms.map((p, idx) => {
    if (p.length === 0) return idx > 0 ? "<p></p>" : ""; // empty page after a manual break
    const html = atomsToHtml(p);
    // a page that only holds a break still needs a paragraph so the cursor can live there
    return p.some((a) => a.kind === "block") ? html : `<p></p>${html}`;
  });
  return res.length ? res : [""];
}

function paginateFromPages(
  pages: string[],
  fontSize: number,
  isPanther: boolean,
  signOffConfig: boolean | { hasSignature?: boolean; hasStamp?: boolean } = false
): string[] {
  const cap1 = isPanther ? PANTHER_PAGE_1_CAPACITY : KAVACH_PAGE_1_CAPACITY;
  const capN = isPanther ? PANTHER_PAGE_N_CAPACITY : KAVACH_PAGE_N_CAPACITY;
  const atoms = toAtoms(collectTopNodes(pages, true));
  if (atoms.length === 0) return [""];
  return buildPages(paginateAtoms(atoms, fontSize, cap1, capN, signOffConfig));
}

// -------------------------------------------------------------------------------------------------
// Public API
// -------------------------------------------------------------------------------------------------

/** Split a full HTML document into A4 pages (hidden-DOM measurement in the browser). */
export function splitEmploymentOfferContent(
  htmlContent: string,
  fontSize: number = 11,
  signOffConfig: boolean | { hasSignature?: boolean; hasStamp?: boolean } = false,
  isPanther: boolean = true
): string[] {
  if (!htmlContent || !htmlContent.trim()) return [""];

  if (isBrowser()) {
    try {
      return paginateFromPages([htmlContent], fontSize, isPanther, signOffConfig);
    } catch (err) {
      console.warn("DOM pagination failed, falling back to math estimation:", err);
    }
  }
  return splitContentMathFallback(htmlContent, fontSize, isPanther, signOffConfig);
}

/**
 * Re-flow already-paginated pages after an edit.
 * Returns NEW pages only when a page boundary really has to move, otherwise null,
 * so untouched pages are never rewritten while the user types.
 */
export function reflowPages(pages: string[], fontSize: number = 11, isPanther: boolean = true): string[] | null {
  if (!isBrowser()) return null;
  try {
    const next = paginateFromPages(pages, fontSize, isPanther);
    const a = pages.map(countPageAtoms);
    const b = next.map(countPageAtoms);
    if (a.length === b.length && a.every((n, i) => n === b[i])) return null;
    return next;
  } catch (err) {
    console.warn("reflowPages failed:", err);
    return null;
  }
}

// -------------------------------------------------------------------------------------------------
// SSR fallback (character estimation) - only used where there is no DOM
// -------------------------------------------------------------------------------------------------
function splitContentMathFallback(
  html: string,
  fontSize: number,
  isPanther: boolean,
  signOffConfig: boolean | { hasSignature?: boolean; hasStamp?: boolean } = false
): string[] {
  const page1Cap = isPanther ? PANTHER_PAGE_1_CAPACITY : KAVACH_PAGE_1_CAPACITY;
  const pageNCap = isPanther ? PANTHER_PAGE_N_CAPACITY : KAVACH_PAGE_N_CAPACITY;
  const charsPerLine = Math.max(50, Math.floor(CONTENT_WIDTH / (fontSize * 0.58)));

  let reservedBottomPx = 0;
  if (typeof signOffConfig === "object" && signOffConfig !== null) {
    if (signOffConfig.hasSignature) {
      reservedBottomPx = 115;
    } else if (signOffConfig.hasStamp) {
      reservedBottomPx = 75;
    }
  } else if (signOffConfig === true) {
    reservedBottomPx = 115;
  }

  const blockRegex = /(<(?:p|ul|ol|h[1-6]|blockquote|table|pre)\b[^>]*>[\s\S]*?<\/(?:p|ul|ol|h[1-6]|blockquote|table|pre)>|<hr\b[^>]*\/?>)/gi;
  const blocks = html.match(blockRegex) || [`<p>${html}</p>`];

  const heightOf = (b: string) => {
    if (/<hr\b/i.test(b)) return 0;
    const text = b.replace(/<[^>]+>/g, " ").trim();
    const rows = (b.match(/<tr\b/gi) || []).length;
    const items = (b.match(/<li\b/gi) || []).length;
    const count = Math.max(rows * 1.5, items, 1);
    const lines = Math.max(count, Math.ceil(text.length / charsPerLine));
    return lines * fontSize * 1.38 + 6;
  };

  const pages: string[][] = [[]];
  let cur = 0;
  let used = 0;
  for (const b of blocks) {
    if (new RegExp(`<hr\\b[^>]*${BREAK_ATTR}="true"`, "i").test(b)) {
      pages[cur].push(b);
      pages[++cur] = [];
      used = 0;
      continue;
    }
    if (/<hr\b/i.test(b)) continue;
    const h = heightOf(b);
    const cap = cur === 0 ? page1Cap : pageNCap;
    const isLastBlock = b === blocks[blocks.length - 1];
    const reserve = isLastBlock ? reservedBottomPx : 0;
    if (used + h + reserve > cap && pages[cur].length > 0) {
      pages[++cur] = [];
      used = 0;
    }
    pages[cur].push(b);
    used += h;
  }
  const out = pages.map((p) => p.join(""));
  return out.length ? out : [""];
}

/** True dynamic page count for a document. */
export function getEmploymentOfferPageCount(
  contentMode: "structured" | "blank" | undefined,
  customBodyContent: string | undefined,
  appointmentTermsCount: number = 8,
  conditionsCount: number = 5,
  additionalNotes?: string,
  isPanther: boolean = true,
  signOffConfig: boolean | { hasSignature?: boolean; hasStamp?: boolean } = false
): number {
  if (contentMode === "blank") {
    if (!customBodyContent || !customBodyContent.trim()) return 1;
    const pages = splitEmploymentOfferContent(customBodyContent, 11, signOffConfig, isPanther);
    return Math.max(1, pages.length);
  }

  if (
    (additionalNotes && additionalNotes.trim().length > 350) ||
    appointmentTermsCount + conditionsCount > 16
  ) {
    return 2;
  }

  return 1;
}
