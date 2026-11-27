import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getRevisionsCol,
  getAuditLogsCol,
  toObjectId,
} from "@/lib/mongodb";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { computeDocumentSha256, buildDocumentCanonicalPayload } from "@/lib/documentVerification";
import { sendEmail, buildInvitationEmailHtml } from "@/lib/email";
import crypto from "crypto";

// POST /api/documents/[id]/revise - Create a new revision/amendment for a document
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 1. Authenticate user
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const session = token ? await verifyAuthToken(token) : null;

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Please log in to create an amendment." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      changesSummary,
      annualCtc,
      stipendMonthly,
      joiningDate,
      role,
      department,
      workLocation,
      customClauses,
      salaryBreakdown,
      additionalNotes,
    } = body;

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const revisionsCol = await getRevisionsCol();
    const auditLogsCol = await getAuditLogsCol();

    const oid = toObjectId(id);
    const query = oid
      ? { $or: [{ _id: oid }, { docNumber: id }], deletedAt: null }
      : { docNumber: id, deletedAt: null };

    const existingDoc = await documentsCol.findOne(query);

    if (!existingDoc) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }

    const docOid = existingDoc._id;
    const existingRevisions = await revisionsCol.find({
      $or: [{ documentId: docOid }, { documentId: docOid.toString() }],
    }).toArray();

    const nextVersionNumber = existingRevisions.length + 1;
    const summary = changesSummary || `Terms amended by ${session.name}`;

    // 1. Archive previous state into DocumentRevision
    await revisionsCol.insertOne({
      documentId: docOid,
      versionNumber: nextVersionNumber,
      changesSummary: summary,
      snapshotData: {
        docNumber: existingDoc.docNumber,
        candidateName: existingDoc.candidateName,
        candidateEmail: existingDoc.candidateEmail,
        role: existingDoc.role,
        annualCtc: existingDoc.annualCtc,
        joiningDate: existingDoc.joiningDate,
        customClauses: existingDoc.customClauses,
        salaryBreakdown: existingDoc.salaryBreakdown,
        status: existingDoc.status,
        sha256Hash: existingDoc.sha256Hash,
      },
      createdAt: new Date(),
    });

    // 2. Prepare new fields
    const newJoiningDate = joiningDate ? new Date(joiningDate) : existingDoc.joiningDate;
    const newClauses = customClauses || existingDoc.customClauses;
    const newSalary = salaryBreakdown !== undefined ? salaryBreakdown : existingDoc.salaryBreakdown;

    // 3. Generate a fresh magic link token (invalidates the previous revision's link)
    const newMagicLinkToken = crypto.randomBytes(32).toString("hex");

    // 4. Compute new cryptographic SHA-256 fingerprint for the revised document
    const newSha256 = computeDocumentSha256(
      buildDocumentCanonicalPayload({
        docNumber: existingDoc.docNumber,
        type: existingDoc.type,
        candidateName: existingDoc.candidateName,
        candidateEmail: existingDoc.candidateEmail,
        annualCtc: annualCtc !== undefined ? annualCtc : existingDoc.annualCtc,
        joiningDate: newJoiningDate,
        issueDate: existingDoc.issueDate,
        customClauses: newClauses,
        salaryBreakdown: newSalary,
      }) + `::REV_${nextVersionNumber + 1}`
    );

    // 5. Update Document record
    await documentsCol.updateOne(
      { _id: docOid },
      {
        $set: {
          role: role || existingDoc.role,
          department: department !== undefined ? department : existingDoc.department,
          workLocation: workLocation !== undefined ? workLocation : existingDoc.workLocation,
          annualCtc: annualCtc !== undefined ? String(annualCtc) : existingDoc.annualCtc,
          stipendMonthly: stipendMonthly !== undefined ? String(stipendMonthly) : existingDoc.stipendMonthly,
          joiningDate: newJoiningDate,
          customClauses: newClauses,
          salaryBreakdown: newSalary,
          additionalNotes: additionalNotes !== undefined ? additionalNotes : existingDoc.additionalNotes,
          magicLinkToken: newMagicLinkToken,
          sha256Hash: newSha256,
          status: "Issued", // Reset to Issued for new signing
          updatedAt: new Date(),
        },
      }
    );

    await auditLogsCol.insertOne({
      documentId: docOid,
      action: "REVISED",
      details: `Document revised (v${nextVersionNumber + 1}): ${summary}`,
      createdAt: new Date(),
    });

    const orgOid = toObjectId(existingDoc.organizationId);
    const org = orgOid ? await orgsCol.findOne({ _id: orgOid }) : null;

    // 6. Asynchronously dispatch updated invitation email with new link
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://kavachx.pantharinfohub.com";
    const signingUrl = `${origin}/sign/${newMagicLinkToken}`;
    const companyName = org?.name || "Panthar InfoHub Pvt. Ltd.";

    sendEmail({
      to: existingDoc.candidateEmail,
      subject: `Revised Agreement: ${companyName} has issued an amended ${existingDoc.type.replace(/_/g, " ")} (v${nextVersionNumber + 1})`,
      html: buildInvitationEmailHtml({
        candidateName: existingDoc.candidateName,
        documentType: `${existingDoc.type} (Revision ${nextVersionNumber + 1})`,
        docNumber: existingDoc.docNumber,
        role: role || existingDoc.role,
        companyName,
        signingUrl,
        expiryDate: existingDoc.expiryDate ? new Date(existingDoc.expiryDate).toLocaleDateString() : undefined,
      }),
    }).catch((err) => console.warn("Failed to dispatch revision email:", err));

    return NextResponse.json({
      success: true,
      message: `Document successfully amended to Revision ${nextVersionNumber + 1}`,
      document: {
        id: docOid.toString(),
        docNumber: existingDoc.docNumber,
        version: nextVersionNumber + 1,
        status: "Issued",
        sha256Hash: newSha256,
        newSigningUrl: signingUrl,
      },
    });
  } catch (error: any) {
    console.error("Revise API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create document revision", details: error.message },
      { status: 500 }
    );
  }
}
