import { NextRequest, NextResponse } from "next/server";
import { getDocumentsCol, getAuditLogsCol } from "@/lib/mongodb";

// POST /api/sign/[token]/verify-otp - Validate candidate's 6-digit identity OTP code
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    const { code } = body;

    if (!code || typeof code !== "string" || code.trim().length !== 6) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid 6-digit verification code." },
        { status: 400 }
      );
    }

    const documentsCol = await getDocumentsCol();
    const auditLogsCol = await getAuditLogsCol();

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

    if (!document.otpCode || !document.otpExpiresAt) {
      return NextResponse.json(
        { success: false, error: "No active verification code found. Please request a new code." },
        { status: 400 }
      );
    }

    if (new Date() > new Date(document.otpExpiresAt)) {
      return NextResponse.json(
        { success: false, error: "Verification code has expired. Please request a new code." },
        { status: 410 }
      );
    }

    const isMatch = document.otpCode.trim() === code.trim();
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: "Incorrect verification code. Please check your email and try again." },
        { status: 401 }
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    const verifiedAt = new Date();

    // Clear OTP code and mark verified
    await documentsCol.updateOne(
      { _id: document._id },
      {
        $set: {
          otpCode: null,
          otpVerifiedAt: verifiedAt,
          updatedAt: new Date(),
        },
      }
    );

    await auditLogsCol.insertOne({
      documentId: document._id,
      action: "OTP_VERIFIED",
      details: `Recipient identity verified via 6-digit email OTP from IP ${ipAddress}`,
      ipAddress,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      verified: true,
      verifiedAt,
      message: "Identity verified successfully. You may now execute the agreement.",
    });
  } catch (error: any) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to verify code.", details: error.message },
      { status: 500 }
    );
  }
}
