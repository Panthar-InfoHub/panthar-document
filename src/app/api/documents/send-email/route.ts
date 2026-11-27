import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getAuditLogsCol,
  toObjectId,
} from "@/lib/mongodb";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import {
  sendEmail,
  buildInvitationEmailHtml,
  getOrganizationEmailSender,
} from "@/lib/email";
import { generateServerPdfBase64 } from "@/lib/serverPdf";

/**
 * Validates candidate email address format using RFC-5322 regex.
 */
function isValidEmail(email: unknown): boolean {
  if (typeof email !== "string") return false;
  const clean = email.trim().toLowerCase();
  if (clean.endsWith(".local") || clean.length < 5) return false;
  const regex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return regex.test(clean);
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate Executive Session
    const sessionCookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!sessionCookie) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized: Executive authentication session is required to dispatch official legal documents.",
        },
        { status: 401 }
      );
    }

    const session = await verifyAuthToken(sessionCookie);
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: "Session Expired: Please log in again to send official communications.",
        },
        { status: 401 }
      );
    }

    // 2. Parse Request Body
    const body = await request.json().catch(() => ({}));
    const { documentId, docNumber, docData, pdfBase64, forceResend } = body;

    if (!documentId && !docNumber && !docData) {
      return NextResponse.json(
        {
          success: false,
          error: "Bad Request: A documentId, docNumber, or document payload is required to identify the document.",
        },
        { status: 400 }
      );
    }

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const auditLogsCol = await getAuditLogsCol();

    // 3. Retrieve the Document safely
    let doc: any = null;

    const oid = toObjectId(documentId);
    if (oid) {
      doc = await documentsCol.findOne({ _id: oid, deletedAt: null });
    }

    if (!doc && docNumber && typeof docNumber === "string" && docNumber.trim()) {
      doc = await documentsCol.findOne({ docNumber: docNumber.trim(), deletedAt: null });
    }

    if (!doc && documentId && typeof documentId === "string") {
      doc = await documentsCol.findOne({ docNumber: documentId.trim(), deletedAt: null });
    }

    // Fallback: If document was generated in memory and passed as docData, persist it now
    if (!doc && docData && docData.docNumber) {
      try {
        const orgSlug = docData.organizationId === "panthar-org" ? "panthar-infohub" : "kavachx";
        let defaultOrg = await orgsCol.findOne({ slug: orgSlug });
        if (!defaultOrg) {
          defaultOrg = await orgsCol.findOne({});
        }

        const newDocPayload = {
          docNumber: docData.docNumber,
          type: docData.type || "EMPLOYMENT_OFFER",
          customTitle: docData.customTitle,
          certificateDescription: docData.certificateDescription,
          status: "Issued",
          candidateName: docData.candidateName || "Candidate",
          candidateEmail: docData.candidateEmail || "",
          candidatePhone: docData.candidatePhone,
          candidateAddress: docData.candidateAddress,
          role: docData.role || "Specialist",
          department: docData.department,
          workLocation: docData.workLocation || "On-site",
          reportingTo: docData.reportingTo,
          annualCtc: docData.annualCtc ? String(docData.annualCtc) : null,
          stipendMonthly: docData.stipendMonthly ? String(docData.stipendMonthly) : null,
          customClauses: Array.isArray(docData.customClauses) ? docData.customClauses : [],
          additionalNotes: docData.additionalNotes || "",
          appointmentTerms: docData.appointmentTerms || null,
          includeSignatureAndStamp: Boolean(docData.includeSignatureAndStamp),
          magicLinkToken: docData.magicLinkToken || require("crypto").randomBytes(32).toString("hex"),
          organizationId: defaultOrg?._id || "default-org",
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        };

        const insertRes = await documentsCol.insertOne(newDocPayload);
        doc = { ...newDocPayload, _id: insertRes.insertedId };
      } catch (err: any) {
        console.warn("Could not auto-persist document in send-email fallback:", err.message);
      }
    }

    if (!doc) {
      return NextResponse.json(
        {
          success: false,
          error: `Document Not Found: No matching document located for reference "${documentId || docNumber}".`,
        },
        { status: 404 }
      );
    }

    // Populate organization
    if (doc.organizationId) {
      const orgOid = toObjectId(doc.organizationId);
      doc.organization = orgOid ? await orgsCol.findOne({ _id: orgOid }) : null;
    }

    // 4. Multi-Tenant Authorization Check
    const isDocPanthar =
      doc.docNumber.startsWith("PTHUB") ||
      doc.docNumber.startsWith("PIH") ||
      doc.organization?.slug === "panthar-infohub" ||
      doc.organization?.letterheadStyle === "panther";

    const isDocKavach =
      doc.docNumber.startsWith("KX") ||
      doc.organization?.slug === "kavachx" ||
      doc.organization?.letterheadStyle === "kavach";

    const userCompany = (session.company || "").toLowerCase();
    const isUserPanthar = userCompany.includes("panthar") || userCompany.includes("infohub");
    const isUserKavach = userCompany.includes("kavach");

    if (
      (isDocPanthar && isUserKavach && !isUserPanthar) ||
      (isDocKavach && isUserPanthar && !isUserKavach && session.role !== "SUPER_ADMIN")
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: You are not authorized to send documents belonging to another organization.",
        },
        { status: 403 }
      );
    }

    // 5. Candidate Email Verification (CRITICAL: Must be the recipient entered in the form)
    const candidateEmail = (doc.candidateEmail || "").trim();

    if (!candidateEmail) {
      return NextResponse.json(
        {
          success: false,
          error: "Unprocessable: This document has no candidate email address assigned. Please edit the document and enter the candidate's email address.",
        },
        { status: 422 }
      );
    }

    if (!isValidEmail(candidateEmail)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid Candidate Email: "${candidateEmail}" is not a valid email address. Cannot dispatch official communication.`,
        },
        { status: 400 }
      );
    }

    // 6. Duplicate Send Prevention (Idempotency check)
    if (!forceResend) {
      const recentEmailLog = await auditLogsCol.findOne(
        {
          $or: [{ documentId: doc._id }, { documentId: doc._id.toString() }],
          action: "EMAIL_SENT",
        },
        { sort: { createdAt: -1 } }
      );

      if (recentEmailLog) {
        const msSinceLastSend = Date.now() - new Date(recentEmailLog.createdAt).getTime();
        // 45-second cooldown against rapid double-clicks
        if (msSinceLastSend < 45 * 1000) {
          return NextResponse.json(
            {
              success: false,
              error: `Conflict: This document was already emailed to ${candidateEmail} seconds ago. Please wait before resending.`,
            },
            { status: 409 }
          );
        }
      }
    }

    // 7. Resolve Organization Sender & Template
    const orgSender = getOrganizationEmailSender(isDocPanthar ? "panther" : "kavach");
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";
    const magicToken = doc.magicLinkToken || "direct-access";
    const signingUrl = `${origin}/sign/${magicToken}`;
    const companyName = doc.organization?.name || orgSender.companyName;

    // 8. Prepare PDF Attachment (Client Canvas or Server Generated Fallback)
    const attachments: Array<{ filename: string; content: string }> = [];
    const cleanCandidateName = (doc.candidateName || "Candidate").replace(/[^a-zA-Z0-9_-]/g, "_");
    const attachmentFilename = `${cleanCandidateName}_${doc.docNumber}.pdf`;

    if (pdfBase64 && typeof pdfBase64 === "string" && pdfBase64.length > 100) {
      attachments.push({
        filename: attachmentFilename,
        content: pdfBase64,
      });
    } else {
      try {
        const generatedPdf = generateServerPdfBase64(doc);
        if (generatedPdf) {
          attachments.push({
            filename: attachmentFilename,
            content: generatedPdf,
          });
        }
      } catch (pdfErr) {
        console.warn("Could not generate server PDF fallback:", pdfErr);
      }
    }

    const emailSubject = `Official Document: ${companyName} has issued your ${doc.type.replace(/_/g, " ")} (${doc.docNumber})`;

    // 9. Dispatch Email via Resend
    const result = await sendEmail({
      to: candidateEmail,
      from: orgSender.from,
      replyTo: orgSender.replyTo,
      subject: emailSubject,
      html: buildInvitationEmailHtml({
        candidateName: doc.candidateName,
        documentType: doc.type,
        docNumber: doc.docNumber,
        role: doc.role || "Candidate",
        companyName,
        signingUrl,
        expiryDate: doc.expiryDate ? new Date(doc.expiryDate).toLocaleDateString() : undefined,
        hasPdfAttachment: attachments.length > 0,
        pdfFilename: attachments[0]?.filename,
      }),
      attachments: attachments.length > 0 ? attachments : undefined,
    });

    if (!result.success) {
      const upstreamStatus = result.statusCode || 502;
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Upstream Email Delivery Failed: Resend rejected the dispatch request.",
          provider: result.provider,
        },
        { status: upstreamStatus }
      );
    }

    // 10. Record Immutable Audit Log & Update Status
    try {
      await auditLogsCol.insertOne({
        documentId: doc._id,
        action: "EMAIL_SENT",
        details: `Document successfully emailed to candidate ${candidateEmail} by ${session.email} (Resend ID: ${result.messageId}, PDF attached: ${attachments.length > 0})`,
        createdAt: new Date(),
      });

      if (doc.status === "Draft") {
        await documentsCol.updateOne(
          { _id: doc._id },
          { $set: { status: "Issued", updatedAt: new Date() } }
        );
      }
    } catch (auditErr) {
      console.warn("Could not write EMAIL_SENT audit log:", auditErr);
    }

    return NextResponse.json(
      {
        success: true,
        message: `Official document successfully emailed to candidate at ${candidateEmail}`,
        recipient: candidateEmail,
        messageId: result.messageId,
        provider: result.provider,
        docNumber: doc.docNumber,
        hasAttachment: attachments.length > 0,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Internal error in /api/documents/send-email:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error: Unexpected failure during email processing.",
      },
      { status: 500 }
    );
  }
}
