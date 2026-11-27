/**
 * Smart Paste and Markdown Formatter for Tiptap Editor
 * Preserves ChatGPT formatting, bold headings, HTML lists (<ol>, <ul>, <li>), and spaces.
 */

function formatInlineMarkdown(str: string): string {
  if (!str) return "";

  let cleaned = str
    // Convert complete **bold** or __bold__ to <strong>
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    // Fix broken/mismatched *bold** or **bold* from clipping
    .replace(/(^|[^\*])\*([^*\n]+)\*\*(?!\*)/g, "$1<strong>$2</strong>")
    .replace(/(^|[^\*])\*\*([^*\n]+)\*(?!\*)/g, "$1<strong>$2</strong>")
    // Convert *italic* or _italic_ to <em>
    .replace(/(^|[^\*])\*([^*\n\s][^*\n]*?[^*\n\s])\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/(^|[^_])_([^_ \n][^_ \n]*?[^_ \n])_(?!_)/g, "$1<em>$2</em>")
    // Strip any remaining orphaned asterisks at boundary
    .replace(/^\*+\s*/, "")
    .replace(/\s*\*+$/, "");

  // Clean any standalone asterisks left over anywhere in the line
  cleaned = cleaned.replace(/\s*\*+\s*/g, " ");

  return cleaned.trim();
}

/**
 * Un-squashes stuck headings, numbered clauses, bullet points, and sentences
 * that have lost spacing or newlines during copy-paste from ChatGPT or PDFs.
 */
export function unSquashInlineHeadingsAndClauses(text: string): string {
  if (!text) return "";

  let cleaned = text;

  // 1. Separate stuck numbered corporate headings from preceding sentences:
  // e.g. "communicated by the Company.5. INTELLECTUAL PROPERTY RIGHTS" -> "Company.\n\n5. INTELLECTUAL PROPERTY RIGHTS"
  // e.g. "notice requirements.9. BREACH OF AGREEMENT" -> "requirements.\n\n9. BREACH OF AGREEMENT"
  // e.g. "confidentiality.10. NO EMPLOYMENT GUARANTEE" -> "confidentiality.\n\n10. NO EMPLOYMENT GUARANTEE"
  // Also supports subheadings like "8.1 Digital Security", "8.2 Physical Security"
  cleaned = cleaned.replace(
    /([a-zA-Z0-9.:;,\)])\s*(\b\d+(?:\.\d+)*[\.\)]\s*(?:[A-Z0-9\s,&\/\-\(\)]+)?(?:OBLIGATIONS|DATA SECURITY|NON-DISCLOSURE|RETURN|EXCEPTIONS|BREACH|PURPOSE|CONFIDENTIALITY|GOVERNING|TERM|DEFINITIONS|WARRANTIES|INDEMNIFICATION|TERMINATION|POSITION|COMMUNICATION|PERFORMANCE|INTELLECTUAL PROPERTY|SCOPE|COMPENSATION|GENERAL|NO EMPLOYMENT|SECURITY|RESTRICTIONS|INFORMATION)[A-Z0-9\s,&\/\-\(\)]*)/g,
    "$1\n\n$2"
  );

  // 2. Separate all-caps heading from immediately stuck body text:
  // e.g. "5. INTELLECTUAL PROPERTY RIGHTSAll work products" -> "5. INTELLECTUAL PROPERTY RIGHTS\n\nAll work products"
  // e.g. "8. EXCEPTIONS TO CONFIDENTIALITYThe obligations" -> "8. EXCEPTIONS TO CONFIDENTIALITY\n\nThe obligations"
  // e.g. "9. BREACH OF AGREEMENTAny unauthorized" -> "9. BREACH OF AGREEMENT\n\nAny unauthorized"
  // e.g. "7. RETURN AND DELETION OF COMPANY MATERIALS Upon completion" -> "7. RETURN AND DELETION OF COMPANY MATERIALS\n\nUpon completion"
  cleaned = cleaned.replace(
    /(\b\d+(?:\.\d+)*[\.\)]\s+[A-Z0-9\s,&\/\-\(\)]*?[A-Z]{3,})([A-Z][a-z])/g,
    "$1\n\n$2"
  );

  // 3. If a bullet line has stuck sentences (period followed by capital letter without space), split onto separate bullet lines!
  // e.g. "• Use strong passwords.Do not share credentials.Store documents..." -> "• Use strong passwords.\n• Do not share credentials.\n• Store documents..."
  // e.g. "• Is publicly available...Was lawfully known...Is lawfully received..." -> "• Is publicly available...\n• Was lawfully known...\n• Is lawfully received..."
  cleaned = cleaned.replace(/(^[•▪\-]\s+.*$)/gm, (bulletLine) => {
    return bulletLine.replace(/([a-z0-9\)])\.([A-Z])/g, "$1.\n• $2");
  });

  // 3. Fix stuck sentences with missing space after period:
  // e.g. "approval.Attempt" -> "approval. Attempt"
  // e.g. "permissions.The Intern" -> "permissions. The Intern"
  // e.g. "Intern.Was lawfully" -> "Intern. Was lawfully"
  // e.g. "Company.Is lawfully" -> "Company. Is lawfully"
  // e.g. "Agreement.In the event" -> "Agreement. In the event"
  // e.g. "available.The Intern" -> "available. The Intern"
  cleaned = cleaned.replace(
    /([a-z0-9\)])\.(?!\s|$|com|io|in|net|org)([A-Z])/g,
    (match, p1, p2, offset, str) => {
      const before = str.slice(Math.max(0, offset - 10), offset + 1);
      if (/(?:Pvt|Ltd|Inc|Corp|Co|e\.g|i\.e|No|Dr|Mr|Mrs|Ms)$/i.test(before)) {
        return match;
      }
      return `${p1}. ${p2}`;
    }
  );

  return cleaned;
}

/**
 * Ensures all section headings, numbered clauses, and key terms in HTML are bold (<strong>).
 * Also splits squashed headings from introductory sentences and numbered clauses.
 */
export function ensureSectionHeadingsBold(html: string): string {
  if (!html || !html.trim()) return "";

  let cleaned = html;

  // 1. Wrap standalone numbered section headings in <p> with <strong> if not already wrapped
  // Supports both integer (3. OBLIGATIONS) and decimal (8.1 Digital Security, 8.2 Physical Security)
  cleaned = cleaned.replace(
    /<p(?:\s+[^>]*)?>\s*((?:\d+(?:\.\d+)+|\d+[\.\)])\s+[A-Za-z0-9\s,&\/\-\(\)]{3,})\s*<\/p>/g,
    "<p><strong>$1</strong></p>"
  );

  // 2. Wrap known corporate section keywords in <p> with <strong>
  cleaned = cleaned.replace(
    /<p(?:\s+[^>]*)?>\s*((?:\d+(?:\.\d+)+|\d+[\.\)])\s+(?:OBLIGATIONS|DATA SECURITY|NON-DISCLOSURE|RETURN|EXCEPTIONS|BREACH|PURPOSE|CONFIDENTIALITY|GOVERNING|TERM|DEFINITIONS|WARRANTIES|INDEMNIFICATION|TERMINATION|POSITION|COMMUNICATION|PERFORMANCE|INTELLECTUAL PROPERTY|SCOPE|COMPENSATION|GENERAL|NO EMPLOYMENT|SECURITY|RESTRICTIONS|INFORMATION)[^<]*)\s*<\/p>/gi,
    "<p><strong>$1</strong></p>"
  );

  // 3. Wrap Preamble titles in <strong>
  cleaned = cleaned.replace(
    /<p(?:\s+[^>]*)?>\s*(Terms\s+(?:of|and|&)\s+Conditions[:\s]*)\s*<\/p>/gi,
    "<p><strong>$1</strong></p>"
  );
  cleaned = cleaned.replace(
    /<p(?:\s+[^>]*)?>\s*(NON-DISCLOSURE\s+AGREEMENT\s*(?:\([^)]*\))?)\s*<\/p>/gi,
    "<p><strong>$1</strong></p>"
  );
  cleaned = cleaned.replace(
    /<p(?:\s+[^>]*)?>\s*(RECITALS)\s*<\/p>/gi,
    "<p><strong>$1</strong></p>"
  );

  // Clean empty paragraphs created by splitting
  cleaned = cleaned.replace(/<p\b[^>]*>\s*<\/p>/gi, "");

  // Clean any duplicate nested <strong> tags
  cleaned = cleaned.replace(/<strong>\s*<strong>/gi, "<strong>").replace(/<\/strong>\s*<\/strong>/gi, "</strong>");

  return cleaned;
}

/**
 * Automatically absorbs orphaned <p> blocks that follow a <ul> (such as "Not disclose...", "Do not share...",
 * "Prevent unauthorized...") back into the active list as clean <li> items.
 */
export function repairOrphanedParagraphsIntoList(html: string): string {
  if (!html || !html.includes("</ul>")) return html;

  const listActionVerbRegex =
    /^(?:&nbsp;|\s)*(?:[•▪\-\*]\s*)?(?:Not\b|Do\b|Don't\b|Ensure\b|Protect\b|Store\b|Avoid\b|Follow\b|Keep\b|Prevent\b|Return\b|Dispose\b|Immediately\b|Publish\b|Upload\b|Discuss\b|Use\b|Was\b|Is\b|They\b|Allow\b|Transfer\b|Install\b|Attempt\b|Maintain\b|Disclose\b|Copy\b|Share\b|Inform\b|Take\b|Report\b|Comply\b|Provide\b|Refrain\b|Acknowledge\b|Agree\b)/i;

  let repaired = html;
  const absorbRegex = /(<\/ul>)\s*<p\b[^>]*>((?:&nbsp;|\s)*(?:[•▪\-\*]\s*)?[A-Za-z0-9][\s\S]*?)<\/p>/i;

  let iterations = 0;
  while (iterations < 60 && absorbRegex.test(repaired)) {
    repaired = repaired.replace(absorbRegex, (match, _closeUl, pContent) => {
      const cleanContent = pContent
        .replace(/^(?:&nbsp;|\s)+/, "")
        .replace(/^[•▪\-\*\+]\s+/, "")
        .trim();

      // Stop absorbing if it's a bold heading, ends with colon, is a section heading, or is too long
      if (
        /<strong>/i.test(cleanContent) ||
        /:$/.test(cleanContent) ||
        cleanContent.length > 350 ||
        /^(?:\d+(?:\.\d+)*[\.\)]\s+[A-Za-z])/i.test(cleanContent) ||
        /^<h[1-6]\b/i.test(pContent)
      ) {
        return match;
      }

      // Absorb the orphaned paragraph as a clean list item!
      return `<li>${cleanContent}</li></ul>`;
    });
    iterations++;
  }

  return repaired;
}

/**
 * Cleans rich HTML pasted from browsers or ChatGPT while preserving semantic tags:
 * <p>, <ul>, <ol>, <li>, <strong>, <b>, <em>, <i>, <u>, <h1>-<h6>, <br>
 */
export function cleanAndPreserveSemanticHTML(html: string): string {
  if (!html || !html.trim()) return "";

  let cleaned = html;

  // 1. Remove scraped letterhead header & footer noise if copied from preview
  cleaned = cleaned.replace(/PANTHAR\s+INFOHUB\s+PVT\s+LTD[\s\S]*?connect@pantharinfohub\.com\s*/gi, "");
  cleaned = cleaned.replace(/KavachXPanthar\s+Infohub[\s\S]*?Apply\s*StampPrintSave\s*RecordDownload\s*PDF\s*/gi, "");
  cleaned = cleaned.replace(/Head\s+Office\s*:-[\s\S]*?(?:Maharashtra\s*India|284001)/gi, "");
  cleaned = cleaned.replace(/Geeta\s+Omprakash\s+Silotiya[\s\S]*?Maharashtra\s*India/gi, "");
  cleaned = cleaned.replace(/Office\s*:-[\s\S]*?284001/gi, "");
  cleaned = cleaned.replace(/SK\s+Tower\s+3rd\s+Floor[\s\S]*?284001/gi, "");
  cleaned = cleaned.replace(/CIN\s*[:\-]\s*[A-Z0-9\s:]+/gi, "");
  cleaned = cleaned.replace(/\+91[\s\-0-9]+\s+pantharinfohub\.com/gi, "");
  cleaned = cleaned.replace(/Office\s+no\.\s*7,\s*Janki\s+Tower,\s*Kopri,\s*Thane\s*\(east\)\s*Maharashtra\.\s*/gi, "");
  cleaned = cleaned.replace(/Editor\s+KX-DOC-[0-9\-]+[A-Z]*\s*/gi, "");
  cleaned = cleaned.replace(/<img\b[^>]*(?:watermark|panther|kavach|logo)[^>]*\/?>/gi, "");
  cleaned = cleaned.replace(/<img\b(?![^>]*src=["']https?:\/\/)[^>]*\/?>/gi, "");
  cleaned = cleaned.replace(/<p\b[^>]*>\s*(?:Panther|Panthar|KavachX?)\s*Watermark\s*<\/p>/gi, "");
  cleaned = cleaned.replace(/^[•▪\-\*]?\s*(?:Panther|Panthar|KavachX?)\s*Watermark\s*$/gim, "");

  // 2. Remove document metadata tags
  cleaned = cleaned.replace(/<!DOCTYPE[^>]*>/gi, "");
  cleaned = cleaned.replace(/<\/?(?:html|head|meta|link|body)\b[^>]*>/gi, "");
  cleaned = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

  // 3. Convert and preserve semantic marks and formatting BEFORE stripping styles
  // Bold
  cleaned = cleaned.replace(
    /<(?:span|div|p|b|em|td|li)\b[^>]*style="[^"]*font-weight:\s*(?:bold|[6789]00)[^"]*"[^>]*>([\s\S]*?)<\/(?:span|div|p|b|em|td|li)>/gi,
    "<strong>$1</strong>"
  );
  cleaned = cleaned.replace(
    /<(?:span|div|p|b|em|td|li)\b[^>]*class="[^"]*(?:font-bold|font-semibold|bold|fw-bold)[^"]*"[^>]*>([\s\S]*?)<\/(?:span|div|p|b|em|td|li)>/gi,
    "<strong>$1</strong>"
  );
  cleaned = cleaned.replace(/<b\b[^>]*>([\s\S]*?)<\/b>/gi, "<strong>$1</strong>");

  // Italic
  cleaned = cleaned.replace(
    /<(?:span|div|p|em|td|li)\b[^>]*style="[^"]*font-style:\s*italic[^"]*"[^>]*>([\s\S]*?)<\/(?:span|div|p|em|td|li)>/gi,
    "<em>$1</em>"
  );
  cleaned = cleaned.replace(/<i\b[^>]*>([\s\S]*?)<\/i>/gi, "<em>$1</em>");

  // Underline
  cleaned = cleaned.replace(
    /<(?:span|div|p|td|li)\b[^>]*style="[^"]*text-decoration:\s*(?:underline)[^"]*"[^>]*>([\s\S]*?)<\/(?:span|div|p|td|li)>/gi,
    "<u>$1</u>"
  );

  // Strikethrough
  cleaned = cleaned.replace(
    /<(?:span|div|p|td|li)\b[^>]*style="[^"]*text-decoration:\s*(?:line-through)[^"]*"[^>]*>([\s\S]*?)<\/(?:span|div|p|td|li)>/gi,
    "<s>$1</s>"
  );
  cleaned = cleaned.replace(/<(?:strike|del)\b[^>]*>([\s\S]*?)<\/(?:strike|del)>/gi, "<s>$1</s>");

  // Preserve <h1-h6> headings! Clean internal attributes while preserving text-align
  cleaned = cleaned.replace(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (_match, level, attrs, inner) => {
    const alignMatch = attrs.match(/(?:text-align:\s*(center|right|justify|left)|align=["'](center|right|justify|left)["'])/i);
    const align = alignMatch ? (alignMatch[1] || alignMatch[2]).toLowerCase() : "";
    const styleAttr = align ? ` style="text-align: ${align};"` : "";
    return `<h${level}${styleAttr}>${inner}</h${level}>`;
  });

  // Convert align attributes to style="text-align: ..."
  cleaned = cleaned.replace(/\balign=["'](center|right|justify|left)["']/gi, 'style="text-align: $1;"');

  // 4. Convert inline markdown asterisks inside HTML paragraphs (e.g. <p>**Title**</p>) to <strong>
  cleaned = cleaned.replace(/\*\*([^*<]+)\*\*/g, "<strong>$1</strong>");

  // 5. Remove styling attributes that interfere with A4 formatting, EXCEPT text-align
  cleaned = cleaned.replace(/\s*style=["']([^"']*)["']/gi, (_match, styleContent) => {
    const alignMatch = styleContent.match(/text-align:\s*(center|right|justify|left)/i);
    if (alignMatch) {
      return ` style="text-align: ${alignMatch[1].toLowerCase()};"`;
    }
    return "";
  });
  cleaned = cleaned.replace(/\s*class="[^"]*"/gi, "");
  cleaned = cleaned.replace(/\s*id="[^"]*"/gi, "");

// 6. Unwrap unnecessary span/font tags while keeping inner text (preserve colgroup/col for table layout)
  cleaned = cleaned.replace(/<\/?(?:span|font)\b[^>]*>/gi, "");

  // 7. Safely unwrap block containers (div, section, article) so inner <p>, <ul>, <ol> stay valid
  cleaned = cleaned.replace(/<\/?(?:article|section)\b[^>]*>/gi, "");
  cleaned = cleaned.replace(/<div\b[^>]*>([\s\S]*?)<\/div>/gi, (_match, inner) => {
    if (/<(?:p|ul|ol|h[1-6]|table|blockquote)\b/i.test(inner)) {
      return inner;
    }
    return `<p>${inner}</p>`;
  });
  cleaned = cleaned.replace(/<\/?div\b[^>]*>/gi, "");

  // 8. Fix stuck sentences with missing space after period before a capital letter
  cleaned = cleaned.replace(
    /([a-z0-9\)])\.(?!\s|$|com|io|in|net|org|<)([A-Z])/g,
    (match, p1, p2, offset, str) => {
      const before = str.slice(Math.max(0, offset - 10), offset + 1);
      if (/(?:Pvt|Ltd|Inc|Corp|Co|e\.g|i\.e|No|Dr|Mr|Mrs|Ms)$/i.test(before)) {
        return match;
      }
      return `${p1}. ${p2}`;
    }
  );

  // 8.1. Split <p> tags containing <br> into individual <p> tags
  cleaned = cleaned.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_match, inner) => {
    if (inner.includes("<br")) {
      const parts = inner
        .split(/<br\s*\/?>/gi)
        .map((p: string) => p.trim())
        .filter(Boolean);
      return parts.map((p: string) => `<p>${p}</p>`).join("");
    }
    return `<p>${inner}</p>`;
  });

  // 8.2. Transform paragraphs starting with bullet symbols (•, ▪, -, *, +) into semantic <ul><li>
  cleaned = cleaned.replace(
    /<p\b[^>]*>\s*(?:&nbsp;|\s)*[•▪\-\*\+]\s*([\s\S]*?)<\/p>/gi,
    "<ul><li>$1</li></ul>"
  );

  // 8.3. Transform paragraphs starting with numbers into semantic <ol><li>
  cleaned = cleaned.replace(
    /<p\b[^>]*>\s*(?:&nbsp;|\s)*(\d+)[\.\)]\s+((?!<strong>)[\s\S]*?)<\/p>/gi,
    (_match, num, body) => {
      if (
        /^(?:OBLIGATIONS|DATA SECURITY|NON-DISCLOSURE|RETURN|EXCEPTIONS|BREACH|PURPOSE|CONFIDENTIALITY|GOVERNING|TERM|DEFINITIONS|WARRANTIES|INDEMNIFICATION|TERMINATION|POSITION|COMMUNICATION|PERFORMANCE|INTELLECTUAL PROPERTY|SCOPE|COMPENSATION|GENERAL|SECURITY|RESTRICTIONS|INFORMATION)/i.test(
          body.trim()
        )
      ) {
        return _match;
      }
      return `<ol start="${num}"><li>${body.trim()}</li></ol>`;
    }
  );

  // 8.4. Coalesce consecutive lists
  cleaned = cleaned
    .replace(/<\/ul>\s*<ul\b[^>]*>/gi, "")
    .replace(/<\/ol>\s*<ol\b[^>]*>/gi, "");

  // 9. Ensure clean spacing inside single-paragraph list items (without swallowing multiple paragraphs)
  cleaned = cleaned.replace(/<li\b[^>]*>\s*<p\b[^>]*>([^<]*(?:<(?!\/?p\b)[^<]*)*)<\/p>\s*<\/li>/gi, "<li>$1</li>");

  // 10. Process headings and un-squash clauses
  cleaned = ensureSectionHeadingsBold(cleaned);

  // 11. Remove empty paragraphs
  cleaned = cleaned.replace(/<p\b[^>]*>\s*(?:&nbsp;|\s)*<\/p>/gi, "");
  cleaned = cleaned.replace(/(<p>\s*<\/p>\s*)+/gi, "");

  // 12. Automatically absorb any broken orphaned list paragraphs (<p>Not disclose...</p>) following <ul>
  cleaned = repairOrphanedParagraphsIntoList(cleaned);

  // Coalesce lists again after absorption
  cleaned = cleaned
    .replace(/<\/ul>\s*<ul\b[^>]*>/gi, "")
    .replace(/<\/ol>\s*<ol\b[^>]*>/gi, "");

  return cleaned.trim();
}

/**
 * Parses GitHub-flavored Markdown tables into clean HTML <table> elements.
 * Handles header row, divider row with alignments (:---, :---:, ---:), and data rows.
 */
export function parseMarkdownTables(text: string): string {
  if (!text || !text.includes("|")) return text;

  const lines = text.split("\n");
  const resultLines: string[] = [];
  let i = 0;

  const splitRow = (line: string): string[] => {
    let s = line.trim();
    if (s.startsWith("|")) s = s.slice(1);
    if (s.endsWith("|")) s = s.slice(0, -1);
    return s.split("|").map((c) => c.trim());
  };

  const isSep = (line: string): boolean => {
    const parts = splitRow(line);
    return parts.length >= 2 && parts.every((p) => /^:?-{2,}:?$/.test(p));
  };

  const isRow = (line: string): boolean => {
    const s = line.trim();
    return s.includes("|") && splitRow(s).length >= 2;
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (isRow(trimmed) && i + 1 < lines.length && isSep(lines[i + 1])) {
      const headerCells = splitRow(trimmed);
      const sepCells = splitRow(lines[i + 1]);
      const alignments = sepCells.map((sep) => {
        const left = sep.startsWith(":");
        const right = sep.endsWith(":");
        if (left && right) return "center";
        if (right) return "right";
        return "left";
      });

      i += 2; // skip header & separator
      const dataRows: string[][] = [];

      while (i < lines.length && isRow(lines[i]) && !isSep(lines[i])) {
        dataRows.push(splitRow(lines[i]));
        i++;
      }

      let tableHtml = `<table class="document-table"><thead><tr>`;
      headerCells.forEach((h, idx) => {
        const align = alignments[idx] || "left";
        const alignStyle = `text-align: ${align};`;
        tableHtml += `<th style="${alignStyle}">${formatInlineMarkdown(h)}</th>`;
      });
      tableHtml += `</tr></thead><tbody>`;

      for (const row of dataRows) {
        tableHtml += `<tr>`;
        for (let idx = 0; idx < headerCells.length; idx++) {
          const cell = row[idx] !== undefined ? row[idx] : "";
          const align = alignments[idx] || "left";
          const alignStyle = `text-align: ${align};`;
          tableHtml += `<td style="${alignStyle}">${formatInlineMarkdown(cell)}</td>`;
        }
        tableHtml += `</tr>`;
      }
      tableHtml += `</tbody></table>`;

      resultLines.push(tableHtml);
      continue;
    }

    resultLines.push(line);
    i++;
  }

  return resultLines.join("\n");
}

/**
 * Detects and parses Tab-Separated Values (TSV) from Excel or Google Sheets into HTML tables.
 */
export function parseTsvTables(text: string): string {
  if (!text || !text.includes("\t")) return text;

  const lines = text.split("\n");
  const resultLines: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.includes("\t")) {
      const tsvRows: string[][] = [];
      let j = i;
      while (j < lines.length && lines[j].includes("\t")) {
        const cols = lines[j].split("\t").map((c) => c.trim());
        if (cols.length >= 2) {
          tsvRows.push(cols);
        } else {
          break;
        }
        j++;
      }

      if (tsvRows.length >= 2) {
        const maxCols = Math.max(...tsvRows.map((r) => r.length));
        let tableHtml = `<table class="document-table"><thead><tr>`;
        const headerRow = tsvRows[0];
        for (let colIdx = 0; colIdx < maxCols; colIdx++) {
          const val = headerRow[colIdx] || "";
          tableHtml += `<th>${formatInlineMarkdown(val)}</th>`;
        }
        tableHtml += `</tr></thead><tbody>`;

        for (let rowIdx = 1; rowIdx < tsvRows.length; rowIdx++) {
          tableHtml += `<tr>`;
          const row = tsvRows[rowIdx];
          for (let colIdx = 0; colIdx < maxCols; colIdx++) {
            const val = row[colIdx] || "";
            tableHtml += `<td>${formatInlineMarkdown(val)}</td>`;
          }
          tableHtml += `</tr>`;
        }
        tableHtml += `</tbody></table>`;

        resultLines.push(tableHtml);
        i = j;
        continue;
      }
    }
    resultLines.push(line);
    i++;
  }

  return resultLines.join("\n");
}

/**
 * Parses Markdown or plain text into semantic HTML with proper <ol>, <ul>, <p>, <strong>.
 */
export function formatMarkdownToCleanHTML(raw: string): string {
  if (!raw || !raw.trim()) return "";

  // 0. Normalize CRLF line endings & un-squash headings/clauses
  let text = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  text = unSquashInlineHeadingsAndClauses(text);

  // 1. Remove scraped letterhead header & footer noise
  text = text.replace(/PANTHAR\s+INFOHUB\s+PVT\s+LTD[\s\S]*?connect@pantharinfohub\.com\s*/gi, "");
  text = text.replace(/KavachXPanthar\s+Infohub[\s\S]*?Apply\s*StampPrintSave\s*RecordDownload\s*PDF\s*/gi, "");
  text = text.replace(/Head\s+Office\s*:-[\s\S]*?(?:Maharashtra\s*India|284001)/gi, "");
  text = text.replace(/Geeta\s+Omprakash\s+Silotiya[\s\S]*?Maharashtra\s*India/gi, "");
  text = text.replace(/Office\s*:-[\s\S]*?284001/gi, "");
  text = text.replace(/SK\s+Tower\s+3rd\s+Floor[\s\S]*?284001/gi, "");
  text = text.replace(/CIN\s*[:\-]\s*[A-Z0-9\s:]+/gi, "");
  text = text.replace(/\+91[\s\-0-9]+\s+pantharinfohub\.com/gi, "");
  text = text.replace(/Office\s+no\.\s*7,\s*Janki\s+Tower,\s*Kopri,\s*Thane\s*\(east\)\s*Maharashtra\.\s*/gi, "");
  text = text.replace(/Editor\s+KX-DOC-[0-9\-]+[A-Z]*\s*/gi, "");
  text = text.replace(/^[•▪\-\*]?\s*(?:Panther|Panthar|KavachX?)\s*Watermark\s*$/gim, "");

  // Strip raw markdown horizontal dividers (e.g. "---", "***", "___")
  text = text.replace(/^\s*[-*_]{3,}\s*$/gm, "");
  text = text.replace(/<hr\b[^>]*\/?>/gi, "");

  // 2. Decode common HTML entities if present
  text = text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

  // 3. Un-squash numbered section headings: e.g. "form. 3. OBLIGATIONS OF THE INTERN The Intern agrees..."
  text = text.replace(
    /([a-zA-Z0-9.:;,\)])\s+(\d+[\.\)]\s+[A-Z0-9,&\/\-\(\)]+(?:\s+[A-Z0-9,&\/\-\(\)]+)*)(?=\s+[A-Z][a-z]|\s*$)/g,
    "$1\n\n$2\n\n"
  );

  // Un-squash section heading from subsequent introductory clause if still together
  text = text.replace(
    /(\d+[\.\)]\s+[A-Z0-9,&\/\-\(\)]+(?:\s+[A-Z0-9,&\/\-\(\)]+)*)\s+([A-Z][a-z])/g,
    "$1\n\n$2"
  );

  // Un-squash inline numbered list items onto separate lines: e.g. "that: 1. They shall... 2. They shall..."
  text = text.replace(/([a-zA-Z0-9.:;,\)])\s+(\d+[\.\)])\s+([A-Za-z])/g, "$1\n$2 $3");

  // Break inline bullets onto separate lines
  text = text.replace(/([^\n])\s+([•▪\-])\s+/gi, "$1\n$2 ");
  text = text.replace(/\s*[•▪]\s*/g, "\n• ");

  // 4. Parse Markdown Headings (# Title, ## Subheading, ### Section) -> wrap in bold markers
  text = text.replace(/(?:^|\n)\s*#{1,6}\s*(.+)/g, "\n\n**$1**\n\n");

  // 5. Separate key document preamble fields
  text = text.replace(/\*{0,2}\s*(NON-DISCLOSURE\s+AGREEMENT\s*(?:\([^)]*\))?)\s*\*{0,2}/gi, "\n\n**$1**\n\n");
  text = text.replace(/\*{0,2}\s*(TO\s+WHOMSOEVER\s+IT\s+MAY\s+CONCERN)\s*\*{0,2}/gi, "\n\n**$1**\n\n");
  text = text.replace(/\*{0,2}\s*(INTERNSHIP\s+CERTIFICATE)\s*\*{0,2}/gi, "\n\n**$1**\n\n");
  text = text.replace(/\*{0,2}\s*(CERTIFICATE\s+OF\s+APPRECIATION)\s*\*{0,2}/gi, "\n\n**$1**\n\n");
  text = text.replace(/\*{0,2}\s*(EXPERIENCE\s+(?:&\s+RELIEVING\s+)?CERTIFICATE)\s*\*{0,2}/gi, "\n\n**$1**\n\n");
  text = text.replace(/\*{0,2}\s*(Date\s*:\s*[0-9\w\s,/.-]+)\s*\*{0,2}/gi, "\n\n$1\n");
  text = text.replace(/\*{0,2}\s*(Ref\s*No\.?\s*:\s*[\w\d-]+)\s*\*{0,2}/gi, "\n$1\n\n");
  text = text.replace(/\*{0,2}\s*(Subject\s*:\s*[^\n]+)\s*\*{0,2}/gi, "\n\n**$1**\n\n");
  text = text.replace(/(Dear\s+[\w\s]+,)/gi, "\n\n$1\n\n");
  text = text.replace(/(\n|^)\s*(And)\s*(\n|$)/gi, "\n\n**$2**\n\n");
  text = text.replace(/(WHEREAS,?[^\n]+)/gi, "\n\n$1\n\n");
  text = text.replace(/(NOW,\s+THEREFORE,?[^\n]+)/gi, "\n\n$1\n\n");

  // 6. Common appointment terms breakdown
  text = text.replace(/([^\n])\s*(Position\s*:\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Reporting\s+Manager\s*:\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Date\s+of\s+Joining\s*:\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Work\s+Location\s*:\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Employment\s+Type\s*:\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Duration\s*:-?\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Stipend\s*:\s*[^\n•]+)/gi, "$1\n• $2");
  text = text.replace(/([^\n])\s*(Working\s+Hours\s*:\s*[^\n•]+)/gi, "$1\n• $2");

  // 7. Sign-off formatting
  text = text.replace(/(Yours\s+sincerel[yB],?\s*)/gi, "\n\nYours sincerely,\n\n");
  text = text.replace(
    /(Abhay\s+Namde[yv]\s+Founder\s+&\s+CEO\s+Panthar\s+InfoHub\s+Pvt\.\s*Ltd\.)/gi,
    "\n**Abhay Namdev**\nFounder & CEO\nPanthar InfoHub Pvt. Ltd.\n"
  );

  // 7.1. Parse markdown tables and spreadsheet TSV into HTML tables
  text = parseMarkdownTables(text);
  text = parseTsvTables(text);

  // 7.2. Extract all <table>...</table> blocks with placeholders so line-splitting doesn't break them
  const tableBlocks: string[] = [];
  text = text.replace(/<table\b[\s\S]*?<\/table>/gi, (match) => {
    const idx = tableBlocks.length;
    tableBlocks.push(match);
    return `\n\n__TABLE_BLOCK_PLACEHOLDER_${idx}__\n\n`;
  });

  // 8. Split by newlines (preserve indentation so indented sub-bullets are detected)
  const rawLines = text
    .split("\n")
    .filter((l) => {
      const t = l.trim();
      if (!t) return false;
      if (/^[\*\#\_\-\s]+$/.test(t)) return false;
      return true;
    });

  const blocks: string[] = [];
  let currentList: string[] = [];
  let isCurrentOrdered = false;

  const flushList = () => {
    if (currentList.length > 0) {
      const tag = isCurrentOrdered ? "ol" : "ul";
      blocks.push(`<${tag}>${currentList.map((li) => `<li>${li}</li>`).join("")}</${tag}>`);
      currentList = [];
    }
  };

  // Helper to test if a numbered line is a section heading vs a list item
  // e.g. "3. OBLIGATIONS OF THE INTERN" -> section heading (bold)
  // e.g. "1. They shall maintain strict confidentiality..." -> list item
  const isSectionHeading = (line: string): boolean => {
    const unasterisked = line.replace(/\*{1,2}/g, "").trim();
    if (/^(?:\d+(?:\.\d+)+|\d+[\.\)])\s+[A-Za-z0-9\s,&\/\-\(\)]{3,}$/.test(unasterisked) && unasterisked.length < 80) return true;
    if (
      /^(?:\d+(?:\.\d+)+|\d+[\.\)])\s+(?:OBLIGATIONS|DATA SECURITY|NON-DISCLOSURE|RETURN|EXCEPTIONS|BREACH|PURPOSE|CONFIDENTIALITY|GOVERNING|TERM|DEFINITIONS|WARRANTIES|INDEMNIFICATION|TERMINATION|POSITION|COMMUNICATION|PERFORMANCE|INTELLECTUAL PROPERTY|SCOPE|COMPENSATION|GENERAL|SECURITY|RESTRICTIONS|INFORMATION)\b/i.test(
        unasterisked
      )
    ) {
      if (!unasterisked.includes(":") && unasterisked.length < 80) return true;
      if (unasterisked.endsWith(":") && unasterisked.length < 60) return true;
    }
    if (/^Terms\s+(?:of|and|&)/i.test(unasterisked)) return true;
    if (/^Subject:/i.test(unasterisked)) return true;
    if (/^Project\s+Name:/i.test(unasterisked)) return true;
    return false;
  };

  const listActionVerbRegex =
    /^(?:Not\b|Do\b|Don't\b|Ensure\b|Protect\b|Store\b|Avoid\b|Follow\b|Keep\b|Prevent\b|Return\b|Dispose\b|Immediately\b|Publish\b|Upload\b|Discuss\b|Use\b|Was\b|Is\b|They\b|Allow\b|Transfer\b|Install\b|Attempt\b|Maintain\b|Disclose\b|Copy\b|Share\b|Inform\b|Take\b|Report\b|Comply\b|Provide\b|Refrain\b|Acknowledge\b|Agree\b)/i;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    const line = trimmed;

    // 0. Table block placeholder
    const tablePlaceholderMatch = trimmed.match(/^__TABLE_BLOCK_PLACEHOLDER_(\d+)__$/);
    if (tablePlaceholderMatch) {
      flushList();
      const tableIdx = parseInt(tablePlaceholderMatch[1], 10);
      if (tableBlocks[tableIdx]) {
        blocks.push(tableBlocks[tableIdx]);
      }
      continue;
    }

    // A. Bullet list item: starts with •, ▪, -, *, + (with optional leading whitespace)
    const bulletMatch = rawLine.match(/^\s*[•▪\-\*\+]\s+(.*)$/);
    if (bulletMatch) {
      if (currentList.length > 0 && isCurrentOrdered) flushList();
      isCurrentOrdered = false;
      const cleanLine = bulletMatch[1].trim();
      if (cleanLine) {
        currentList.push(formatInlineMarkdown(cleanLine));
      }
      continue;
    }

    // B. If an active unordered list is open:
    // Any line under the active list that is not a heading, section title, or numbered item belongs to this list!
    if (currentList.length > 0 && !isCurrentOrdered) {
      const isStopHeading =
        isSectionHeading(trimmed) ||
        /:$/.test(trimmed) ||
        /^(?:\d+(?:\.\d+)*[\.\)]\s+[A-Za-z])/i.test(trimmed) ||
        /^#{1,6}\s+/.test(rawLine) ||
        /^Terms\s+(?:of|and|&)/i.test(trimmed) ||
        /^Subject:/i.test(trimmed) ||
        /^Project\s+Name:/i.test(trimmed) ||
        /^Ref\s*No/i.test(trimmed);

      if (!isStopHeading && trimmed.length < 350) {
        currentList.push(formatInlineMarkdown(trimmed));
        continue;
      }
    }

    // C. Numbered clause or heading: e.g. "3. OBLIGATIONS OF THE INTERN"
    if (isSectionHeading(trimmed)) {
      flushList();
      const unasterisked = trimmed.replace(/\*{1,2}/g, "").trim();
      blocks.push(`<p><strong>${unasterisked}</strong></p>`);
      continue;
    }

    // D. Numbered list item: e.g. "1. They shall maintain strict confidentiality..." (with optional leading whitespace)
    const numMatch = rawLine.match(/^\s*(\d+)[\.\)]\s+(.*)$/);
    if (numMatch && !trimmed.includes("This Agreement")) {
      const itemContent = numMatch[2].trim();
      if (currentList.length > 0 && !isCurrentOrdered) flushList();
      isCurrentOrdered = true;
      currentList.push(formatInlineMarkdown(itemContent));
      continue;
    }

    // D. Regular paragraph or standalone heading
    flushList();

    if (
      /^Terms\s+(of|and|&)/i.test(line) ||
      /^Subject:/i.test(line) ||
      /AGREEMENT\s*\(/i.test(line) ||
      /^Project\s+Name:/i.test(line) ||
      /^Position\s+and\s+Responsibilities/i.test(line) ||
      /^Date\s*[:\-]/i.test(line) ||
      /^Ref\s*No/i.test(line) ||
      /^TO\s+WHOMSOEVER\s+IT\s+MAY\s+CONCERN/i.test(line) ||
      /^INTERNSHIP\s+CERTIFICATE/i.test(line) ||
      /^CERTIFICATE\s+OF\s+APPRECIATION/i.test(line) ||
      /^Authorized\s+Signatory/i.test(line) ||
      /^For\s+[A-Za-z0-9\s.,-]+/i.test(line)
    ) {
      const unescaped = line.replace(/^\*+\s*/, "").replace(/\s*\*+$/, "").trim();
      const formatted = formatInlineMarkdown(unescaped);
      if (formatted.startsWith("<strong>") && formatted.endsWith("</strong>")) {
        blocks.push(`<p>${formatted}</p>`);
      } else {
        blocks.push(`<p><strong>${formatted}</strong></p>`);
      }
    } else {
      blocks.push(`<p>${formatInlineMarkdown(line)}</p>`);
    }
  }

  flushList();

  return blocks.join("");
}

/**
 * Universal paste entry point: cleans HTML or formats Markdown text cleanly.
 */
export function formatAndCleanPastedText(
  raw: string,
  isPanther: boolean = true,
  htmlHint?: string
): string {
  if (!raw && !htmlHint) return "";

  // If HTML is provided and contains real semantic elements, clean and preserve semantic HTML
  const targetHtml = htmlHint || (/<(?:p|ul|ol|li|h[1-6]|strong|b)\b/i.test(raw) ? raw : "");
  let cleaned = "";
  if (targetHtml && /<(?:p|ul|ol|li|h[1-6]|strong|b)\b/i.test(targetHtml)) {
    cleaned = cleanAndPreserveSemanticHTML(targetHtml);
  } else {
    // Otherwise, parse raw text / markdown into semantic HTML
    cleaned = formatMarkdownToCleanHTML(raw || targetHtml);
  }

  // Ensure bolding for section headings in the final cleaned output
  return ensureSectionHeadingsBold(cleaned);
}

/**
 * Backward compatibility alias
 */
export function sanitizePastedHTML(html: string): string {
  return cleanAndPreserveSemanticHTML(html);
}
