import { NextRequest, NextResponse } from "next/server";
import { getDocumentsCol, getAuditLogsCol } from "@/lib/mongodb";

// POST /api/cron/expire-documents - Daily cron job to expire past-due documents
export async function POST(request: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET || "panthar_kavachx_cron_secret_2026";
    const authHeader = request.headers.get("authorization");
    const querySecret = new URL(request.url).searchParams.get("secret");

    const isAuthorized =
      authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret;

    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Invalid or missing cron secret." },
        { status: 401 }
      );
    }

    const now = new Date();
    const documentsCol = await getDocumentsCol();
    const auditLogsCol = await getAuditLogsCol();

    // Find all active documents whose expiryDate has passed
    const expiredDocs = await documentsCol
      .find({
        status: { $in: ["Draft", "Issued", "Viewed"] },
        expiryDate: { $lte: now },
        deletedAt: null,
      })
      .toArray();

    if (expiredDocs.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No documents expired today.",
        expiredCount: 0,
      });
    }

    const expiredOids = expiredDocs.map((d: any) => d._id);

    // Update document statuses to Expired
    await documentsCol.updateMany(
      { _id: { $in: expiredOids } },
      { $set: { status: "Expired", updatedAt: new Date() } }
    );

    // Create immutable audit log records for each expired document
    const auditEntries = expiredDocs.map((d: any) => ({
      documentId: d._id,
      action: "EXPIRED",
      details: `Document validity expired automatically on ${now.toISOString().split("T")[0]}`,
      createdAt: new Date(),
    }));

    await auditLogsCol.insertMany(auditEntries);

    return NextResponse.json({
      success: true,
      message: `Successfully expired ${expiredDocs.length} overdue document(s).`,
      expiredCount: expiredDocs.length,
      expiredDocuments: expiredDocs.map((d: any) => d.docNumber),
    });
  } catch (error: any) {
    console.error("Cron expiry error:", error);
    return NextResponse.json(
      { success: false, error: "Cron execution failed.", details: error.message },
      { status: 500 }
    );
  }
}

// Support GET for simple browser / uptime monitors with query secret
export async function GET(request: NextRequest) {
  return POST(request);
}
