"use client";

import React, { useEffect, useState, use } from "react";
import confetti from "canvas-confetti";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DEFAULT_COMPANY_CONFIG, DOCUMENT_TEMPLATES } from "@/lib/templates";
import { DocumentPreview } from "@/components/DocumentPreview";
import { SignaturePad } from "@/components/SignaturePad";
import { exportToPdf } from "@/lib/pdfExporter";
import {
  ShieldCheck,
  CheckCircle2,
  Download,
  Building2,
  FileCheck2,
  Clock,
  AlertTriangle,
  Lock,
} from "lucide-react";

import { Suspense } from "react";

function SignContent({ params }: { params: Promise<{ token: string }> }) {
  const resolvedParams = use(params);
  const token = resolvedParams.token;
  const [documentData, setDocumentData] = useState<DocumentData | null>(null);
  const [companyConfig, setCompanyConfig] = useState<CompanyConfig>(DEFAULT_COMPANY_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Signing form state
  const [signatureData, setSignatureData] = useState<string>("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSignedSuccess, setIsSignedSuccess] = useState(false);

  // Identity OTP Verification states
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCodeInput, setOtpCodeInput] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");

  const handleSendOtp = async () => {
    try {
      setOtpLoading(true);
      const res = await fetch(`/api/sign/${token}/send-otp`, { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setOtpSent(true);
        setMaskedEmail(json.maskedEmail);
      } else {
        alert(json.error || "Failed to send verification code.");
      }
    } catch {
      alert("Network error sending verification code.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCodeInput || otpCodeInput.trim().length !== 6) {
      alert("Please enter the 6-digit code.");
      return;
    }
    try {
      setOtpLoading(true);
      const res = await fetch(`/api/sign/${token}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: otpCodeInput.trim() }),
      });
      const json = await res.json();
      if (json.success && json.verified) {
        setIsOtpVerified(true);
      } else {
        alert(json.error || "Incorrect verification code.");
      }
    } catch {
      alert("Network error verifying code.");
    } finally {
      setOtpLoading(false);
    }
  };

  // Load document by magic token
  useEffect(() => {
    const fetchDoc = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/sign/${token}`);
        const json = await res.json();

        if (!json.success || !json.data) {
          setError(json.error || "Document not found or link has expired.");
          setLoading(false);
          return;
        }

        setDocumentData(json.data);
        if (json.data.company) {
          setCompanyConfig(json.data.company);
        }
        if (json.data.status === "Signed") {
          setIsSignedSuccess(true);
        }
      } catch (err: any) {
        setError("Failed to load document. Please check your internet connection.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDoc();
    }
  }, [token]);

  // Handle Signature Submission
  const handleSignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOtpVerified) {
      alert("Please verify your identity with the 6-digit email code before signing.");
      return;
    }
    if (!signatureData) {
      alert("Please provide your signature before submitting.");
      return;
    }
    if (!consentChecked) {
      alert("You must agree to the document terms and conditions.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/sign/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signatureData,
          consentChecked,
        }),
      });

      const json = await res.json();
      if (!json.success) {
        alert(json.error || "Failed to submit signature. Please try again.");
        setIsSubmitting(false);
        return;
      }

      setIsSignedSuccess(true);
      if (documentData) {
        setDocumentData({
          ...documentData,
          status: "Signed",
        });
      }

      // Celebrate with confetti
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      alert("An unexpected error occurred while saving signature.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Download PDF
  const handleDownload = () => {
    if (!documentData) return;
    const filename = `${documentData.docNumber}_${documentData.candidateName.replace(/\s+/g, "_")}.pdf`;
    exportToPdf("document-paper-preview", filename);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-black">
        <div className="w-10 h-10 border-4 border-black/20 border-t-black rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold">Retrieving secure document...</p>
      </div>
    );
  }

  if (error || !documentData) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-black kavachx-grid">
        <div className="max-w-md w-full bg-white border border-black/10 rounded-3xl p-8 text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold font-syne">Invalid or Expired Link</h1>
          <p className="text-sm text-black/60">{error || "This document link is no longer active."}</p>
          <p className="text-xs text-black/50">
            If you believe this is a mistake, please reach out to your HR representative at{" "}
            <span className="text-black font-semibold">{companyConfig.email || "hr@kavachx.com"}</span>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-sans kavachx-grid">
      {/* Top Banner */}
      <header className="h-16 bg-white/90 border-b border-black/10 px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center shadow-xs">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-black flex items-center gap-2 font-syne">
              DocuCraft <span className="text-xs text-black/50 font-normal">| E-Sign Portal</span>
            </h1>
            <p className="text-[11px] text-black/60 font-medium">{companyConfig.companyName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isSignedSuccess ? (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-black text-white shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Document Signed
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-black/5 text-black border border-black/10">
              <Clock className="w-3.5 h-3.5" />
              Awaiting Your Signature
            </span>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Official Document Preview */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-black/60">
              Document Preview ({documentData.docNumber})
            </h2>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 text-xs text-black hover:underline font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Copy
            </button>
          </div>

          {/* Paper View Container */}
          <div className="w-full overflow-x-auto p-4 bg-[#fafafa] rounded-3xl border border-black/10 flex justify-center shadow-xs">
            <div className="w-full max-w-[800px] shadow-lg rounded-sm">
              <DocumentPreview
                documentData={documentData}
                companyConfig={companyConfig}
                zoomScale={0.88}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Signature Capture Action Card */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {isSignedSuccess ? (
            /* Signed Success Confirmation Card */
            <div className="bg-white border border-black/10 rounded-3xl p-6 text-center space-y-4 shadow-xl">
              <div className="w-14 h-14 rounded-full bg-black text-white flex items-center justify-center mx-auto shadow-md shadow-black/10">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-black font-syne">Document Successfully Executed!</h3>
              <p className="text-xs text-black/70 leading-relaxed font-medium">
                Thank you, <strong className="text-black">{documentData.candidateName}</strong>. Your signature has been verified and permanently attached to this agreement with an audit timestamp.
              </p>
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleDownload}
                  className="w-full py-3 px-4 bg-black hover:bg-black/85 text-white rounded-full font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-black/10 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Signed Document (PDF)
                </button>
                <a
                  href={`/verify/${encodeURIComponent(documentData.docNumber)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 bg-black/5 hover:bg-black/10 text-black border border-black/10 rounded-full font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  View Official Authenticity Certificate & Audit Trail
                </a>
              </div>
            </div>
          ) : (
            /* Signature Form */
            <form onSubmit={handleSignSubmit} className="bg-white border border-black/10 rounded-3xl p-6 space-y-5 shadow-xl">
              <div>
                <h3 className="text-lg font-bold text-black flex items-center gap-2 font-syne">
                  <Lock className="w-4 h-4 text-black" />
                  Sign & Accept Document
                </h3>
                <p className="text-xs text-black/60 mt-1 font-medium">
                  Please review the terms on the left carefully before applying your signature.
                </p>
              </div>

              {/* Signer Identity Confirmation */}
              <div className="bg-[#fafafa] p-3.5 rounded-2xl border border-black/10 text-xs space-y-1">
                <p className="text-black/60 font-medium">Signing as:</p>
                <p className="font-bold text-black text-sm">{documentData.candidateName}</p>
                <p className="text-black/50 font-mono text-[11px]">{documentData.candidateEmail}</p>
              </div>

              {/* Two-Factor Identity Verification Gate */}
              {!isOtpVerified ? (
                <div className="border-2 border-dashed border-black/15 rounded-2xl p-4 bg-[#fafafa] space-y-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center mx-auto text-black">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-black">
                      Identity Verification Required
                    </h4>
                    <p className="text-[11px] text-black/60 mt-0.5">
                      Confirm recipient identity before signing as mandated by the IT Act 2000.
                    </p>
                  </div>

                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpLoading}
                      className="w-full py-2.5 px-4 bg-black text-white hover:bg-black/85 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      {otpLoading ? "Sending Code..." : `Send 6-Digit Code to ${documentData.candidateEmail}`}
                    </button>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] text-emerald-600 font-medium">
                        Verification code sent to {maskedEmail || documentData.candidateEmail}
                      </p>
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCodeInput}
                        onChange={(e) => setOtpCodeInput(e.target.value.replace(/\D/g, ""))}
                        placeholder="Enter 6-digit code"
                        className="w-full text-center text-lg font-mono tracking-[6px] font-bold py-2 bg-white border border-black/20 rounded-xl focus:outline-none focus:border-black"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={otpLoading || otpCodeInput.length !== 6}
                        className="w-full py-2.5 px-4 bg-black text-white hover:bg-black/85 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        {otpLoading ? "Verifying..." : "Verify Code & Unlock Signing"}
                      </button>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpLoading}
                        className="text-[10px] text-black/50 hover:underline block mx-auto cursor-pointer"
                      >
                        Didn't receive code? Resend
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Signer identity verified via 6-digit email OTP.</span>
                </div>
              )}

              {/* Signature Pad */}
              <div className={!isOtpVerified ? "opacity-30 pointer-events-none filter blur-[1px] transition-all" : "transition-all"}>
                <label className="block text-xs font-semibold text-black/70 mb-2">
                  Your Digital Signature
                </label>
                <SignaturePad
                  signerName={documentData.candidateName}
                  onSaveSignature={(data) => setSignatureData(data)}
                />
              </div>

              {/* Legal Consent Checkbox */}
              <label className="flex items-start gap-3 cursor-pointer text-xs text-black/70 select-none font-medium">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 rounded border-black/30 text-black focus:ring-black accent-black"
                />
                <span>
                  I have read, understood, and voluntarily agree to all the terms, conditions, and policies outlined in this document.
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !signatureData || !consentChecked}
                className="w-full py-3.5 px-4 bg-black hover:bg-black/85 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-full font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-black/10 transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Recording Digital Signature...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Accept & Sign Document
                  </>
                )}
              </button>
            </form>
          )}

          {/* Security & Verification Footer Card */}
          <div className="bg-white border border-black/10 rounded-2xl p-4 text-[11px] text-black/60 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-black font-semibold">
              <ShieldCheck className="w-4 h-4 text-black" />
              <span>Cryptographic Security & Verification</span>
            </div>
            <p className="font-medium">
              This document is protected with a unique token hash. Once executed, the signature and audit receipt are permanently sealed to prevent any tampering.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SignDocumentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex flex-col items-center justify-center text-black">
          <div className="w-10 h-10 border-4 border-black/20 border-t-black rounded-full animate-spin mb-4" />
          <p className="text-sm font-semibold">Loading document...</p>
        </div>
      }
    >
      <SignContent params={params} />
    </Suspense>
  );
}
