import dotenv from "dotenv";
import { jsPDF } from "jspdf";
dotenv.config();

const apiKey = process.env.RESEND_API_KEY;

function generateTestPdfBase64() {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 25;

  // Header
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(15, 23, 42);
  pdf.text("PANTHAR INFOHUB PVT. LTD.", margin, y);
  y += 6;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139);
  pdf.text("CIN: U72200DL2024PTC398124 | DLF Cyber City, Tower 10B, Gurugram, Haryana - 122002", margin, y);
  y += 8;

  pdf.setDrawColor(226, 232, 240);
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Title
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(15, 23, 42);
  pdf.text("EMPLOYMENT OFFER LETTER", margin, y);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139);
  pdf.text(`Ref: KX-TEST-PDF-001 | Date: ${new Date().toLocaleDateString("en-IN")}`, pageWidth - margin, y, { align: "right" });
  y += 12;

  // Candidate Box
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(226, 232, 240);
  pdf.roundedRect(margin, y, contentWidth, 34, 3, 3, "FD");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(15, 23, 42);
  pdf.text("To: Nandini Sahu", margin + 6, y + 8);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(71, 85, 105);
  pdf.text("Email: nandinisahu128@gmail.com", margin + 6, y + 15);
  pdf.text("Position: Senior Full-Stack Engineer | Department: Technology & Product", margin + 6, y + 22);
  pdf.text("Annual CTC: INR 18,00,000 (Eighteen Lakhs Per Annum)", margin + 6, y + 29);
  y += 44;

  // Terms
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(15, 23, 42);
  pdf.text("TERMS AND CONDITIONS", margin, y);
  y += 8;

  const clauses = [
    "Position & Responsibilities: You shall faithfully and diligently perform all duties assigned to you by the organization.",
    "Confidentiality & Non-Disclosure: You agree to hold in strict confidence all proprietary, technical, and commercial data.",
    "Code of Conduct: You agree to uphold highest ethical standards and abide by Panthar InfoHub's code of conduct.",
    "Governing Law: This agreement shall be governed by and construed in accordance with the laws of India.",
  ];

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(51, 65, 85);

  for (let i = 0; i < clauses.length; i++) {
    const split = pdf.splitTextToSize(`${i + 1}. ${clauses[i]}`, contentWidth);
    pdf.text(split, margin, y);
    y += split.length * 5 + 3;
  }

  // Footer
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text("DIGITALLY CERTIFIED LEGAL INSTRUMENT - IT ACT 2000 (§65B)", margin, 280);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.text("SHA-256: 86a2c05e2f83e4d75ec1ced5eb7063452455fffe95c9cf25dc5ce816ff72438c", margin, 285);
  pdf.text("Certified Official Copy • Panthar InfoHub Pvt. Ltd.", pageWidth - margin, 285, { align: "right" });

  const arrayBuffer = pdf.output("arraybuffer");
  return Buffer.from(arrayBuffer).toString("base64");
}

async function runTest() {
  console.log("📄 Generating test document PDF attachment...");
  const pdfBase64 = generateTestPdfBase64();
  console.log(`✅ PDF generated! Base64 size: ${pdfBase64.length} chars (starts with ${pdfBase64.slice(0, 15)}...)`);

  console.log("📧 Dispatching email with PDF attachment via Resend API...");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Panthar InfoHub <onboarding@resend.dev>",
      to: ["nandinisahu128@gmail.com"],
      subject: "Official Document: Panthar InfoHub Pvt. Ltd. has issued your Employment Offer (KX-TEST-PDF-001)",
      html: `<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; background: #f8fafc; padding: 24px; color: #0f172a;">
  <div style="max-width: 540px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 16px; border: 1px solid #e2e8f0;">
    <h2 style="margin-top: 0; color: #0f172a;">Panthar InfoHub Pvt. Ltd.</h2>
    <p style="font-size: 15px; color: #334155;">
      Dear <strong>Nandini Sahu</strong>,
    </p>
    <p style="font-size: 14px; color: #475569; line-height: 1.5;">
      We are pleased to issue your official <strong>Employment Offer Letter</strong> (Ref: <code>KX-TEST-PDF-001</code>).
    </p>
    <div style="background: #f1f5f9; padding: 16px; border-radius: 12px; margin: 20px 0;">
      <p style="margin: 4px 0; font-size: 13px;"><strong>Role:</strong> Senior Full-Stack Engineer</p>
      <p style="margin: 4px 0; font-size: 13px;"><strong>Department:</strong> Technology & Product</p>
      <p style="margin: 4px 0; font-size: 13px;"><strong>Annual CTC:</strong> INR 18,00,000</p>
    </div>
    <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 16px; margin: 20px 0; border-radius: 4px;">
      <p style="margin: 0; font-size: 13px; color: #1e40af;">
        📎 <strong>PDF Document Attached:</strong> Your official offer letter has been generated and attached to this email. Please review the attached PDF.
      </p>
    </div>
    <div style="border-top: 1px solid #e2e8f0; margin-top: 24px; padding-top: 16px; font-size: 11px; color: #94a3b8;">
      Certified via KavachX • IT Act 2000 (§65B) Compliant Legal Instrument
    </div>
  </div>
</body>
</html>`,
      attachments: [
        {
          filename: "Nandini_Sahu_KX-TEST-PDF-001.pdf",
          content: pdfBase64,
        },
      ],
    }),
  });

  const data = await res.json();
  console.log("Resend API response:", JSON.stringify(data, null, 2));
  if (data.id) {
    console.log(`🎉 SUCCESS! Email with PDF attached has been delivered to nandinisahu128@gmail.com! Message ID: ${data.id}`);
  }
}

runTest().catch(console.error);
