import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";
import os from "os";
import path from "path";
import fs from "fs";
import crypto from "crypto";

/**
 * High-Performance Server-Side PDF Generation Route via Puppeteer (Headless Chromium)
 * Generates 100% crisp, selectable vector PDFs with exact CSS & printBackground.
 */
export async function POST(req: NextRequest) {
  let browser = null;
  let tempDir = "";
  try {
    const body = await req.json();
    const { html, filename = "document.pdf", landscape = false } = body;

    if (!html || typeof html !== "string") {
      return NextResponse.json(
        { success: false, error: "HTML content is required" },
        { status: 400 }
      );
    }

    // Create unique temporary user profile to prevent Windows temp collisions
    tempDir = path.join(os.tmpdir(), `puppeteer_pdf_${crypto.randomBytes(8).toString("hex")}`);
    fs.mkdirSync(tempDir, { recursive: true });

    // Launch headless Chromium with performance & isolation flags
    browser = await puppeteer.launch({
      headless: true,
      userDataDir: tempDir,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-first-run",
        "--no-zygote",
        "--disable-gpu",
      ],
    });

    const page = await browser.newPage();

    // Enable request interception to serve local static assets (logos, stamps, watermarks, fonts) directly from disk
    await page.setRequestInterception(true);
    page.on("request", (interceptedReq) => {
      const reqUrl = interceptedReq.url();
      if (
        reqUrl.startsWith("http://localhost") ||
        reqUrl.startsWith("https://localhost") ||
        reqUrl.startsWith("file://")
      ) {
        try {
          const parsed = new URL(reqUrl);
          const relativePath = decodeURIComponent(parsed.pathname).replace(/^\//, "");
          const publicFilePath = path.join(process.cwd(), "public", relativePath);
          if (fs.existsSync(publicFilePath) && fs.statSync(publicFilePath).isFile()) {
            const ext = path.extname(publicFilePath).toLowerCase();
            const contentType =
              ext === ".png"
                ? "image/png"
                : ext === ".jpg" || ext === ".jpeg"
                ? "image/jpeg"
                : ext === ".svg"
                ? "image/svg+xml"
                : ext === ".webp"
                ? "image/webp"
                : ext === ".woff2"
                ? "font/woff2"
                : ext === ".woff"
                ? "font/woff"
                : ext === ".ttf"
                ? "font/ttf"
                : "application/octet-stream";
            const fileBuffer = fs.readFileSync(publicFilePath);
            interceptedReq.respond({
              status: 200,
              contentType,
              body: fileBuffer,
            });
            return;
          }
        } catch {}
      }
      interceptedReq.continue();
    });

    // Set A4 dimension viewport at standard 96 DPI (794px x 1123px)
    await page.setViewport({
      width: landscape ? 1123 : 794,
      height: landscape ? 794 : 1123,
      deviceScaleFactor: 2,
    });

    // Load full standalone HTML with styles and fonts
    await page.setContent(html, {
      waitUntil: ["load", "domcontentloaded"],
      timeout: 30000,
    });

    // Wait for web fonts (Inter, Plus Jakarta Sans, Syne, etc.) to finish loading
    try {
      await page.evaluateHandle("document.fonts.ready");
    } catch {
      // Font readiness fallback
    }

    // Generate pure vector A4 PDF
    const pdfUint8Array = await page.pdf({
      format: "A4",
      landscape: Boolean(landscape),
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: "0mm",
        right: "0mm",
        bottom: "0mm",
        left: "0mm",
      },
    });

    await browser.close();
    browser = null;

    if (tempDir) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
        tempDir = "";
      } catch {}
    }

    const safeFilename = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;

    return new NextResponse(Buffer.from(pdfUint8Array), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err: any) {
    if (browser) {
      try {
        await browser.close();
      } catch {}
    }
    if (tempDir) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {}
    }
    console.error("Puppeteer PDF generation error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Server-side PDF generation failed",
        details: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
