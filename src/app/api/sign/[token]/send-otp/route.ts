import { NextRequest, NextResponse } from "next/server";
import { getDocumentsCol, getOrganizationsCol, toObjectId } from "@/lib/mongodb";
import { sendEmail } from "@/lib/email";

// Helper to mask candidate email (e.g. v***@gmail.com)
function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "***";
  const [local, domain] = email.split("@");
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

// POST /api/sign/[token]/send-otp - Dispatch 6-digit identity verification code to candidate email
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();

    const document = await documentsCol.findOne({
      magicLinkToken: token,
      deletedAt: null,
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired document link." },
        { status: 404 }
      );
    }

    if (document.status === "Signed") {
      return NextResponse.json(
        { success: false, error: "This document has already been signed." },
        { status: 400 }
      );
    }

    if (document.status === "Expired" || (document.expiryDate && new Date(document.expiryDate) < new Date())) {
      return NextResponse.json(
        { success: false, error: "This document's signature validity has expired." },
        { status: 410 }
      );
    }

    // Generate random 6-digit numeric OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to Document record
    await documentsCol.updateOne(
      { _id: document._id },
      {
        $set: {
          otpCode,
          otpExpiresAt,
          updatedAt: new Date(),
        },
      }
    );

    const orgOid = toObjectId(document.organizationId);
    const org = orgOid ? await orgsCol.findOne({ _id: orgOid }) : null;
    const companyName = org?.name || "Panthar InfoHub Pvt. Ltd.";

    // Dispatch OTP email
    await sendEmail({
      to: document.candidateEmail,
      subject: `${otpCode} is your ${companyName} verification code`,
      html: `<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; background: #f8fafc; padding: 24px; color: #0f172a;">
  <div style="max-width: 480px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 16px; border: 1px solid #e2e8f0; text-align: center;">
    <h2 style="margin-top: 0; font-size: 20px;">Identity Verification</h2>
    <p style="color: #475569; font-size: 14px;">
      Hello <strong>${document.candidateName}</strong>, enter the 6-digit code below to unlock and electronically sign your <strong>${document.type.replace(/_/g, " ")}</strong>.
    </p>
    <div style="margin: 24px 0; background: #f1f5f9; padding: 16px; border-radius: 12px; font-size: 32px; font-weight: 800; letter-spacing: 8px; font-family: monospace; color: #0f172a;">
      ${otpCode}
    </div>
    <p style="font-size: 12px; color: #64748b;">
      This code is valid for 10 minutes. If you did not request this document, please disregard this email.
    </p>
    <div style="border-top: 1px solid #e2e8f0; margin-top: 24px; padding-top: 16px; font-size: 11px; color: #94a3b8;">
      Certified via KavachX • IT Act 2000 (§65B) Compliant Signer Identity Gate
    </div>
  </div>
</body>
</html>`,
    });

    return NextResponse.json({
      success: true,
      message: "Verification code sent successfully.",
      maskedEmail: maskEmail(document.candidateEmail),
      expiresInSeconds: 600,
    });
  } catch (error: any) {
    console.error("Send OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to dispatch verification code.", details: error.message },
      { status: 500 }
    );
  }
}
