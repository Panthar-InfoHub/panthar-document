import fs from "fs";
import path from "path";

export interface EmailAttachment {
  filename: string;
  content: string; // Base64 string
}

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

export interface EmailDispatchResult {
  success: boolean;
  messageId?: string;
  provider: "resend" | "smtp" | "console";
  error?: string;
  statusCode?: number;
}

/**
 * Resolves the appropriate organization sender details (From and Reply-To)
 * based on the active company / organization context.
 */
export function getOrganizationEmailSender(orgKeyOrSlug: "panther" | "kavach" | string) {
  const isPanther = orgKeyOrSlug?.toLowerCase().includes("panth");

  if (isPanther) {
    const from =
      process.env.PANTHAR_EMAIL_FROM ||
      process.env.EMAIL_FROM ||
      "Panthar InfoHub <onboarding@resend.dev>";
    const replyTo =
      process.env.PANTHAR_EMAIL_REPLY_TO ||
      process.env.EMAIL_REPLY_TO ||
      "connect@pantharinfohub.com";
    return {
      from,
      replyTo,
      companyName: "Panthar InfoHub Pvt. Ltd.",
      cin: "CIN: U72200DL2024PTC398124",
    };
  } else {
    const from =
      process.env.KAVACHX_EMAIL_FROM ||
      process.env.EMAIL_FROM ||
      "KavachX Technologies <onboarding@resend.dev>";
    const replyTo =
      process.env.KAVACHX_EMAIL_REPLY_TO ||
      process.env.EMAIL_REPLY_TO ||
      "connect@kavachx.io";
    return {
      from,
      replyTo,
      companyName: "KavachX Technologies",
      cin: "CIN: U72900DL2023PTC412389",
    };
  }
}

/**
 * Robustly load Resend credentials from process.env or direct disk read of .env
 */
function getResendConfig() {
  let apiKey = process.env.RESEND_API_KEY;
  let from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    try {
      const envPath = path.resolve(process.cwd(), ".env");
      if (fs.existsSync(envPath)) {
        const text = fs.readFileSync(envPath, "utf-8");
        if (!apiKey) {
          const m = text.match(/RESEND_API_KEY=["']?([^"'\r\n]+)["']?/);
          if (m && m[1]) apiKey = m[1].trim();
        }
        if (!from) {
          const m = text.match(/EMAIL_FROM=["']?([^"'\r\n]+)["']?/);
          if (m && m[1]) from = m[1].trim();
        }
      }
    } catch {
      // ignore
    }
  }

  return {
  apiKey: apiKey,
  from: from || "Panthar InfoHub <onboarding@resend.dev>",
};
}

/**
 * Sends a transactional email using Resend, SMTP, or developer console fallback.
 */
export async function sendEmail(payload: EmailPayload): Promise<EmailDispatchResult> {
  const { apiKey: resendApiKey, from: defaultFrom } = getResendConfig();
  const fromAddress = payload.from || defaultFrom;
  const recipients = Array.isArray(payload.to) ? payload.to : [payload.to];

  // 1. Primary Driver: Resend API (Zero-dependency fetch)
  if (resendApiKey) {
    try {
      const bodyPayload: Record<string, any> = {
        from: fromAddress,
        to: recipients,
        subject: payload.subject,
        html: payload.html,
        reply_to: payload.replyTo,
      };

      if (payload.attachments && payload.attachments.length > 0) {
        bodyPayload.attachments = payload.attachments.map((att) => ({
          filename: att.filename,
          content: att.content,
        }));
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyPayload),
      });

      let json: any = null;
      try {
        json = await res.json();
      } catch {
        json = { message: `Resend HTTP ${res.status}: ${res.statusText}` };
      }
      if (res.ok) {
        return {
          success: true,
          messageId: json.id,
          provider: "resend",
        };
      } else {
        console.warn("Resend API rejected email:", json);
        let errorMsg = json.message || "Resend rejected email dispatch";
        if (
          json.statusCode === 403 ||
          errorMsg.toLowerCase().includes("testing emails to your own email address") ||
          errorMsg.toLowerCase().includes("only send to")
        ) {
          errorMsg =
            "Resend Sandbox Restriction: Because your custom domain is not yet verified in Resend, emails can only be delivered to your registered test account (nandinisahu128@gmail.com). To email candidates directly, please complete domain verification in Resend Domains.";
        } else if (errorMsg.toLowerCase().includes("not verified")) {
          errorMsg =
            `Resend Domain Unverified: The sender address "${fromAddress}" is not verified in Resend. Please verify DNS records for your domain in Resend Domains before sending with this address.`;
        }
        return {
          success: false,
          error: errorMsg,
          statusCode: json.statusCode || res.status,
          provider: "resend",
        };
      }
    } catch (resendErr: any) {
      console.warn("Resend email dispatch error:", resendErr.message);
      return {
        success: false,
        error: resendErr.message,
        statusCode: 502,
        provider: "resend",
      };
    }
  }

  // 2. Development & Staging Fallback: Clean Console Logger
  console.log("\n=======================================================");
  console.log("📧 [TRANSACTIONAL EMAIL DISPATCH]");
  console.log(`From:    ${fromAddress}`);
  console.log(`To:      ${recipients.join(", ")}`);
  console.log(`Subject: ${payload.subject}`);
  console.log("-------------------------------------------------------");
  console.log("Preview / Link extracted from email HTML:");

  // Extract link from HTML for quick clicking in terminal
  const linkMatch = payload.html.match(/href="([^"]+)"/);
  if (linkMatch) {
    console.log(`👉 Link: ${linkMatch[1]}`);
  }
  console.log("=======================================================\n");

  return {
    success: true,
    messageId: `simulated-${Date.now()}`,
    provider: "console",
  };
}

// --- Branded HTML Email Template Generators ---

/**
 * 1. Email template sent to candidate when a document is issued.
 */
export function buildInvitationEmailHtml(data: {
  candidateName: string;
  documentType: string;
  docNumber: string;
  role: string;
  companyName: string;
  signingUrl: string;
  expiryDate?: string;
  hasPdfAttachment?: boolean;
  pdfFilename?: string;
}): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #0f172a; }
    .container { max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: #0f172a; padding: 28px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { color: #94a3b8; margin: 4px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
    .body { padding: 32px; }
    .meta-box { background: #f1f5f9; border-radius: 12px; padding: 18px; margin: 20px 0; border: 1px solid #e2e8f0; }
    .meta-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; }
    .meta-label { color: #64748b; }
    .meta-value { font-weight: 600; color: #0f172a; }
    .cta-btn { display: inline-block; background: #0f172a; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 9999px; font-size: 14px; font-weight: 700; text-align: center; margin: 24px 0; box-shadow: 0 4px 10px rgba(15,23,42,0.2); }
    .attachment-box { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 12px 16px; margin: 20px 0; font-size: 13px; color: #065f46; display: flex; align-items: center; gap: 8px; }
    .footer { border-top: 1px solid #e2e8f0; padding: 20px 32px; text-align: center; font-size: 11px; color: #94a3b8; background: #f8fafc; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${data.companyName}</h1>
      <p>Official Legal Instrument Verification Portal</p>
    </div>
    <div class="body">
      <h2 style="font-size: 18px; margin-top: 0; font-weight: 700;">Hello ${data.candidateName},</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        ${data.companyName} has formally issued your official <strong>${data.documentType.replace(/_/g, " ")}</strong>. Please review the official terms and complete your electronic signature via our secure portal.
      </p>

      ${
        data.hasPdfAttachment
          ? `<div class="attachment-box">
              <span>📎</span>
              <span><strong>Official PDF Attached:</strong> A certified PDF copy (<em>${data.pdfFilename || `${data.docNumber}.pdf`}</em>) has been attached to this email for your records.</span>
            </div>`
          : ""
      }

      <div class="meta-box">
        <div class="meta-row">
          <span class="meta-label">Document ID:</span>
          <span class="meta-value">${data.docNumber}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Position / Role:</span>
          <span class="meta-value">${data.role}</span>
        </div>
        ${
          data.expiryDate
            ? `<div class="meta-row" style="margin-bottom: 0;">
                <span class="meta-label">Signature Deadline:</span>
                <span class="meta-value" style="color: #b91c1c;">${data.expiryDate}</span>
              </div>`
            : ""
        }
      </div>

      <div style="text-align: center;">
        <a href="${data.signingUrl}" class="cta-btn">
          Review & Complete Signature &rarr;
        </a>
      </div>

      <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
        If you have questions regarding the terms, please contact your authorized HR representative.
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0;">Certified via KavachX DocuCraft Platform • IT Act 2000 (§65B) Compliant</p>
      <p style="margin: 4px 0 0 0;">This email was sent securely to you as an official recipient.</p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * 2. Notification sent to HR when the candidate opens their letter.
 */
export function buildHrViewNotificationHtml(data: {
  candidateName: string;
  candidateEmail: string;
  docNumber: string;
  documentType: string;
  ipAddress: string;
  viewedAt: string;
}): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: sans-serif; background: #f8fafc; padding: 20px; color: #0f172a; }
    .box { max-width: 500px; margin: 0 auto; background: #fff; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="box">
    <h3 style="margin-top:0; color: #0369a1;">Candidate Opened Legal Document</h3>
    <p><strong>Candidate:</strong> ${data.candidateName} (${data.candidateEmail})</p>
    <p><strong>Document ID:</strong> ${data.docNumber} (${data.documentType})</p>
    <p><strong>IP Address:</strong> ${data.ipAddress}</p>
    <p><strong>Timestamp:</strong> ${data.viewedAt}</p>
  </div>
</body>
</html>`;
}

/**
 * 3. Execution confirmation email sent to both parties when signed.
 */
export function buildSignedConfirmationHtml(data: {
  candidateName: string;
  docNumber: string;
  documentType: string;
  companyName: string;
  verificationUrl: string;
  signedAt: string;
}): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: sans-serif; background: #f8fafc; padding: 24px; color: #0f172a; }
    .card { max-width: 580px; margin: 0 auto; background: #fff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 32px; text-align: center; }
    .badge { display: inline-block; background: #dcfce7; color: #15803d; font-weight: bold; font-size: 12px; padding: 4px 12px; border-radius: 9999px; margin-bottom: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">&#10003; Formally Executed &amp; Recorded</div>
    <h1 style="font-size: 20px; margin-top: 0;">Legal Agreement Completed</h1>
    <p style="color: #475569; font-size: 14px;">
      The <strong>${data.documentType.replace(/_/g, " ")}</strong> for <strong>${data.candidateName}</strong> (${data.docNumber}) has been signed and permanently sealed.
    </p>
    <p style="font-size: 12px; color: #64748b;">
      Signed at: ${data.signedAt}
    </p>
    <div style="margin-top: 24px;">
      <a href="${data.verificationUrl}" style="background: #0f172a; color: #fff; padding: 12px 24px; border-radius: 9999px; text-decoration: none; font-size: 13px; font-weight: bold;">
        View Official Authenticity Certificate &rarr;
      </a>
    </div>
  </div>
</body>
</html>`;
}

