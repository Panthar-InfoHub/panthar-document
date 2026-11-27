import { NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getSignaturesCol,
  getAuditLogsCol,
  toObjectId,
  serializeDoc,
} from "@/lib/mongodb";
import { computeDocumentSha256, buildDocumentCanonicalPayload, getDocumentVerificationUrl } from "@/lib/documentVerification";
import { sendEmail, buildSignedConfirmationHtml } from "@/lib/email";
import { dispatchWebhookEvent } from "@/lib/webhookDispatcher";

// GET /api/sign/[token] - Fetch public document details by magic token for signing
export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const signaturesCol = await getSignaturesCol();
    const auditLogsCol = await getAuditLogsCol();

    const document = await documentsCol.findOne({
      magicLinkToken: token,
      deletedAt: null,
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Invalid, expired, or revoked signing link." },
        { status: 404 }
      );
    }

    const orgOid = toObjectId(document.organizationId);
    const [organization, signatures] = await Promise.all([
      orgOid ? orgsCol.findOne({ _id: orgOid }) : null,
      signaturesCol.find({ $or: [{ documentId: document._id }, { documentId: document._id.toString() }] }).toArray(),
    ]);

    document.organization = organization;
    document.signatures = signatures;

    // Check if document has expired
    if (
      document.status === "Expired" ||
      (document.expiryDate && new Date(document.expiryDate) < new Date() && document.status !== "Signed")
    ) {
      if (document.status !== "Expired") {
        documentsCol.updateOne(
          { _id: document._id },
          { $set: { status: "Expired", updatedAt: new Date() } }
        ).catch(() => {});
      }
      return NextResponse.json(
        {
          success: false,
          error: `This document's validity period expired on ${new Date(document.expiryDate).toLocaleDateString()}. It can no longer be signed. Please contact HR to request a renewed letter.`,
          status: "Expired",
        },
        { status: 410 }
      );
    }

    // Capture IP address for viewing audit trail
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "Unknown Device";

    // Update status to 'Viewed' if it was 'Issued' or 'Draft' and log audit entry asynchronously
    if (document.status === "Issued" || document.status === "Draft") {
      documentsCol.updateOne(
        { _id: document._id },
        { $set: { status: "Viewed", updatedAt: new Date() } }
      ).catch(() => {});

      auditLogsCol.insertOne({
        documentId: document._id,
        action: "VIEWED",
        details: "Document opened and viewed by candidate via magic link",
        ipAddress,
        userAgent,
        createdAt: new Date(),
      }).catch((err: any) => console.warn("Failed to log view event:", err));

      dispatchWebhookEvent("document.viewed", document).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      data: {
        ...serializeDoc(document),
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
        company: organization,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to retrieve document", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/sign/[token] - Sign the document and log the legal audit trail
export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();

    const { signerName, signerEmail, signatureData } = body;

    if (!signatureData) {
      return NextResponse.json(
        { success: false, error: "Signature data is required." },
        { status: 400 }
      );
    }

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const signaturesCol = await getSignaturesCol();
    const auditLogsCol = await getAuditLogsCol();

    // Find the document by magic token
    const document = await documentsCol.findOne({
      magicLinkToken: token,
      deletedAt: null,
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Document not found or invalid token" },
        { status: 404 }
      );
    }

    if (document.status === "Signed") {
      return NextResponse.json(
        { success: false, error: "This document has already been signed" },
        { status: 400 }
      );
    }

    if (
      document.status === "Expired" ||
      (document.expiryDate && new Date(document.expiryDate) < new Date())
    ) {
      return NextResponse.json(
        { success: false, error: "This document's signature validity has expired. It can no longer be signed." },
        { status: 410 }
      );
    }

    // Capture IP address & user agent for audit compliance
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "Unknown Device";

    const finalSignerName = signerName || document.candidateName;
    const finalSignerEmail = signerEmail || document.candidateEmail;

    // Compute final cryptographic SHA-256 seal of the executed agreement
    const finalSha256 = computeDocumentSha256(
      buildDocumentCanonicalPayload(document) + `::SIGNER::${finalSignerEmail}::TIMESTAMP::${new Date().toISOString()}`
    );

    const signedAt = new Date();

    // Create signature record
    const sigRes = await signaturesCol.insertOne({
      documentId: document._id,
      signerType: "RECIPIENT",
      signerName: finalSignerName,
      signerEmail: finalSignerEmail,
      signatureData,
      ipAddress,
      userAgent,
      signedAt,
    });

    // Update document status to Signed
    await documentsCol.updateOne(
      { _id: document._id },
      {
        $set: {
          status: "Signed",
          sha256Hash: finalSha256,
          updatedAt: new Date(),
        },
      }
    );

    // Record audit event
    await auditLogsCol.insertOne({
      documentId: document._id,
      action: "SIGNED",
      details: `Accepted and signed by ${finalSignerName} (${finalSignerEmail}) from IP ${ipAddress}`,
      ipAddress,
      userAgent,
      createdAt: new Date(),
    });

    const orgOid = toObjectId(document.organizationId);
    const org = orgOid ? await orgsCol.findOne({ _id: orgOid }) : null;

    // Asynchronously dispatch signed execution confirmation emails
    const verificationUrl = getDocumentVerificationUrl(document.docNumber, finalSha256);
    const orgEmail = org?.email || "contact@pantharinfohub.com";
    const companyName = org?.name || "Panthar InfoHub Pvt. Ltd.";

    sendEmail({
      to: [finalSignerEmail, orgEmail],
      subject: `Completed Agreement: ${document.type.replace(/_/g, " ")} for ${finalSignerName} (${document.docNumber})`,
      html: buildSignedConfirmationHtml({
        candidateName: finalSignerName,
        docNumber: document.docNumber,
        documentType: document.type,
        companyName,
        verificationUrl,
        signedAt: signedAt.toLocaleString(),
      }),
    }).catch((err) => console.warn("Failed to dispatch completion emails:", err));

    // Dispatch outbound webhooks & Slack alert
    dispatchWebhookEvent("document.signed", { ...document, status: "Signed", sha256Hash: finalSha256 }, {
      signedAt,
      signerName: finalSignerName,
      signerEmail: finalSignerEmail,
      signatureId: sigRes.insertedId.toString(),
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Document successfully signed!",
      data: {
        documentId: document._id.toString(),
        status: "Signed",
        signedAt,
      },
    });
  } catch (error: any) {
    console.error("Error signing document:", error);
    return NextResponse.json(
      { success: false, error: "Failed to sign document", details: error.message },
      { status: 500 }
    );
  }
}
