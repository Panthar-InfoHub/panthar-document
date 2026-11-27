import { NextRequest, NextResponse } from "next/server";
import { getDocumentsCol, getAuditLogsCol, toObjectId } from "@/lib/mongodb";
import { getStorageDownloadUrl } from "@/lib/storageClient";

// GET /api/documents/[id]/download - Generate secure, expiring download link or stream
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const documentsCol = await getDocumentsCol();
    const auditLogsCol = await getAuditLogsCol();

    const oid = toObjectId(id);
    const query = oid
      ? { $or: [{ _id: oid }, { docNumber: id }], deletedAt: null }
      : { docNumber: id, deletedAt: null };

    const doc = await documentsCol.findOne(query);

    if (!doc) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }

    // If a cloud-stored signed PDF exists, generate an expiring signed download URL
    if (doc.signedPdfUrl || doc.pdfUrl) {
      const storageKey = doc.signedPdfUrl || doc.pdfUrl;
      const downloadUrl = getStorageDownloadUrl(storageKey, 900); // 15-minute validity

      // Log download in audit trail
      const forwardedFor = request.headers.get("x-forwarded-for");
      const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

      auditLogsCol.insertOne({
        documentId: doc._id,
        action: "DOWNLOADED",
        details: `Document PDF downloaded via secure link`,
        ipAddress,
        createdAt: new Date(),
      }).catch((e: any) => console.warn("Could not log download audit event:", e));

      return NextResponse.redirect(downloadUrl);
    }

    // Fallback: Redirect to render endpoint
    return NextResponse.redirect(new URL(`/api/documents/${encodeURIComponent(doc.docNumber)}/pdf`, request.url));
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to download document", details: error.message },
      { status: 500 }
    );
  }
}
