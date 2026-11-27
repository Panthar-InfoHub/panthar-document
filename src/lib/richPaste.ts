/**
 * lib/richPaste.ts
 *
 * Paste pipeline that KEEPS the formatting of what was copied.
 *
 *  - Clipboard has real semantic HTML (selection copied from ChatGPT, Word, Google Docs, web pages)
 *      -> sanitize with a real DOM parser (no regex surgery) and let ProseMirror parse it.
 *  - Clipboard has only text (ChatGPT's "Copy" button puts MARKDOWN in text/plain)
 *      -> convert markdown to HTML (headings, nested lists, tables, code, bold/italic, links).
 *
 * No keyword heuristics, no forced bolding, no guessing. What you paste is what you get.
 */
import { formatMarkdownToCleanHTML } from "./pasteHelper";

// Only very specific scraped-letterhead strings from your own preview. Nothing generic.
const NOISE_PATTERNS: RegExp[] = [
  /PANTHAR\s+INFOHUB\s+PVT\s+LTD[\s\S]*?connect@pantharinfohub\.com\s*/gi,
  /KavachXPanthar\s+Infohub[\s\S]*?Apply\s*StampPrintSave\s*RecordDownload\s*PDF\s*/gi,
  /Head\s+Office\s*:-[\s\S]*?(?:Maharashtra\s*India|284001)/gi,
  /Editor\s+KX-DOC-[0-9\-]+[A-Z]*\s*/gi,
  /\bCIN\s*:\s*[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}\b/g,
  /<p\b[^>]*>\s*(?:Panther|Panthar|KavachX?)\s*Watermark\s*<\/p>/gi,
  /^[•▪\-*]?\s*(?:Panther|Panthar|KavachX?)\s*Watermark\s*$/gim,
];

export function stripLetterheadNoise(input: string): string {
  let out = input;
  for (const re of NOISE_PATTERNS) out = out.replace(re, "");
  return out;
}

// -------------------------------------------------------------------------------------------------
// HTML sanitizer (DOM based)
// -------------------------------------------------------------------------------------------------
const DROP_SELECTOR =
  "script,style,meta,link,title,button,svg,iframe,object,embed,form,input,select,textarea,noscript,img,picture,video,audio,canvas,hr";

// Inline style props worth keeping: alignment + bold/italic/underline coming from Word / Docs spans + table widths.
const KEEP_STYLE_PROPS = new Set([
  "text-align",
  "font-weight",
  "font-style",
  "text-decoration",
  "text-decoration-line",
  "width",
  "min-width",
]);

function filterStyle(style: string | null): string {
  if (!style) return "";
  return style
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((decl) => KEEP_STYLE_PROPS.has((decl.split(":")[0] || "").trim().toLowerCase()))
    .join("; ");
}

function unwrap(el: Element) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  parent.removeChild(el);
}

export function sanitizeClipboardHtml(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") return html;

  const prepared = html.replace(/<!--\s*(?:Start|End)Fragment\s*-->/gi, "");
  const doc = new DOMParser().parseFromString(prepared, "text/html");
  const body = doc.body;

  body.querySelectorAll(DROP_SELECTOR).forEach((n) => n.remove());

  // remove comments
  const walker = doc.createTreeWalker(body, NodeFilter.SHOW_COMMENT);
  const comments: Node[] = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((c) => c.parentNode?.removeChild(c));

  // normalize attributes: keep only what the editor schema can actually use
  Array.from(body.querySelectorAll("*")).forEach((el) => {
    const tag = el.tagName;
    if (tag === "BR" && /Apple-interchange-newline/.test(el.getAttribute("class") || "")) {
      el.remove();
      return;
    }
    const keep: Record<string, string> = {};

    if (tag === "A") {
      const href = el.getAttribute("href") || "";
      if (/^(https?:|mailto:|tel:)/i.test(href)) keep.href = href;
    }
    if (tag === "OL") {
      const start = el.getAttribute("start");
      if (start && /^\d+$/.test(start)) keep.start = start;
    }
    if (tag === "TD" || tag === "TH") {
      for (const k of ["colspan", "rowspan", "colwidth"]) {
        const v = el.getAttribute(k);
        if (v && /^[\d,]+$/.test(v)) keep[k] = v;
      }
    }
    if (tag === "COL") {
      const width = el.getAttribute("width");
      if (width) keep.width = width;
    }
    if (tag === "TABLE") {
      keep.class = "document-table";
    }
    if (tag === "CODE") {
      const m = /language-[\w+#.-]+/.exec(el.getAttribute("class") || "");
      if (m) keep.class = m[0];
    }

    let style = filterStyle(el.getAttribute("style"));
    const align = el.getAttribute("align");
    if (align && /^(left|center|right|justify)$/i.test(align) && !/text-align/i.test(style)) {
      style = `text-align: ${align.toLowerCase()}${style ? "; " + style : ""}`;
    }
    if (style) keep.style = style;

    for (const name of el.getAttributeNames()) el.removeAttribute(name);
    for (const [k, v] of Object.entries(keep)) el.setAttribute(k, v);
  });

  // spans / fonts that carry nothing are just noise
  Array.from(body.querySelectorAll("span,font")).forEach((el) => {
    if (el.tagName === "FONT" || el.attributes.length === 0) unwrap(el);
  });

  return body.innerHTML;
}

// -------------------------------------------------------------------------------------------------
// Markdown -> HTML
// -------------------------------------------------------------------------------------------------
export function markdownToHtml(text: string): string {
  const src = text
    .replace(/\r\n?/g, "\n")
    // typographic bullets -> markdown bullets
    .replace(/^(\s*)[•▪●◦‣⁃]\s+/gm, "$1- ")
    .replace(/\u00a0/g, " ");
  const html = formatMarkdownToCleanHTML(src);
  return sanitizeClipboardHtml(html);
}

// -------------------------------------------------------------------------------------------------
// Entry point used by the editor
// -------------------------------------------------------------------------------------------------
const SEMANTIC_HTML = /<(?:p|h[1-6]|ul|ol|li|table|pre|blockquote|strong|b|em|i|u|a|s|code)\b/i;

/**
 * @param text  clipboard text/plain
 * @param html  clipboard text/html (may be empty)
 * @returns clean HTML ready for ProseMirror to parse ("" = nothing to paste)
 */
export function clipboardToHtml(text: string, html?: string): string {
  if (html && SEMANTIC_HTML.test(html)) {
    return sanitizeClipboardHtml(stripLetterheadNoise(html));
  }
  if (!text || !text.trim()) return "";
  return markdownToHtml(stripLetterheadNoise(text));
}
