import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getSignaturesCol,
  getAuditLogsCol,
  toObjectId,
} from "@/lib/mongodb";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { computeDocumentSha256, buildDocumentCanonicalPayload } from "@/lib/documentVerification";
import { sendEmail, buildSignedConfirmationHtml } from "@/lib/email";
import { getDocumentVerificationUrl } from "@/lib/documentVerification";

// POST /api/documents/[id]/countersign - Apply official company countersignature & seal
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 1. Authenticate HR / Director session
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const session = token ? await verifyAuthToken(token) : null;

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Please log in as an authorized signatory." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { signerName, signerTitle, signatureUrl, signatureData } = body;

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const signaturesCol = await getSignaturesCol();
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

    const orgOid = toObjectId(doc.organizationId);
    const [organization, existingSigs] = await Promise.all([
      orgOid ? orgsCol.findOne({ _id: orgOid }) : null,
      signaturesCol.find({ $or: [{ documentId: doc._id }, { documentId: doc._id.toString() }] }).toArray(),
    ]);

    doc.organization = organization;
    doc.signatures = existingSigs;

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "Authorized Director Client";

    const officialSignerName = signerName || session.name || "Abhay Namdev";
    const officialSignerTitle = signerTitle || session.designation || "Founder & CEO";
    const officialSignature = signatureUrl || signatureData || doc.organization?.signeeSignatureUrl;

    const companySignedAt = new Date();

    // Recompute cryptographic SHA-256 hash including company countersignature
    const updatedCanonical = buildDocumentCanonicalPayload(doc) + `::COMPANY_SIG::${officialSignerName}::${companySignedAt.toISOString()}`;
    const newSha256 = computeDocumentSha256(updatedCanonical);

    // Record Company Signature
    await signaturesCol.insertOne({
      documentId: doc._id,
      signerType: "COMPANY",
      signerName: officialSignerName,
      signerEmail: session.email || doc.organization?.email || "director@pantharinfohub.com",
      signatureData: officialSignature || "",
      signatureUrl: signatureUrl || null,
      ipAddress,
      userAgent,
      signedAt: companySignedAt,
    });

    // Record Audit Log
    await auditLogsCol.insertOne({
      documentId: doc._id,
      action: "COUNTERSIGNED",
      details: `Official company digital signature and seal applied by ${officialSignerName} (${officialSignerTitle}) from IP ${ipAddress}`,
      ipAddress,
      userAgent,
      createdAt: new Date(),
    });

    // Update Document state
    await documentsCol.updateOne(
      { _id: doc._id },
      {
        $set: {
          companySignedAt,
          companySignerName: officialSignerName,
          companySignerTitle: officialSignerTitle,
          companySignatureUrl: officialSignature,
          sha256Hash: newSha256,
          updatedAt: new Date(),
        },
      }
    );

    // If candidate has already signed, dispatch completion email
    const recipientSig = doc.signatures?.find((s: any) => s.signerType === "RECIPIENT");
    if (recipientSig) {
      const verificationUrl = getDocumentVerificationUrl(doc.docNumber, newSha256);
      sendEmail({
        to: [doc.candidateEmail, doc.organization?.email || "contact@pantharinfohub.com"],
        subject: `Fully Executed Agreement: ${doc.type.replace(/_/g, " ")} (${doc.docNumber})`,
        html: buildSignedConfirmationHtml({
          candidateName: doc.candidateName,
          docNumber: doc.docNumber,
          documentType: doc.type,
          companyName: doc.organization?.name || "Panthar InfoHub Pvt. Ltd.",
          verificationUrl,
          signedAt: companySignedAt.toLocaleString(),
        }),
      }).catch((e) => console.warn("Failed to dispatch execution email:", e));
    }

    return NextResponse.json({
      success: true,
      message: "Company countersignature successfully affixed.",
      document: {
        id: doc._id.toString(),
        docNumber: doc.docNumber,
        companySignedAt,
        companySignerName: officialSignerName,
        sha256Hash: newSha256,
      },
    });
  } catch (error: any) {
    console.error("Countersign API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to apply countersignature", details: error.message },
      { status: 500 }
    );
  }
}
