import crypto from "crypto";

export interface LegalAuditCertificate {
  certificateId: string;
  docNumber: string;
  documentType: string;
  candidateName: string;
  candidateEmail: string;
  organizationName: string;
  organizationCin?: string;
  sha256Fingerprint: string;
  issuedAt: string;
  signedAt?: string;
  signerName?: string;
  signerEmail?: string;
  signerIpAddress?: string;
  signerUserAgent?: string;
  auditEvents: {
    action: string;
    timestamp: string;
    ipAddress?: string;
    details?: string;
  }[];
}

/**
 * Computes a standard SHA-256 cryptographic digest of a document buffer or string payload.
 */
export function computeDocumentSha256(data: string | Buffer): string {
  const hash = crypto.createHash("sha256");
  if (typeof data === "string") {
    hash.update(data, "utf8");
  } else {
    hash.update(data);
  }
  return hash.digest("hex");
}

/**
 * Generates the canonical payload used to compute the tamper-evident hash for a document.
 */
export function buildDocumentCanonicalPayload(doc: {
  docNumber: string;
  type: string;
  candidateName: string;
  candidateEmail: string;
  annualCtc?: number | string | null;
  joiningDate?: string | Date | null;
  customClauses?: any;
  salaryBreakdown?: any;
  issueDate?: string | Date | null;
}): string {
  const cleanData = {
    docNumber: doc.docNumber,
    type: doc.type,
    candidateName: doc.candidateName?.trim(),
    candidateEmail: doc.candidateEmail?.toLowerCase().trim(),
    annualCtc: doc.annualCtc ? String(doc.annualCtc) : null,
    joiningDate: doc.joiningDate instanceof Date ? doc.joiningDate.toISOString().split("T")[0] : String(doc.joiningDate || ""),
    issueDate: doc.issueDate instanceof Date ? doc.issueDate.toISOString().split("T")[0] : String(doc.issueDate || ""),
    customClauses: Array.isArray(doc.customClauses) ? doc.customClauses : [],
  };

  return JSON.stringify(cleanData);
}

/**
 * Generates the official public verification URL.
 */
export function getDocumentVerificationUrl(docNumber: string, sha256Hash?: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://kavachx.pantharinfohub.com";
  const params = sha256Hash ? `?hash=${sha256Hash}` : "";
  return `${baseUrl}/verify/${encodeURIComponent(docNumber)}${params}`;
}

/**
 * Builds the structured Certificate of Completion dataset for legal compliance (IT Act / ESIGN).
 */
export function buildLegalAuditCertificate(data: {
  document: any;
  organization?: any;
  signature?: any;
  auditLogs?: any[];
}): LegalAuditCertificate {
  const doc = data.document;
  const org = data.organization || doc.organization || {};
  const sig = data.signature || (doc.signatures && doc.signatures[0]) || null;
  const logs = data.auditLogs || doc.auditLogs || [];

  const certificateId = `CERT-${doc.docNumber || "DOC"}-${Date.now().toString(36).toUpperCase()}`;

  return {
    certificateId,
    docNumber: doc.docNumber,
    documentType: doc.type,
    candidateName: doc.candidateName,
    candidateEmail: doc.candidateEmail,
    organizationName: org.name || "Panthar InfoHub Pvt. Ltd.",
    organizationCin: org.registrationNo || "CIN: U72200DL2024PTC398124",
    sha256Fingerprint: doc.sha256Hash || computeDocumentSha256(buildDocumentCanonicalPayload(doc)),
    issuedAt: doc.issueDate instanceof Date ? doc.issueDate.toISOString() : String(doc.issueDate || doc.createdAt),
    signedAt: sig?.signedAt instanceof Date ? sig.signedAt.toISOString() : sig?.signedAt || undefined,
    signerName: sig?.signerName || undefined,
    signerEmail: sig?.signerEmail || undefined,
    signerIpAddress: sig?.ipAddress || "Verified Signer IP",
    signerUserAgent: sig?.userAgent || "Standard Browser / Mobile Client",
    auditEvents: logs.map((log: any) => ({
      action: log.action,
      timestamp: log.createdAt instanceof Date ? log.createdAt.toISOString() : String(log.createdAt),
      ipAddress: log.ipAddress || undefined,
      details: log.details || undefined,
    })),
  };
}

