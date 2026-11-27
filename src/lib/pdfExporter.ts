import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Suppress html2canvas unsupported modern CSS color function warnings (oklab/oklch/color-mix)
// so Next.js Turbopack dev server never triggers the full-screen red error overlay
if (typeof window !== "undefined") {
  const origWindowError = window.console.error;
  const origWindowWarn = window.console.warn;

  window.console.error = function (...args: unknown[]) {
    const combined = args
      .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
      .join(" ");
    if (
      combined.includes("unsupported color function") ||
      combined.includes("oklab") ||
      combined.includes("oklch") ||
      combined.includes("color-mix")
    ) {
      return;
    }
    origWindowError.apply(window.console, args);
  };

  window.console.warn = function (...args: unknown[]) {
    const combined = args
      .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
      .join(" ");
    if (
      combined.includes("unsupported color function") ||
      combined.includes("oklab") ||
      combined.includes("oklch") ||
      combined.includes("color-mix")
    ) {
      return;
    }
    origWindowWarn.apply(window.console, args);
  };

  window.addEventListener("error", (event) => {
    if (
      event.message &&
      (event.message.includes("unsupported color function") ||
        event.message.includes("oklab") ||
        event.message.includes("oklch") ||
        event.message.includes("color-mix"))
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });
}

/**
 * Sanitizes Tailwind v4 modern color functions (color-mix in oklab, oklch) inside
 * cloned document stylesheets so html2canvas doesn't throw unsupported color function warnings.
 */
function sanitizeClonedDocStyles(clonedDoc: Document) {
  try {
    // 0. Mute console inside the cloned iframe context
    if (clonedDoc.defaultView) {
      try {
        clonedDoc.defaultView.console.error = () => {};
        clonedDoc.defaultView.console.warn = () => {};
      } catch {}
    }

    // 0b. Inject constructed stylesheets (Tailwind CSS v4 adoptedStyleSheets) and head <style> into clonedDoc
    // so html2canvas's internal iframe receives all utility classes and typography rules
    try {
      const doc = document as unknown as { adoptedStyleSheets?: CSSStyleSheet[] };
      if (doc.adoptedStyleSheets && doc.adoptedStyleSheets.length > 0) {
        const adoptedCss = doc.adoptedStyleSheets
          .map((sheet) => {
            try {
              return Array.from(sheet.cssRules)
                .map((rule) => rule.cssText)
                .join("\n");
            } catch {
              return "";
            }
          })
          .join("\n");
        if (adoptedCss) {
          const styleEl = clonedDoc.createElement("style");
          styleEl.setAttribute("data-source", "adopted-stylesheets");
          styleEl.textContent = adoptedCss;
          clonedDoc.head?.appendChild(styleEl);
        }
      }

      // Also copy any stylesheet links or styles from parent head if not already present
      document.querySelectorAll('style, link[rel="stylesheet"]').forEach((sNode) => {
        const clone = sNode.cloneNode(true) as HTMLElement;
        clonedDoc.head?.appendChild(clone);
      });
    } catch {}

    // 1. Sanitize textContent in all <style> tags
    clonedDoc.querySelectorAll("style").forEach((styleEl) => {
      if (
        styleEl.textContent &&
        (styleEl.textContent.includes("oklab") ||
          styleEl.textContent.includes("oklch") ||
          styleEl.textContent.includes("color-mix"))
      ) {
        styleEl.textContent = styleEl.textContent
          .replace(
            /color-mix\s*\(\s*in\s+oklab\s*,\s*var\(--color-black\)\s*(\d+(?:\.\d+)?%)\s*,\s*transparent\s*\)/gi,
            (_, pct) => `rgba(0, 0, 0, ${parseFloat(pct) / 100})`
          )
          .replace(
            /color-mix\s*\(\s*in\s+oklab\s*,\s*var\(--color-white\)\s*(\d+(?:\.\d+)?%)\s*,\s*transparent\s*\)/gi,
            (_, pct) => `rgba(255, 255, 255, ${parseFloat(pct) / 100})`
          )
          .replace(
            /color-mix\s*\(\s*in\s+oklab\s*,\s*currentcolor\s*(\d+(?:\.\d+)?%)\s*,\s*transparent\s*\)/gi,
            (_, pct) => `rgba(0, 0, 0, ${parseFloat(pct) / 100})`
          )
          .replace(
            /color-mix\s*\(\s*in\s+oklab\s*,\s*[^,)]+\s*\d+(?:\.\d+)?%\s*,\s*transparent\s*\)/gi,
            "rgba(0, 0, 0, 0.1)"
          )
          .replace(/color-mix\s*\(\s*in\s+oklab[^)]+\)/gi, "rgba(0, 0, 0, 0.1)")
          .replace(/color-mix\([^)]+\)/gi, "rgba(0, 0, 0, 0.1)")
          .replace(/oklab\([^)]+\)/gi, "rgba(0, 0, 0, 0.1)")
          .replace(/oklch\([^)]+\)/gi, "rgba(0, 0, 0, 0.1)");
      }
    });

    // 2. Sanitize inline styles on all elements
    clonedDoc.querySelectorAll<HTMLElement>("*").forEach((el) => {
      const style = el.getAttribute("style");
      if (
        style &&
        (style.includes("oklab") || style.includes("oklch") || style.includes("color-mix"))
      ) {
        el.setAttribute(
          "style",
          style
            .replace(/color-mix\([^)]+\)/gi, "rgba(0, 0, 0, 0.1)")
            .replace(/oklab\([^)]+\)/gi, "rgba(0, 0, 0, 0.1)")
            .replace(/oklch\([^)]+\)/gi, "rgba(0, 0, 0, 0.1)")
        );
      }
    });

    // 3. For certificate with upper-layer overlay: in clonedDoc for html2canvas,
    // ensure upper-layer sits right after the base frame in DOM order
    clonedDoc.querySelectorAll<HTMLElement>(".certificate-upper-layer").forEach((layerEl) => {
      const parent = layerEl.parentElement;
      if (parent) {
        const firstChild = parent.firstElementChild;
        if (firstChild && firstChild !== layerEl) {
          parent.insertBefore(layerEl, firstChild.nextSibling);
        }
      }
    });

    // 4. Transform ordered lists (<ol>) with lightweight inline positioning
    // so html2canvas renders clean standard numbers (1., 2.) without superscripts
    // and without inflated height that shifts subsequent sections
    clonedDoc.querySelectorAll<HTMLOListElement>("ol").forEach((ol) => {
      const container = clonedDoc.createElement("div");
      container.className = "pdf-list-container";
      container.style.marginTop = "2px";
      container.style.marginBottom = "4px";
      container.style.padding = "0";

      const startAttr = ol.getAttribute("start");
      const startIndex = startAttr ? parseInt(startAttr, 10) : 1;

      const liItems = Array.from(ol.querySelectorAll<HTMLLIElement>(":scope > li"));
      liItems.forEach((li, idx) => {
        const itemNumber = startIndex + idx;
        const row = clonedDoc.createElement("div");
        row.style.position = "relative";
        row.style.paddingLeft = "22px";
        row.style.margin = "1px 0 2px 0";
        row.style.lineHeight = "1.34";
        row.style.fontFamily = "inherit";
        row.style.fontSize = "inherit";
        row.style.color = "#000000";

        const numSpan = clonedDoc.createElement("span");
        numSpan.style.position = "absolute";
        numSpan.style.left = "0";
        numSpan.style.top = "0";
        numSpan.style.width = "20px";
        numSpan.style.fontWeight = "600";
        numSpan.style.fontFamily = "inherit";
        numSpan.style.fontSize = "inherit";
        numSpan.style.lineHeight = "inherit";
        numSpan.style.color = "#000000";
        numSpan.textContent = `${itemNumber}.`;

        const contentDiv = clonedDoc.createElement("div");
        contentDiv.style.margin = "0";
        contentDiv.style.padding = "0";
        contentDiv.style.lineHeight = "inherit";
        contentDiv.style.color = "#000000";

        while (li.firstChild) {
          contentDiv.appendChild(li.firstChild);
        }

        contentDiv.querySelectorAll<HTMLElement>("p").forEach((p) => {
          p.style.margin = "0";
          p.style.padding = "0";
          p.style.lineHeight = "inherit";
        });

        row.appendChild(numSpan);
        row.appendChild(contentDiv);
        container.appendChild(row);
      });

      ol.parentNode?.replaceChild(container, ol);
    });

    // 5. Transform unordered lists (<ul>) with lightweight inline positioning
    // so html2canvas renders clean bullets (•) instead of squashed asterisks
    clonedDoc.querySelectorAll<HTMLUListElement>("ul").forEach((ul) => {
      const container = clonedDoc.createElement("div");
      container.className = "pdf-list-container";
      container.style.marginTop = "2px";
      container.style.marginBottom = "4px";
      container.style.padding = "0";

      const liItems = Array.from(ul.querySelectorAll<HTMLLIElement>(":scope > li"));
      liItems.forEach((li) => {
        const row = clonedDoc.createElement("div");
        row.style.position = "relative";
        row.style.paddingLeft = "16px";
        row.style.margin = "1px 0 2px 0";
        row.style.lineHeight = "1.34";
        row.style.fontFamily = "inherit";
        row.style.fontSize = "inherit";
        row.style.color = "#000000";

        const bulletSpan = clonedDoc.createElement("span");
        bulletSpan.style.position = "absolute";
        bulletSpan.style.left = "2px";
        bulletSpan.style.top = "0";
        bulletSpan.style.width = "12px";
        bulletSpan.style.fontWeight = "bold";
        bulletSpan.style.fontFamily = "inherit";
        bulletSpan.style.fontSize = "inherit";
        bulletSpan.style.lineHeight = "inherit";
        bulletSpan.style.color = "#000000";
        bulletSpan.textContent = "•";

        const contentDiv = clonedDoc.createElement("div");
        contentDiv.style.margin = "0";
        contentDiv.style.padding = "0";
        contentDiv.style.lineHeight = "inherit";
        contentDiv.style.color = "#000000";

        while (li.firstChild) {
          contentDiv.appendChild(li.firstChild);
        }

        contentDiv.querySelectorAll<HTMLElement>("p").forEach((p) => {
          p.style.margin = "0";
          p.style.padding = "0";
          p.style.lineHeight = "inherit";
        });

        row.appendChild(bulletSpan);
        row.appendChild(contentDiv);
        container.appendChild(row);
      });

      ul.parentNode?.replaceChild(container, ul);
    });

    // 6. Ensure all bold headings and text have solid black color and font-weight 700
    clonedDoc.querySelectorAll<HTMLElement>("strong, b, h1, h2, h3, h4").forEach((b) => {
      b.style.fontWeight = "700";
      b.style.color = "#000000";
    });

    // 7. Ensure all paragraphs inside tiptap content have clean line height, compact margins, and inherit document font
    clonedDoc.querySelectorAll<HTMLElement>(".tiptap-rendered-content p").forEach((p) => {
      p.style.fontFamily = "inherit";
      p.style.color = "#000000";
      p.style.lineHeight = "1.34";
      p.style.marginTop = "0";
      p.style.marginBottom = "0.25rem";
    });

    // 8. Explicit table formatting to guarantee table rows NEVER expand and push content off the page
    clonedDoc.querySelectorAll<HTMLTableElement>("table, .document-table, .tiptap-rendered-content table").forEach((tbl) => {
      tbl.style.tableLayout = "fixed";
      tbl.style.borderCollapse = "collapse";
      tbl.style.width = "100%";
      tbl.style.marginTop = "4px";
      tbl.style.marginBottom = "6px";
      tbl.style.boxSizing = "border-box";
      tbl.style.fontSize = "inherit";
    });

    clonedDoc.querySelectorAll<HTMLElement>("th, td, .tiptap-rendered-content th, .tiptap-rendered-content td").forEach((cell) => {
      cell.style.padding = "3px 6px";
      cell.style.verticalAlign = "top";
      cell.style.boxSizing = "border-box";
      cell.style.lineHeight = "1.3";
      cell.style.border = "1px solid #94a3b8";
      cell.style.wordBreak = "break-word";
    });

    clonedDoc.querySelectorAll<HTMLElement>("th, .tiptap-rendered-content th").forEach((th) => {
      th.style.backgroundColor = "#f1f5f9";
      th.style.fontWeight = "700";
      th.style.color = "#0f172a";
    });

    clonedDoc.querySelectorAll<HTMLElement>("table th p, table td p, .tiptap-rendered-content td p, .tiptap-rendered-content th p").forEach((p) => {
      p.style.margin = "0";
      p.style.padding = "0";
      p.style.lineHeight = "1.3";
    });

    // 9. Keep .a4-page relative and strictly bounded to 595x842
    clonedDoc.querySelectorAll<HTMLElement>(".a4-page").forEach((page) => {
      page.style.position = "relative";
      page.style.overflow = "hidden";
      page.style.boxSizing = "border-box";
    });
  } catch {
    // Ignore any selector or access issues in cloned doc
  }
}

/**
 * Builds a high-fidelity jsPDF document matching the exact DOM layout,
 * styles, vectors, watermarks, and seals across 1, 2, 4, 5, or 8 pages.
 */
export async function generatePdf(elementId: string): Promise<jsPDF | null> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.warn(`Element with ID ${elementId} not found`);
    return null;
  }

  // Find all .a4-page containers inside element
  const explicitPages = Array.from(element.querySelectorAll<HTMLElement>(".a4-page"));
  if (explicitPages.length === 0) {
    console.warn("No .a4-page elements found to export");
    return null;
  }

  const isCertificate = element.querySelector(".w-\\[794px\\]") !== null;
  const basePageWidth = isCertificate ? 794 : (explicitPages[0]?.offsetWidth || 595);
  const basePageHeight = isCertificate ? 1123 : (explicitPages[0]?.offsetHeight || 842);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm

  const isKavachWarmBg =
    explicitPages[0]?.classList.contains("bg-[#FBFEF3]") ||
    element.innerHTML.includes("KavachX");

  // Create an isolated staging wrapper attached directly to document.body at z-index 40
  // (Behind modal z-50, but in normal positive compositing layer with zero clipping)
  const stage = document.createElement("div");
  stage.id = "pdf-render-isolated-stage";
  stage.style.position = "fixed";
  stage.style.top = "0px";
  stage.style.left = "0px";
  stage.style.width = `${basePageWidth}px`;
  stage.style.height = `${basePageHeight}px`;
  stage.style.overflow = "hidden";
  stage.style.zIndex = "40";
  stage.style.pointerEvents = "none";
  stage.style.background = isKavachWarmBg ? "#FBFEF3" : "#ffffff";
  stage.style.opacity = "1";
  document.body.appendChild(stage);

  try {
    for (let i = 0; i < explicitPages.length; i++) {
      if (i > 0) {
        pdf.addPage("a4", "portrait");
      }

      const pageEl = explicitPages[i];
      const pageClone = pageEl.cloneNode(true) as HTMLElement;

      pageClone.style.transform = "none";
      pageClone.style.margin = "0";
      pageClone.style.marginBottom = "0px";
      pageClone.style.marginTop = "0px";
      pageClone.style.boxShadow = "none";
      pageClone.style.position = "relative";
      pageClone.style.width = `${basePageWidth}px`;
      pageClone.style.height = `${basePageHeight}px`;

      stage.innerHTML = "";
      stage.appendChild(pageClone);

      // Ensure web fonts are completely loaded before capture
      if (typeof document !== "undefined" && document.fonts) {
        try {
          await document.fonts.ready;
        } catch {}
      }

      // Ensure all images (watermark, logos) inside the clone are fully ready before capture
      const images = Array.from(pageClone.querySelectorAll("img"));
      if (images.length > 0) {
        await Promise.all(
          images.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            });
          })
        );
      }

      const pageCanvas = await html2canvas(pageClone, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: isKavachWarmBg ? "#FBFEF3" : "#ffffff",
        width: basePageWidth,
        height: basePageHeight,
        scrollX: 0,
        scrollY: 0,
        x: 0,
        y: 0,
        onclone: (clonedDoc) => {
          sanitizeClonedDocStyles(clonedDoc);
        },
      });

      const imgData = pageCanvas.toDataURL("image/jpeg", 0.98);
      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST");
    }

    return pdf;
  } catch (err) {
    console.warn("generatePdf error:", err);
    return null;
  } finally {
    stage.remove();
  }
}

/**
 * Assembles a complete standalone HTML document with all styles, fonts, and A4 page wrappers.
 * Used by both Puppeteer server-side generation and browser native printing.
 */
export function buildStandalonePrintableHtml(elementId: string): string | null {
  const element = document.getElementById(elementId);
  if (!element) {
    console.warn(`Element with ID ${elementId} not found`);
    return null;
  }

  // 1. Collect all styles from the current document so Tailwind, fonts, and inline styles are 100% preserved
  const styleNodes = Array.from(
    document.querySelectorAll('style, link[rel="stylesheet"]')
  );
  const headStyles = styleNodes.map((node) => node.outerHTML).join("\n");

  // 2. Collect constructed stylesheets (Turbopack / Tailwind CSS v4 adoptedStyleSheets)
  let adoptedStyles = "";
  try {
    const doc = document as unknown as { adoptedStyleSheets?: CSSStyleSheet[] };
    if (doc.adoptedStyleSheets && doc.adoptedStyleSheets.length > 0) {
      adoptedStyles = doc.adoptedStyleSheets
        .map((sheet) => {
          try {
            return Array.from(sheet.cssRules)
              .map((rule) => rule.cssText)
              .join("\n");
          } catch {
            return "";
          }
        })
        .join("\n");
    }
  } catch {}

  // 3. Find all .a4-page containers inside element
  const explicitPages = Array.from(element.querySelectorAll<HTMLElement>(".a4-page"));
  const isCertificate = element.querySelector(".w-\\[794px\\]") !== null;
  const scale = isCertificate ? 1 : 1.333;

  // 4. Build clean per-page HTML wrappers so each A4 sheet is strictly isolated with zero spillover
  const pagesHtml =
    explicitPages.length > 0
      ? explicitPages
          .map((pageEl) => {
            return `<div class="print-page-wrapper">${pageEl.outerHTML}</div>`;
          })
          .join("\n")
      : `<div class="print-page-wrapper">${element.innerHTML}</div>`;

  const rootClasses = document.documentElement.className || "";
  const bodyClasses = document.body.className || "";
  const baseHref = typeof window !== "undefined" ? window.location.origin : "";

  return `
    <!DOCTYPE html>
    <html lang="en" class="${rootClasses}">
      <head>
        <meta charset="utf-8" />
        ${baseHref ? `<base href="${baseHref}/" />` : ""}
        <title>Print Document</title>
        ${headStyles}
        <style>
          ${adoptedStyles}
        </style>
        <style>
          @page {
            size: A4 portrait;
            margin: 0mm !important;
          }
          *, *::before, *::after {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
            box-sizing: border-box !important;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            width: 210mm !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-page-wrapper {
            width: 210mm !important;
            height: 296.8mm !important;
            max-height: 296.8mm !important;
            min-height: 296.8mm !important;
            overflow: hidden !important;
            position: relative !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 0 !important;
            background: transparent !important;
          }
          .print-page-wrapper:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
          .print-page-wrapper .a4-page {
            width: ${isCertificate ? "794px" : "595px"} !important;
            min-width: ${isCertificate ? "794px" : "595px"} !important;
            max-width: ${isCertificate ? "794px" : "595px"} !important;
            height: ${isCertificate ? "1123px" : "842px"} !important;
            min-height: ${isCertificate ? "1123px" : "842px"} !important;
            max-height: ${isCertificate ? "1123px" : "842px"} !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            transform: scale(${scale}) !important;
            transform-origin: 0 0 !important;
          }
          .aspect-\\[889\\/226\\] {
            aspect-ratio: 889 / 226 !important;
          }
          .aspect-\\[738\\/131\\] {
            aspect-ratio: 738 / 131 !important;
          }
        </style>
      </head>
      <body class="${bodyClasses}">
        ${pagesHtml}
      </body>
    </html>
  `;
}

/**
 * Server-Side PDF Exporter via Puppeteer
 * Produces 100% crisp, selectable vector PDFs with zero raster artifacts.
 */
export async function exportToPdfServerSide(
  elementId: string,
  filename: string
): Promise<boolean> {
  try {
    const html = buildStandalonePrintableHtml(elementId);
    if (!html) return false;

    // Use an AbortController with 8-second timeout so it never hangs
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const res = await fetch("/api/pdf/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        html,
        filename,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn("Server PDF generation responded with status:", res.status);
      return false;
    }

    const blob = await res.blob();
    const safeFilename = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = safeFilename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 1000);

    return true;
  } catch (err) {
    console.warn("exportToPdfServerSide fallback:", err);
    return false;
  }
}

/**
 * Universal PDF Export via Client-Side jsPDF & html2canvas
 * Generates exact DOM snapshot matching on-screen layout, watermarks, and letterheads.
 */
export async function exportToPdf(
  elementId: string,
  filename: string
): Promise<boolean> {
  try {
    const pdf = await generatePdf(elementId);
    if (!pdf) {
      console.warn("PDF generation could not complete.");
      return false;
    }

    const safeFilename = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;

    // Direct blob download to guarantee execution across all browsers (Brave, Chrome, Edge)
    const blob = pdf.output("blob");
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = safeFilename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 1000);

    return true;
  } catch (err) {
    console.warn("exportToPdf error:", err);
    return false;
  }
}

/**
 * Generates raw base64 data for the rendered PDF to allow direct email attachment.
 */
export async function generatePdfBase64(elementId: string): Promise<string | null> {
  try {
    const pdf = await generatePdf(elementId);
    if (!pdf) {
      console.warn("generatePdfBase64: PDF generation returned null");
      return null;
    }
    const dataUri = pdf.output("datauristring");
    const idx = dataUri.indexOf(";base64,");
    if (idx !== -1) {
      return dataUri.substring(idx + 8);
    }
    return null;
  } catch (err) {
    console.warn("generatePdfBase64 error:", err);
    return null;
  }
}

export function printDocument(elementId: string): boolean {
  const fullHtml = buildStandalonePrintableHtml(elementId);
  if (!fullHtml) {
    return false;
  }

  // Create an offscreen iframe for seamless printing
  const iframeId = "print-document-iframe";
  const existing = document.getElementById(iframeId);
  if (existing) {
    existing.remove();
  }

  const iframe = document.createElement("iframe");
  iframe.id = iframeId;
  iframe.style.position = "fixed";
  iframe.style.left = "-9999px";
  iframe.style.top = "-9999px";
  iframe.style.width = "210mm";
  iframe.style.height = "297mm";
  iframe.style.border = "none";

  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    return false;
  }

  iframeDoc.open();
  iframeDoc.write(fullHtml);
  iframeDoc.close();

  // Normalize list styling inside the print iframe
  try {
    sanitizeClonedDocStyles(iframeDoc);
  } catch {}

  // Wait for images and web fonts inside iframe to load before printing
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (err) {
      console.warn("Print error:", err);
    } finally {
      setTimeout(() => {
        iframe.remove();
      }, 2000);
    }
  }, 500);

  return true;
}
