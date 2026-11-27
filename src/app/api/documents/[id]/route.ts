import { NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getAuditLogsCol,
  getSignaturesCol,
  toObjectId,
  serializeDoc,
} from "@/lib/mongodb";

// GET /api/documents/[id] - Fetch single document by ID or docNumber
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const auditLogsCol = await getAuditLogsCol();
    const signaturesCol = await getSignaturesCol();

    const oid = toObjectId(id);
    const query = oid
      ? { $or: [{ _id: oid }, { docNumber: id }], deletedAt: null }
      : { docNumber: id, deletedAt: null };

    const document = await documentsCol.findOne(query);

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }

    const docOid = document._id;
    const orgOid = toObjectId(document.organizationId);

    const [auditLogs, signatures, organization] = await Promise.all([
      auditLogsCol
        .find({ $or: [{ documentId: docOid }, { documentId: docOid.toString() }] })
        .sort({ createdAt: -1 })
        .toArray()
        .then((logs) =>
          logs.map((l: any) => ({
            id: l._id.toString(),
            action: l.action,
            details: l.details,
            createdAt: l.createdAt,
          }))
        )
        .catch(() => []),
      signaturesCol
        .find({ $or: [{ documentId: docOid }, { documentId: docOid.toString() }] })
        .toArray()
        .then((sigs) =>
          sigs.map((s: any) => ({
            id: s._id.toString(),
            signerType: s.signerType,
            signerName: s.signerName,
            signerEmail: s.signerEmail,
            signedAt: s.signedAt,
          }))
        )
        .catch(() => []),
      orgOid ? orgsCol.findOne({ _id: orgOid }).catch(() => null) : null,
    ]);

    const serializedOrg = organization
      ? {
          id: organization._id.toString(),
          name: organization.name,
          logoUrl: organization.logoUrl,
          stampUrl: organization.stampUrl,
          signeeName: organization.signeeName,
          signeeTitle: organization.signeeTitle,
          signeeSignatureUrl: organization.signeeSignatureUrl,
          letterheadStyle: organization.letterheadStyle,
          primaryColor: organization.primaryColor,
          slug: organization.slug,
        }
      : undefined;

    return NextResponse.json({
      success: true,
      data: {
        ...serializeDoc(document),
        auditLogs,
        signatures,
        organization: serializedOrg,
        company: serializedOrg,
        issueDate: document.issueDate ? new Date(document.issueDate).toISOString().split("T")[0] : "",
        joiningDate: document.joiningDate ? new Date(document.joiningDate).toISOString().split("T")[0] : undefined,
        expiryDate: document.expiryDate ? new Date(document.expiryDate).toISOString().split("T")[0] : undefined,
        annualCtc: document.annualCtc ? Number(document.annualCtc) : undefined,
        stipendMonthly: document.stipendMonthly ? Number(document.stipendMonthly) : undefined,
        customClauses: Array.isArray(document.customClauses)
          ? document.customClauses
          : typeof document.customClauses === "string"
          ? JSON.parse(document.customClauses)
          : [],
        salaryBreakdown:
          typeof document.salaryBreakdown === "string" && document.salaryBreakdown
            ? JSON.parse(document.salaryBreakdown)
            : document.salaryBreakdown || undefined,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch document", details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/documents/[id] - Soft delete document to preserve legal audit trail
export async function DELETE(
  request: Request,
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

    const existing = await documentsCol.findOne(query);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Document not found or already deleted" },
        { status: 404 }
      );
    }

    // Perform compliant Soft-Delete
    await documentsCol.updateOne(
      { _id: existing._id },
      {
        $set: {
          deletedAt: new Date(),
          status: "Revoked",
          updatedAt: new Date(),
        },
      }
    );

    await auditLogsCol.insertOne({
      documentId: existing._id,
      action: "REVOKED",
      details: "Document archived/soft-deleted by administrator",
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: "Document safely archived (soft-deleted)",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to delete document", details: error.message },
      { status: 500 }
    );
  }
}
