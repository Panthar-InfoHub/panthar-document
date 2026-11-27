import { computeDocumentSha256 } from "./documentVerification";
import { generateQrDataUrl } from "./qrcode";
import { jsPDF } from "jspdf";

export interface PdfRenderOptions {
  docNumber: string;
  type: string;
  candidateName: string;
  candidateEmail: string;
  companyName: string;
  companyCin?: string;
  issueDate: string;
  htmlContent: string;
  sha256Hash?: string;
  verificationUrl?: string;
}

/**
 * Builds a clean, self-contained, print-perfect HTML document matching standard A4 dimensions.
 */
export function buildPrintableHtml(options: PdfRenderOptions): string {
  const {
    docNumber,
    type,
    candidateName,
    companyName,
    companyCin = "CIN: U72200DL2024PTC398124",
    issueDate,
    htmlContent,
    sha256Hash,
    verificationUrl,
  } = options;

  const qrDataUrl = verificationUrl
    ? generateQrDataUrl(verificationUrl, { size: 90, margin: 1 })
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${docNumber} - ${candidateName} - ${type}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 13px;
      line-height: 1.5;
    }
    .page-container {
      width: 210mm;
      min-height: 297mm;
      padding: 20mm;
      margin: 0 auto;
      position: relative;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .header-bar {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .company-name {
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
    }
    .company-cin {
      font-size: 10px;
      color: #64748b;
      font-family: monospace;
    }
    .doc-meta {
      text-align: right;
      font-size: 11px;
      color: #334155;
    }
    .doc-number {
      font-weight: bold;
      font-family: monospace;
      color: #0f172a;
    }
    .content-body {
      flex: 1;
    }
    .footer-seal {
      margin-top: 24px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 9px;
      color: #64748b;
    }
    .qr-container {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .qr-img {
      width: 48px;
      height: 48px;
    }
    @media print {
      body { background: transparent; }
      .page-container { width: 100%; min-height: 100vh; padding: 15mm; }
    }
  </style>
</head>
<body>
  <div class="page-container">
    <div>
      <div class="header-bar">
        <div>
          <div class="company-name">${companyName}</div>
          <div class="company-cin">${companyCin}</div>
        </div>
        <div class="doc-meta">
          <div class="doc-number">${docNumber}</div>
          <div>Date: ${issueDate}</div>
        </div>
      </div>

      <div class="content-body">
        ${htmlContent}
      </div>
    </div>

    <div class="footer-seal">
      <div class="qr-container">
        ${qrDataUrl ? `<img src="${qrDataUrl}" class="qr-img" alt="QR Code" />` : ""}
        <div>
          <div style="font-weight: bold; color: #0f172a;">Digitally Certified Legal Instrument</div>
          <div>Document ID: ${docNumber} | IT Act 2000 (§65B) Compliant</div>
          ${sha256Hash ? `<div style="font-family: monospace; font-size: 8px;">SHA-256: ${sha256Hash}</div>` : ""}
        </div>
      </div>
      <div style="text-align: right;">
        <div>Panthar InfoHub Public Registry</div>
        <div>Scan QR to verify authenticity</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates an official, print-perfect PDF on the server as a raw Base64 string
 * using jsPDF for guaranteed email attachment dispatch.
 */
export function generateServerPdfBase64(doc: any): string {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 25;

  // Organization Header
  const orgName = doc.organization?.name || "PANTHAR INFOHUB PVT. LTD.";
  const orgCin = doc.organization?.registrationNo || "CIN: U72200DL2024PTC398124";
  const orgAddress = doc.organization?.address || "DLF Cyber City, Tower 10B, Gurugram, Haryana - 122002";

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(15, 23, 42); // slate-900
  pdf.text(orgName, margin, y);
  y += 6;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139); // slate-500
  pdf.text(`${orgCin} | ${orgAddress}`, margin, y);
  y += 8;

  // Header separator line
  pdf.setDrawColor(226, 232, 240); // slate-200
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Document Title & Meta
  const docTitle = (doc.customTitle || doc.type || "OFFICIAL LEGAL DOCUMENT").replace(/_/g, " ").toUpperCase();
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.setTextColor(15, 23, 42);
  pdf.text(docTitle, margin, y);

  const docDate = doc.issueDate ? new Date(doc.issueDate).toLocaleDateString("en-IN") : new Date().toLocaleDateString("en-IN");
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139);
  pdf.text(`Ref: ${doc.docNumber} | Date: ${docDate}`, pageWidth - margin, y, { align: "right" });
  y += 12;

  // Candidate Details Box
  pdf.setFillColor(248, 250, 252); // slate-50
  pdf.setDrawColor(226, 232, 240);
  pdf.roundedRect(margin, y, contentWidth, 32, 3, 3, "FD");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`To: ${doc.candidateName || "Candidate"}`, margin + 6, y + 8);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(71, 85, 105);
  pdf.text(`Email: ${doc.candidateEmail || "N/A"}`, margin + 6, y + 15);
  pdf.text(`Position: ${doc.role || "Specialist"} | Dept: ${doc.department || "General"}`, margin + 6, y + 22);

  if (doc.annualCtc) {
    pdf.text(`Annual CTC: INR ${Number(doc.annualCtc).toLocaleString("en-IN")}`, margin + 6, y + 29);
  } else if (doc.stipendMonthly) {
    pdf.text(`Monthly Stipend: INR ${Number(doc.stipendMonthly).toLocaleString("en-IN")}`, margin + 6, y + 29);
  } else {
    pdf.text(`Engagement: Standard Official Terms`, margin + 6, y + 29);
  }
  y += 40;

  // Certificate Description citation if present
  if (doc.certificateDescription) {
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(9.5);
    pdf.setTextColor(30, 41, 59);
    const splitCitation = pdf.splitTextToSize(doc.certificateDescription, contentWidth);
    pdf.text(splitCitation, margin, y);
    y += splitCitation.length * 5.5 + 6;
  }

  // Clauses / Terms
  const clauses = Array.isArray(doc.customClauses)
    ? doc.customClauses
    : typeof doc.customClauses === "string"
    ? JSON.parse(doc.customClauses)
    : [];

  if (clauses.length > 0) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text("TERMS AND CONDITIONS", margin, y);
    y += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8.5);
    pdf.setTextColor(51, 65, 85);

    for (let i = 0; i < clauses.length; i++) {
      if (y > 255) {
        pdf.addPage();
        y = 25;
      }
      const clauseText = `${i + 1}. ${clauses[i]}`;
      const splitText = pdf.splitTextToSize(clauseText, contentWidth);
      pdf.text(splitText, margin, y);
      y += splitText.length * 4.5 + 3;
    }
  }

  // Footer / Security Seal at bottom
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text("DIGITALLY CERTIFIED LEGAL INSTRUMENT - IT ACT 2000 (SEC 65B)", margin, 280);

  const hashPreview = doc.sha256Hash ? `SHA-256: ${String(doc.sha256Hash).slice(0, 32)}...` : `Verified Doc: ${doc.docNumber}`;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.text(hashPreview, margin, 285);
  pdf.text("Issued by Panthar InfoHub Pvt. Ltd. • Authenticity Seal", pageWidth - margin, 285, { align: "right" });

  const arrayBuffer = pdf.output("arraybuffer");
  return Buffer.from(arrayBuffer).toString("base64");
}

