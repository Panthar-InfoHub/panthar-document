import { NextRequest, NextResponse } from "next/server";
import { getDocumentsCol, getOrganizationsCol, getSignaturesCol, toObjectId } from "@/lib/mongodb";
import { buildPrintableHtml } from "@/lib/serverPdf";
import { getDocumentVerificationUrl, computeDocumentSha256, buildDocumentCanonicalPayload } from "@/lib/documentVerification";

// GET /api/documents/[id]/pdf - Stream printable document HTML / PDF preview with cryptographic checksum
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const signaturesCol = await getSignaturesCol();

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
    const [organization, signatures] = await Promise.all([
      orgOid ? orgsCol.findOne({ _id: orgOid }) : null,
      signaturesCol.find({ $or: [{ documentId: doc._id }, { documentId: doc._id.toString() }] }).toArray(),
    ]);

    doc.organization = organization;
    doc.signatures = signatures;

    const sha256 = doc.sha256Hash || computeDocumentSha256(buildDocumentCanonicalPayload(doc));
    const verificationUrl = getDocumentVerificationUrl(doc.docNumber, sha256);

    const clauses = Array.isArray(doc.customClauses)
      ? doc.customClauses
      : typeof doc.customClauses === "string"
      ? JSON.parse(doc.customClauses)
      : [];

    const clausesHtml = clauses
      .map(
        (c: string, idx: number) =>
          `<p style="margin-bottom: 12px;"><strong>${idx + 1}.</strong> ${c}</p>`
      )
      .join("");

    const bodyHtml = `
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 16px; text-transform: uppercase;">
          ${doc.type.replace(/_/g, " ")}
        </h2>
        <p><strong>To:</strong> ${doc.candidateName}</p>
        <p><strong>Email:</strong> ${doc.candidateEmail}</p>
        ${doc.candidateAddress ? `<p><strong>Address:</strong> ${doc.candidateAddress}</p>` : ""}
        <p><strong>Position:</strong> ${doc.role} ${doc.department ? `(${doc.department})` : ""}</p>
        ${doc.annualCtc ? `<p><strong>Annual CTC:</strong> ₹${Number(doc.annualCtc).toLocaleString("en-IN")}</p>` : ""}
        ${doc.joiningDate ? `<p><strong>Date of Joining:</strong> ${new Date(doc.joiningDate).toLocaleDateString()}</p>` : ""}
      </div>
      <div>
        <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">TERMS AND CONDITIONS</h3>
        ${clausesHtml}
      </div>
    `;

    const html = buildPrintableHtml({
      docNumber: doc.docNumber,
      type: doc.type,
      candidateName: doc.candidateName,
      candidateEmail: doc.candidateEmail,
      companyName: doc.organization?.name || "Panthar InfoHub Pvt. Ltd.",
      companyCin: doc.organization?.registrationNo || "CIN: U72200DL2024PTC398124",
      issueDate: doc.issueDate ? new Date(doc.issueDate).toLocaleDateString() : new Date().toLocaleDateString(),
      htmlContent: bodyHtml,
      sha256Hash: sha256,
      verificationUrl,
    });

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to generate PDF view", details: error.message },
      { status: 500 }
    );
  }
}
