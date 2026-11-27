import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsCol,
  getOrganizationsCol,
  getAuditLogsCol,
  getSignaturesCol,
  toObjectId,
  serializeDoc,
} from "@/lib/mongodb";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { computeDocumentSha256, buildDocumentCanonicalPayload } from "@/lib/documentVerification";
import { sendEmail, buildInvitationEmailHtml, getOrganizationEmailSender } from "@/lib/email";
import { dispatchWebhookEvent } from "@/lib/webhookDispatcher";
import crypto from "crypto";

// Helper to ensure default organization exists
async function getOrCreateDefaultOrgId(): Promise<string> {
  try {
    const orgsCol = await getOrganizationsCol();
    const org = await orgsCol.findOne({});
    if (org) return org._id.toString();

    const result = await orgsCol.insertOne({
      slug: "panthar-infohub",
      name: "Panthar InfoHub Pvt. Ltd.",
      tagline: "Securing Digital Frontiers",
      signeeName: "Abhay Namdev",
      signeeTitle: "Founder & CEO",
      letterheadStyle: "panther",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return result.insertedId.toString();
  } catch (err) {
    console.warn("Could not fetch or create default organization:", err);
    return "default-org";
  }
}

// GET /api/documents - Fetch documents with pagination, filters, and soft-delete exclusion
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10)));
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const auditLogsCol = await getAuditLogsCol();
    const signaturesCol = await getSignaturesCol();

    const mongoQuery: any = {
      $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }],
    };

    if (status && status !== "ALL") {
      mongoQuery.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      mongoQuery.$and = [
        {
          $or: [
            { candidateName: { $regex: regex } },
            { candidateEmail: { $regex: regex } },
            { docNumber: { $regex: regex } },
            { role: { $regex: regex } },
            { customTitle: { $regex: regex } },
          ],
        },
      ];
    }

    // Fetch documents and total count
    const [rawDocuments, totalCount] = await Promise.all([
      documentsCol
        .find(mongoQuery)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      documentsCol.countDocuments(mongoQuery).catch(() => 0),
    ]);

    // Populate relations (organization, auditLogs, signatures)
    const documents = await Promise.all(
      rawDocuments.map(async (doc: any) => {
        const docOid = doc._id;
        const orgOid = toObjectId(doc.organizationId);

        const [auditLogs, signatures, organization] = await Promise.all([
          auditLogsCol
            .find({ $or: [{ documentId: docOid }, { documentId: doc._id.toString() }] })
            .sort({ createdAt: -1 })
            .limit(5)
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
            .find({ $or: [{ documentId: docOid }, { documentId: doc._id.toString() }] })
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

        const serialized = serializeDoc(doc);
        return {
          ...serialized,
          auditLogs,
          signatures,
          organization: serializedOrg,
          company: serializedOrg,
          issueDate: doc.issueDate instanceof Date ? doc.issueDate.toISOString().split("T")[0] : String(doc.issueDate || ""),
          joiningDate: doc.joiningDate instanceof Date ? doc.joiningDate.toISOString().split("T")[0] : doc.joiningDate,
          expiryDate: doc.expiryDate instanceof Date ? doc.expiryDate.toISOString().split("T")[0] : doc.expiryDate,
          annualCtc: doc.annualCtc ? Number(doc.annualCtc) : undefined,
          stipendMonthly: doc.stipendMonthly ? Number(doc.stipendMonthly) : undefined,
          customClauses: Array.isArray(doc.customClauses)
            ? doc.customClauses
            : typeof doc.customClauses === "string"
            ? JSON.parse(doc.customClauses)
            : [],
          salaryBreakdown:
            typeof doc.salaryBreakdown === "string" && doc.salaryBreakdown
              ? JSON.parse(doc.salaryBreakdown)
              : doc.salaryBreakdown || undefined,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: documents,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch documents", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/documents - Create and persist a new legal document
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      docNumber,
      type,
      customTitle,
      certificateDescription,
      issueDate,
      candidateName,
      candidateEmail,
      candidatePhone,
      candidateAddress,
      role,
      department,
      workLocation,
      reportingTo,
      employmentType,
      joiningDate,
      expiryDate,
      probationPeriod,
      noticePeriod,
      compensationType,
      compensationCustomText,
      annualCtc,
      stipendMonthly,
      taRatePerDay,
      salaryBreakdown,
      customClauses,
      additionalNotes,
      appointmentTerms,
      employmentContentMode,
      customBodyContent,
      customFontSize,
      includeSignatureAndStamp,
      organizationId,
    } = body;

    const isCertificateDoc = type === "INTERNSHIP_CERTIFICATE" || type === "EXPERIENCE_LETTER";
    const isBlankDoc = employmentContentMode === "blank" || type === "CUSTOM";

    const resolvedCandidateName =
      candidateName?.trim() ||
      (isBlankDoc ? (customTitle?.trim() || "Custom Document") : "");
    const resolvedCandidateEmail =
      candidateEmail?.trim() ||
      (isCertificateDoc
        ? "recipient@certificate.local"
        : isBlankDoc
        ? "recipient@document.local"
        : "");

    if (!docNumber || !resolvedCandidateName || !resolvedCandidateEmail) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (docNumber, candidateName)" },
        { status: 400 }
      );
    }

    // Determine Organization ID from body, session, or default
    let resolvedOrgId = organizationId;
    if (!resolvedOrgId) {
      const sessionCookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
      if (sessionCookie) {
        const payload = await verifyAuthToken(sessionCookie);
        if (payload?.organizationId) resolvedOrgId = payload.organizationId;
      }
    }
    if (!resolvedOrgId) {
      resolvedOrgId = await getOrCreateDefaultOrgId();
    }

    // Generate secure magic link token
    const magicLinkToken = crypto.randomBytes(32).toString("hex");

    // Format Date values
    const parsedIssueDate = issueDate ? new Date(issueDate) : new Date();
    const parsedJoiningDate = joiningDate ? new Date(joiningDate) : null;
    const parsedExpiryDate = expiryDate ? new Date(expiryDate) : null;

    // Normalize clauses and salary to native JSON objects
    const normalizedClauses = Array.isArray(customClauses)
      ? customClauses
      : typeof customClauses === "string"
      ? JSON.parse(customClauses)
      : [];

    const normalizedSalary =
      typeof salaryBreakdown === "string" && salaryBreakdown
        ? JSON.parse(salaryBreakdown)
        : salaryBreakdown || null;

    const normalizedTerms =
      typeof appointmentTerms === "string" && appointmentTerms
        ? JSON.parse(appointmentTerms)
        : appointmentTerms || null;

    // Cryptographic SHA-256 Fingerprint calculation
    const sha256Hash = computeDocumentSha256(
      buildDocumentCanonicalPayload({
        docNumber,
        type: type || "OFFER_LETTER",
        candidateName: resolvedCandidateName,
        candidateEmail: resolvedCandidateEmail,
        annualCtc,
        joiningDate: parsedJoiningDate,
        issueDate: parsedIssueDate,
        customClauses: normalizedClauses,
        salaryBreakdown: normalizedSalary,
      })
    );

    const documentsCol = await getDocumentsCol();
    const orgsCol = await getOrganizationsCol();
    const auditLogsCol = await getAuditLogsCol();

    const orgOid = toObjectId(resolvedOrgId);
    const orgDoc = orgOid ? await orgsCol.findOne({ _id: orgOid }) : await orgsCol.findOne({});

    const newDoc = {
      docNumber,
      type: type || "OFFER_LETTER",
      customTitle: customTitle ? String(customTitle).trim() : null,
      certificateDescription: certificateDescription ? String(certificateDescription).trim() : null,
      status: "Draft",
      sha256Hash,
      issueDate: isNaN(parsedIssueDate.getTime()) ? new Date() : parsedIssueDate,
      joiningDate: parsedJoiningDate && !isNaN(parsedJoiningDate.getTime()) ? parsedJoiningDate : null,
      expiryDate: parsedExpiryDate && !isNaN(parsedExpiryDate.getTime()) ? parsedExpiryDate : null,
      candidateName: resolvedCandidateName,
      candidateEmail: resolvedCandidateEmail,
      candidatePhone: candidatePhone || null,
      candidateAddress: candidateAddress || null,
      role: role || "Software Engineer",
      department: department || null,
      workLocation: workLocation || null,
      reportingTo: reportingTo || null,
      employmentType: employmentType || null,
      probationPeriod: probationPeriod || null,
      noticePeriod: noticePeriod || null,
      compensationType: compensationType || null,
      compensationCustomText: compensationCustomText || null,
      annualCtc: annualCtc !== null && annualCtc !== undefined ? String(annualCtc) : null,
      stipendMonthly: stipendMonthly !== null && stipendMonthly !== undefined ? String(stipendMonthly) : null,
      taRatePerDay: taRatePerDay !== undefined ? String(taRatePerDay) : null,
      salaryBreakdown: normalizedSalary,
      customClauses: normalizedClauses,
      additionalNotes: additionalNotes || "",
      appointmentTerms: normalizedTerms,
      employmentContentMode: employmentContentMode || null,
      customBodyContent: customBodyContent || null,
      customFontSize: customFontSize ? String(customFontSize) : null,
      includeSignatureAndStamp: Boolean(includeSignatureAndStamp),
      magicLinkToken,
      organizationId: orgOid || resolvedOrgId,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };

    const insertResult = await documentsCol.insertOne(newDoc);
    const docId = insertResult.insertedId;

    // Append Audit Log
    await auditLogsCol.insertOne({
      documentId: docId,
      action: "CREATED",
      details: `Document created for ${resolvedCandidateName} (${resolvedCandidateEmail})`,
      createdAt: new Date(),
    });

    const createdDocument = {
      ...newDoc,
      _id: docId,
      id: docId.toString(),
      organization: orgDoc
        ? {
            id: orgDoc._id.toString(),
            name: orgDoc.name,
            logoUrl: orgDoc.logoUrl,
            stampUrl: orgDoc.stampUrl,
            signeeName: orgDoc.signeeName,
            signeeTitle: orgDoc.signeeTitle,
            letterheadStyle: orgDoc.letterheadStyle,
            slug: orgDoc.slug,
          }
        : undefined,
    };

    // Dispatch invitation email to candidate if a valid email is present
    const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const signingUrl = `${origin}/sign/${createdDocument.magicLinkToken}`;
    const companyName = createdDocument.organization?.name || "Panthar InfoHub Pvt. Ltd.";

    let emailResult = null;
    const recipientEmail = createdDocument.candidateEmail?.trim();
    const shouldSendEmail = Boolean(
      recipientEmail &&
      recipientEmail.includes("@") &&
      !recipientEmail.endsWith(".local")
    );

    if (shouldSendEmail) {
      const isDocPanthar =
        createdDocument.docNumber.startsWith("PTHUB") ||
        createdDocument.docNumber.startsWith("PIH") ||
        createdDocument.organization?.slug === "panthar-infohub" ||
        createdDocument.organization?.letterheadStyle === "panther";
      const orgSender = getOrganizationEmailSender(isDocPanthar ? "panther" : "kavach");

      try {
        emailResult = await sendEmail({
          to: recipientEmail,
          from: orgSender.from,
          replyTo: orgSender.replyTo,
          subject: `Official Document: ${companyName} has issued your ${createdDocument.type.replace(/_/g, " ")} (${createdDocument.docNumber})`,
          html: buildInvitationEmailHtml({
            candidateName: createdDocument.candidateName,
            documentType: createdDocument.type,
            docNumber: createdDocument.docNumber,
            role: createdDocument.role,
            companyName,
            signingUrl,
            expiryDate: createdDocument.expiryDate ? new Date(createdDocument.expiryDate).toLocaleDateString() : undefined,
          }),
        });
      } catch (err: any) {
        console.warn("Failed to dispatch invitation email:", err);
        emailResult = { success: false, error: err.message, provider: "console" as const };
      }
    }

    // Dispatch Outbound Webhooks & Slack notification
    dispatchWebhookEvent("document.issued", createdDocument).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Document created successfully",
      emailDispatched: emailResult?.success ?? false,
      emailRecipient: shouldSendEmail ? recipientEmail : null,
      emailError: emailResult?.error ?? null,
      data: {
        ...serializeDoc(createdDocument),
        issueDate: createdDocument.issueDate ? new Date(createdDocument.issueDate).toISOString().split("T")[0] : "",
        joiningDate: createdDocument.joiningDate ? new Date(createdDocument.joiningDate).toISOString().split("T")[0] : undefined,
        expiryDate: createdDocument.expiryDate ? new Date(createdDocument.expiryDate).toISOString().split("T")[0] : undefined,
        annualCtc: createdDocument.annualCtc ? Number(createdDocument.annualCtc) : undefined,
        stipendMonthly: createdDocument.stipendMonthly ? Number(createdDocument.stipendMonthly) : undefined,
        customClauses: normalizedClauses,
        salaryBreakdown: normalizedSalary || undefined,
        company: createdDocument.organization,
      },
    });
  } catch (error: any) {
    console.error("Error creating document:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create document", details: error.message },
      { status: 500 }
    );
  }
}
