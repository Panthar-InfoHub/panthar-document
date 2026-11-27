"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Building2,
  Calendar,
  User,
  CheckCircle2,
  FileText,
  Lock,
  Copy,
  ExternalLink,
  Upload,
  ArrowRight,
  Clock,
  Fingerprint,
} from "lucide-react";

interface VerificationResponse {
  success: boolean;
  verified: boolean;
  status: "AUTHENTIC" | "REVOKED" | "TAMPERED" | "NOT_FOUND";
  message?: string;
  document?: {
    docNumber: string;
    type: string;
    status: string;
    role: string;
    department?: string;
    workLocation?: string;
    candidateName: string;
    candidateEmailMasked: string;
    issueDate: string;
    joiningDate?: string;
    sha256Fingerprint: string;
    organization: {
      name: string;
      registrationNo: string;
      website: string;
      logoUrl?: string;
    };
    isSigned: boolean;
    signedAt?: string;
    signerName?: string;
    isCountersigned?: boolean;
    companySignerName?: string;
    companySignedAt?: string;
    revisionNumber?: number;
    revisions?: {
      versionNumber: number;
      changesSummary?: string;
      createdAt: string;
    }[];
    tamperCheckPassed: boolean;
  };
  certificate?: {
    certificateId: string;
    sha256Fingerprint: string;
    issuedAt: string;
    signedAt?: string;
    signerName?: string;
    signerIpAddress?: string;
    auditEvents: {
      action: string;
      timestamp: string;
      details?: string;
    }[];
  };
}

export default function DocumentVerificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const docId = resolvedParams.id;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<VerificationResponse | null>(null);
  const [copied, setCopied] = useState(false);

  // File integrity upload check
  const [checkingFile, setCheckingFile] = useState(false);
  const [fileCheckResult, setFileCheckResult] = useState<{
    tested: boolean;
    authentic: boolean;
    computedHash: string;
  } | null>(null);

  useEffect(() => {
    async function fetchVerification() {
      try {
        setLoading(true);
        // Extract query hash if present in URL
        const queryHash = new URLSearchParams(window.location.search).get("hash");
        const url = queryHash
          ? `/api/verify/${encodeURIComponent(docId)}?hash=${encodeURIComponent(queryHash)}`
          : `/api/verify/${encodeURIComponent(docId)}`;

        const res = await fetch(url);
        const json = await res.json();
        setData(json);
      } catch (err) {
        setData({
          success: false,
          verified: false,
          status: "NOT_FOUND",
          message: "Failed to connect to verification authority.",
        });
      } finally {
        setLoading(false);
      }
    }

    if (docId) {
      fetchVerification();
    }
  }, [docId]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Drag & Drop / File Upload to verify SHA-256 against official record
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCheckingFile(true);
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const clientHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

      const expected = data?.document?.sha256Fingerprint?.toLowerCase().trim();
      const isMatch = Boolean(expected && clientHash.toLowerCase().trim() === expected);

      setFileCheckResult({
        tested: true,
        authentic: isMatch,
        computedHash: clientHash,
      });
    } catch (err) {
      alert("Failed to compute file checksum.");
    } finally {
      setCheckingFile(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] text-white flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-3 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mb-4" />
        <h2 className="text-lg font-semibold tracking-wide">Validating Cryptographic Record...</h2>
        <p className="text-sm text-white/40 mt-1">Checking official register & SHA-256 tamper signatures</p>
      </div>
    );
  }

  const isAuthentic = data?.status === "AUTHENTIC" && data?.verified;
  const isRevoked = data?.status === "REVOKED";
  const isTampered = data?.status === "TAMPERED" || (!isAuthentic && !isRevoked);

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 antialiased selection:bg-cyan-500/20 flex flex-col justify-between">
      {/* Top Header */}
      <header className="border-b border-white/[0.08] bg-black/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20">
              KX
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white block">
                KavachX Official Verification Registry
              </span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest block font-mono">
                Panthar InfoHub Public Ledger
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Registry Online
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">
        {/* Verification Status Banner */}
        <div
          className={`rounded-2xl p-6 sm:p-8 border shadow-2xl mb-8 relative overflow-hidden ${
            isAuthentic
              ? "bg-gradient-to-b from-emerald-950/40 via-emerald-900/10 to-transparent border-emerald-500/30 shadow-emerald-950/40"
              : isRevoked
              ? "bg-gradient-to-b from-amber-950/40 via-amber-900/10 to-transparent border-amber-500/30 shadow-amber-950/40"
              : "bg-gradient-to-b from-rose-950/40 via-rose-900/10 to-transparent border-rose-500/30 shadow-rose-950/40"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div
                className={`p-3.5 rounded-2xl border ${
                  isAuthentic
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                    : isRevoked
                    ? "bg-amber-500/20 border-amber-500/40 text-amber-400"
                    : "bg-rose-500/20 border-rose-500/40 text-rose-400"
                }`}
              >
                {isAuthentic ? (
                  <ShieldCheck className="w-9 h-9" />
                ) : isRevoked ? (
                  <ShieldAlert className="w-9 h-9" />
                ) : (
                  <ShieldX className="w-9 h-9" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs uppercase tracking-wider font-bold px-2 py-0.5 rounded-md ${
                      isAuthentic
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : isRevoked
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {isAuthentic
                      ? "Official Authentic Document"
                      : isRevoked
                      ? "Officially Revoked"
                      : "Integrity Verification Failed"}
                  </span>
                  <span className="text-xs text-white/40 font-mono">
                    ID: {data?.document?.docNumber || docId}
                  </span>
                  {data?.document?.revisionNumber && data.document.revisionNumber > 1 && (
                    <span className="text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-md font-semibold">
                      v{data.document.revisionNumber}.0 (Amended)
                    </span>
                  )}
                  {data?.document?.isCountersigned && (
                    <span className="text-xs font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-md font-semibold">
                      Dual Countersigned
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {isAuthentic
                    ? "Certificate of Authenticity Verified"
                    : isRevoked
                    ? "Document Status: Revoked / Cancelled"
                    : "Document Integrity Check Failed"}
                </h1>
                <p className="text-sm text-white/60 mt-1 max-w-xl">
                  {isAuthentic
                    ? `This document was officially issued by ${
                        data?.document?.organization?.name || "Panthar InfoHub Pvt. Ltd."
                      }. The cryptographic SHA-256 seal matches our immutable ledger.`
                    : isRevoked
                    ? "This document was officially revoked or superseded by the issuing organization."
                    : "Warning: The cryptographic signature does not match or the document record does not exist."}
                </p>
              </div>
            </div>

            {isAuthentic && (
              <div className="flex flex-col items-end gap-1.5 border-t sm:border-t-0 sm:border-l border-white/[0.08] pt-4 sm:pt-0 sm:pl-6 w-full sm:w-auto">
                <span className="text-[11px] text-white/40 uppercase tracking-widest font-mono">
                  Signing Status
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {data?.document?.isSigned ? "Legally Executed & Signed" : "Officially Issued"}
                </span>
                {data?.document?.signedAt && (
                  <span className="text-[11px] text-white/50 font-mono">
                    Signed: {new Date(data.document.signedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Document Specification Grid */}
        {data?.document && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {/* Box 1: Document & Recipient Details */}
            <div className="rounded-xl p-5 bg-white/[0.02] border border-white/[0.08] hover:border-white/[0.12] transition-colors">
              <h3 className="text-xs uppercase tracking-widest text-cyan-400 font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Document & Recipient Information
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Document Number</span>
                  <span className="font-mono font-medium text-white">{data.document.docNumber}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Document Type</span>
                  <span className="font-medium text-white">{data.document.type.replace(/_/g, " ")}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Recipient / Candidate</span>
                  <span className="font-semibold text-white">{data.document.candidateName}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Masked Email</span>
                  <span className="font-mono text-white/70">{data.document.candidateEmailMasked}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Role / Position</span>
                  <span className="text-white">{data.document.role}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-white/50">Official Issue Date</span>
                  <span className="text-white font-mono">{data.document.issueDate}</span>
                </div>
              </div>
            </div>

            {/* Box 2: Issuing Authority & Audit Record */}
            <div className="rounded-xl p-5 bg-white/[0.02] border border-white/[0.08] hover:border-white/[0.12] transition-colors">
              <h3 className="text-xs uppercase tracking-widest text-cyan-400 font-semibold mb-4 flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Issuing Authority
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Organization Name</span>
                  <span className="font-semibold text-white">{data.document.organization.name}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Corporate Registration</span>
                  <span className="font-mono text-xs text-white/80">
                    {data.document.organization.registrationNo}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Official Website</span>
                  <a
                    href={data.document.organization.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    {data.document.organization.website.replace("https://", "")}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-white/50">Authorized Signatory</span>
                  <span className="text-white">Abhay Namdev (Founder & CEO)</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-white/50">Compliance Framework</span>
                  <span className="text-emerald-400 text-xs font-medium">IT Act 2000 (§65B) & ESIGN Compliant</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cryptographic SHA-256 Fingerprint */}
        {data?.document?.sha256Fingerprint && (
          <div className="rounded-xl p-5 bg-white/[0.02] border border-white/[0.08] mb-8">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400 font-semibold">
                <Fingerprint className="w-4 h-4" /> SHA-256 Cryptographic Fingerprint
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(data.document!.sha256Fingerprint)}
                className="text-xs text-white/50 hover:text-white flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/[0.05] hover:bg-white/[0.1] transition-all cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? "Copied!" : "Copy Hash"}
              </button>
            </div>

            <p className="font-mono text-[11px] sm:text-xs text-cyan-200/90 break-all bg-black/40 p-3 rounded-lg border border-cyan-500/20">
              {data.document.sha256Fingerprint}
            </p>
            <p className="text-[11px] text-white/40 mt-2">
              This 256-bit cryptographic hash uniquely identifies this document. Any modification to text, dates,
              or signatures produces an entirely different hash, guaranteeing tamper-proof integrity.
            </p>
          </div>
        )}

        {/* Drag & Drop File Integrity Verifier */}
        <div className="rounded-xl p-6 bg-gradient-to-r from-cyan-950/20 to-blue-950/20 border border-cyan-500/20 mb-8">
          <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-white">
            <Upload className="w-4 h-4 text-cyan-400" />
            Verify a Downloaded PDF File
          </div>
          <p className="text-xs text-white/50 mb-4">
            Upload the candidate's PDF file to calculate its SHA-256 checksum locally and verify it against our database.
          </p>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-500/30 hover:border-cyan-400/60 rounded-xl p-6 cursor-pointer bg-black/20 hover:bg-black/30 transition-all">
            <Upload className="w-8 h-8 text-cyan-400 mb-2 opacity-80" />
            <span className="text-xs font-medium text-white/80">Click or drag a PDF here to test authenticity</span>
            <span className="text-[10px] text-white/40 mt-1">Processed in-memory using WebCrypto (never re-uploaded)</span>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
              disabled={checkingFile}
            />
          </label>

          {checkingFile && (
            <p className="text-xs text-cyan-400 mt-3 text-center animate-pulse">
              Computing SHA-256 checksum of file...
            </p>
          )}

          {fileCheckResult?.tested && (
            <div
              className={`mt-4 p-4 rounded-xl border text-xs ${
                fileCheckResult.authentic
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                {fileCheckResult.authentic ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    FILE CHECKSUM VERIFIED: 100% AUTHENTIC
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    TAMPER WARNING: CHECKSUM DOES NOT MATCH
                  </>
                )}
              </div>
              <p className="text-[11px] font-mono break-all opacity-80 mt-1">
                Calculated Hash: {fileCheckResult.computedHash}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-black/60 py-6 text-center text-xs text-white/40">
        <div className="max-w-4xl mx-auto px-4">
          <p>
            © {new Date().getFullYear()} Panthar InfoHub Pvt. Ltd. • DocuCraft Pro / KavachX Legal Engine
          </p>
          <p className="text-[10px] text-white/30 mt-1">
            Compliant with Indian Information Technology Act, 2000 (§65B Electronic Records) & US ESIGN Act
          </p>
        </div>
      </footer>
    </div>
  );
}

