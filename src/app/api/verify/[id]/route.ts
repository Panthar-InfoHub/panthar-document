import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getSignaturesCol,
  getAuditLogsCol,
  getRevisionsCol,
  toObjectId,
} from "@/lib/mongodb";
import {
  buildLegalAuditCertificate,
  computeDocumentSha256,
  buildDocumentCanonicalPayload,
} from "@/lib/documentVerification";

// Helper to mask email for public privacy (e.g. j***n@gmail.com)
function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "***";
  const [local, domain] = email.split("@");
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

// GET /api/verify/[id] - Public API to verify a document by ID, DocNumber or SHA-256 hash
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const queryHash = searchParams.get("hash");

    if (!id) {
      return NextResponse.json(
        { success: false, verified: false, status: "INVALID_REQUEST", error: "Document identifier is required." },
        { status: 400 }
      );
    }

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const signaturesCol = await getSignaturesCol();
    const auditLogsCol = await getAuditLogsCol();
    const revisionsCol = await getRevisionsCol();

    // Lookup document safely by id, docNumber, or sha256Hash
    const oid = toObjectId(id);
    const orConditions: any[] = [{ docNumber: id }, { sha256Hash: id }];
    if (oid) orConditions.unshift({ _id: oid });

    const doc = await documentsCol.findOne({
      $or: orConditions,
    });

    if (!doc) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "NOT_FOUND",
          error: "No record found matching this document identifier. The document may be invalid or fraudulent.",
        },
        { status: 404 }
      );
    }

    // Check if document was revoked or soft-deleted
    if (doc.deletedAt !== null && doc.deletedAt !== undefined || doc.status === "Revoked") {
      const orgOid = toObjectId(doc.organizationId);
      const org = orgOid ? await orgsCol.findOne({ _id: orgOid }) : null;
      return NextResponse.json({
        success: true,
        verified: false,
        status: "REVOKED",
        message: "This document was officially revoked or cancelled by the issuing organization.",
        document: {
          docNumber: doc.docNumber,
          type: doc.type,
          status: "Revoked",
          organizationName: org?.name || "Panthar InfoHub Pvt. Ltd.",
          revokedAt: doc.deletedAt || doc.updatedAt,
        },
      });
    }

    const docOid = doc._id;
    const orgOid = toObjectId(doc.organizationId);

    const [organization, signatures, auditLogs, revisions] = await Promise.all([
      orgOid ? orgsCol.findOne({ _id: orgOid }) : null,
      signaturesCol
        .find({ $or: [{ documentId: docOid }, { documentId: docOid.toString() }] })
        .sort({ signedAt: -1 })
        .toArray(),
      auditLogsCol
        .find({ $or: [{ documentId: docOid }, { documentId: docOid.toString() }] })
        .sort({ createdAt: -1 })
        .limit(10)
        .toArray(),
      revisionsCol
        .find({ $or: [{ documentId: docOid }, { documentId: docOid.toString() }] })
        .sort({ versionNumber: 1 })
        .toArray(),
    ]);

    doc.organization = organization;
    doc.signatures = signatures;
    doc.auditLogs = auditLogs;
    doc.revisions = revisions;

    // Verify SHA-256 cryptographic hash integrity
    const expectedHash = doc.sha256Hash || computeDocumentSha256(buildDocumentCanonicalPayload(doc));
    let tamperCheckPassed = true;

    if (queryHash && queryHash.trim()) {
      tamperCheckPassed = queryHash.toLowerCase().trim() === expectedHash.toLowerCase().trim();
    }

    const certificate = buildLegalAuditCertificate({
      document: doc,
      organization: doc.organization,
      signature: doc.signatures?.[0],
      auditLogs: doc.auditLogs,
    });

    return NextResponse.json({
      success: true,
      verified: tamperCheckPassed,
      status: tamperCheckPassed ? "AUTHENTIC" : "TAMPERED",
      document: {
        docNumber: doc.docNumber,
        type: doc.type,
        status: doc.status,
        role: doc.role,
        department: doc.department,
        workLocation: doc.workLocation,
        candidateName: doc.candidateName,
        candidateEmailMasked: maskEmail(doc.candidateEmail),
        issueDate: doc.issueDate ? new Date(doc.issueDate).toISOString().split("T")[0] : "",
        joiningDate: doc.joiningDate ? new Date(doc.joiningDate).toISOString().split("T")[0] : null,
        sha256Fingerprint: expectedHash,
        organization: {
          name: doc.organization?.name || "Panthar InfoHub Pvt. Ltd.",
          registrationNo: doc.organization?.registrationNo || "CIN: U72200DL2024PTC398124",
          website: doc.organization?.website || "https://pantharinfohub.com",
          logoUrl: doc.organization?.logoUrl,
        },
        isSigned: doc.status === "Signed",
        signedAt: doc.signatures?.[0]?.signedAt || null,
        signerName: doc.signatures?.[0]?.signerName || null,
        isCountersigned: Boolean(doc.companySignedAt),
        companySignerName: doc.companySignerName || doc.organization?.signeeName || null,
        companySignedAt: doc.companySignedAt || null,
        revisionNumber: (doc.revisions?.length || 0) + 1,
        revisions: doc.revisions?.map((r: any) => ({
          versionNumber: r.versionNumber,
          changesSummary: r.changesSummary,
          createdAt: r.createdAt,
        })) || [],
        tamperCheckPassed,
      },
      certificate,
    });
  } catch (error: any) {
    console.error("Verification API error:", error);
    return NextResponse.json(
      { success: false, verified: false, status: "SERVER_ERROR", error: "Internal verification service error." },
      { status: 500 }
    );
  }
}

// POST /api/verify/[id] - Upload a PDF buffer to test its SHA-256 hash against the DB record
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { fileBase64, sha256Input } = body;

    let computedHash = sha256Input;
    if (fileBase64) {
      const buffer = Buffer.from(fileBase64, "base64");
      computedHash = computeDocumentSha256(buffer);
    }

    if (!computedHash) {
      return NextResponse.json(
        { success: false, error: "Please provide either fileBase64 or sha256Input to verify." },
        { status: 400 }
      );
    }

    const documentsCol = await getDocumentsCol();
    const oid = toObjectId(id);
    const query = oid
      ? { $or: [{ _id: oid }, { docNumber: id }], deletedAt: null }
      : { docNumber: id, deletedAt: null };

    const doc = await documentsCol.findOne(query);

    if (!doc) {
      return NextResponse.json(
        { success: false, verified: false, status: "NOT_FOUND", error: "Document not found." },
        { status: 404 }
      );
    }

    const expectedHash = doc.sha256Hash || computeDocumentSha256(buildDocumentCanonicalPayload(doc));
    const isAuthentic = computedHash.toLowerCase().trim() === expectedHash.toLowerCase().trim();

    return NextResponse.json({
      success: true,
      verified: isAuthentic,
      status: isAuthentic ? "AUTHENTIC" : "TAMPERED",
      computedHash,
      expectedHash,
      message: isAuthentic
        ? "Document checksum matches the official issuer record 100%. Authentic document."
        : "Warning: Cryptographic hash mismatch! The uploaded file has been modified or forged.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, verified: false, error: error.message || "Failed to process verification test." },
      { status: 500 }
    );
  }
}
