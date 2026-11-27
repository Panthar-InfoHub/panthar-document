import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getAuditLogsCol,
  toObjectId,
  serializeDoc,
} from "@/lib/mongodb";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { computeDocumentSha256, buildDocumentCanonicalPayload } from "@/lib/documentVerification";
import { sendEmail, buildInvitationEmailHtml } from "@/lib/email";
import { DOCUMENT_TEMPLATES } from "@/lib/templates";
import { DocumentType } from "@/types/document";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    let organizationId: string | undefined;

    if (sessionCookie) {
      const payload = await verifyAuthToken(sessionCookie);
      organizationId = payload?.organizationId;
    }

    const orgsCol = await getOrganizationsCol();
    const documentsCol = await getDocumentsCol();
    const auditLogsCol = await getAuditLogsCol();

    let defaultOrg: any = null;
    if (organizationId) {
      const orgOid = toObjectId(organizationId);
      defaultOrg = orgOid ? await orgsCol.findOne({ _id: orgOid }) : null;
    }
    if (!defaultOrg) {
      defaultOrg = await orgsCol.findOne({});
    }

    const resolvedOrgId = defaultOrg?._id || organizationId || "default-org";
    const companyName = defaultOrg?.name || "Panthar InfoHub Pvt. Ltd.";

    const body = await request.json();
    const { type = "OFFER_LETTER", rows = [] } = body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please provide an array of candidate rows." },
        { status: 400 }
      );
    }

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://kavachx.pantharinfohub.com";

    const template = DOCUMENT_TEMPLATES[type as DocumentType] || DOCUMENT_TEMPLATES["OFFER_LETTER"];
    const createdDocs: any[] = [];
    const errors: any[] = [];

    const currentYear = new Date().getFullYear();
    const countPrefix = type.substring(0, 3).toUpperCase();

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.candidateName || !r.candidateEmail) {
        errors.push({ row: i + 1, error: "Missing candidate name or email" });
        continue;
      }

      try {
        const randomPad = Math.floor(1000 + Math.random() * 9000);
        const docNumber = `KX-${countPrefix}-${currentYear}-${randomPad}-${i + 1}`;
        const magicLinkToken = crypto.randomBytes(32).toString("hex");

        const issueDate = new Date();
        const joiningDate = r.joiningDate ? new Date(r.joiningDate) : null;
        const normalizedClauses = template.defaultClauses || [];

        const sha256Hash = computeDocumentSha256(
          buildDocumentCanonicalPayload({
            docNumber,
            type,
            candidateName: r.candidateName,
            candidateEmail: r.candidateEmail,
            annualCtc: r.annualCtc,
            joiningDate,
            issueDate,
            customClauses: normalizedClauses,
          })
        );

        const newDocData = {
          docNumber,
          type,
          status: "Issued",
          issueDate,
          joiningDate,
          candidateName: r.candidateName.trim(),
          candidateEmail: r.candidateEmail.toLowerCase().trim(),
          candidateAddress: r.candidateAddress || "India",
          candidatePhone: r.candidatePhone || "",
          role: r.role || "Software Engineer",
          department: r.department || "Engineering",
          workLocation: r.workLocation || "Hybrid / Headquarters",
          reportingTo: r.reportingTo || "Operations Lead",
          annualCtc: r.annualCtc ? String(r.annualCtc) : null,
          customClauses: normalizedClauses,
          additionalNotes: template.sampleNotes || "",
          organizationId: resolvedOrgId,
          magicLinkToken,
          sha256Hash,
          expiryDate: null as Date | null,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        };

        const res = await documentsCol.insertOne(newDocData);
        const docId = res.insertedId;

        await auditLogsCol.insertOne({
          documentId: docId,
          action: "ISSUED",
          details: `Document created via Batch Bulk Generation for ${r.candidateName}`,
          createdAt: new Date(),
        });

        const createdDoc = { ...newDocData, _id: docId, id: docId.toString() };
        createdDocs.push(createdDoc);

        // Dispatch invitation email in background
        const signingUrl = `${origin}/sign/${magicLinkToken}`;
        sendEmail({
          to: createdDoc.candidateEmail,
          subject: `Action Required: ${companyName} has issued your ${type.replace(/_/g, " ")}`,
          html: buildInvitationEmailHtml({
            candidateName: createdDoc.candidateName,
            documentType: createdDoc.type,
            docNumber: createdDoc.docNumber,
            role: createdDoc.role,
            companyName,
            signingUrl,
            expiryDate: createdDoc.expiryDate ? new Date(createdDoc.expiryDate).toLocaleDateString() : undefined,
          }),
        }).catch((err) => console.warn(`Batch email failed for ${createdDoc.candidateEmail}:`, err));
      } catch (rowErr: any) {
        errors.push({ row: i + 1, candidate: r.candidateName, error: rowErr.message });
      }
    }

    return NextResponse.json({
      success: true,
      createdCount: createdDocs.length,
      failedCount: errors.length,
      errors: errors.length > 0 ? errors : undefined,
      documents: createdDocs.map((d: any) => ({
        ...serializeDoc(d),
        customClauses: d.customClauses,
      })),
    });
  } catch (error: any) {
    console.error("Bulk document creation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process bulk documents", details: error.message },
      { status: 500 }
    );
  }
}
