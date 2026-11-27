"use client";

import React, { useEffect } from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPreview } from "./DocumentPreview";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";
import {
  X,
  Download,
  Loader2,
  Printer,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowLeft,
  FileText,
  ShieldCheck,
  Stamp,
  Mail,
  Check,
  PenLine,
} from "lucide-react";

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentData: DocumentData;
  companyConfig: CompanyConfig;
  selectedCompanyKey: "kavach" | "panther";
  onDownloadPdf: () => Promise<void> | void;
  onPrint: () => void;
  onSaveToHistory?: () => Promise<void> | void;
  isSaving?: boolean;
  isDownloading?: boolean;
  onToggleSignature?: () => void;
  onToggleStamp?: () => void;
  onSendEmail?: (email?: string) => Promise<boolean | void>;
  isSendingEmail?: boolean;
  emailStatus?: { sent: boolean; recipient?: string; messageId?: string; error?: string } | null;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  documentData,
  companyConfig,
  selectedCompanyKey,
  onDownloadPdf,
  onPrint,
  onSaveToHistory,
  isSaving = false,
  isDownloading = false,
  onToggleSignature,
  onToggleStamp,
  onSendEmail,
  isSendingEmail = false,
  emailStatus = null,
}) => {
  const [zoomScale, setZoomScale] = React.useState<number>(0.9);
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [viewMode, setViewMode] = React.useState<"carousel" | "continuous">("continuous");

  const isPanther = selectedCompanyKey === "panther";

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  const isBlankMode = documentData.employmentContentMode === "blank";
  const blankModePageCount = isBlankMode
    ? splitEmploymentOfferContent(
        documentData.customBodyContent || "",
        Number(documentData.customFontSize) || 11,
        { hasSignature, hasStamp },
        isPanther
      ).length
    : 1;

  const isMultiPageNDA = documentData.type === "NDA";
  const isMultiPageFreelanceNDA = documentData.type === "FREELANCE_NDA";
  const isFreelanceContract = documentData.type === "FREELANCE_CONTRACT";
  const isContractLetter = documentData.type === "CONTRACT_LETTER";

  const pageCount = isBlankMode
    ? blankModePageCount
    : isFreelanceContract
    ? 8
    : isMultiPageFreelanceNDA
    ? 5
    : isMultiPageNDA || isContractLetter
    ? 4
    : 1;

  // Keyboard accessibility: ESC to close, arrows for pages
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && pageCount > 1) {
        setCurrentPage((p) => Math.max(1, p - 1));
      } else if (e.key === "ArrowRight" && pageCount > 1) {
        setCurrentPage((p) => Math.min(pageCount, p + 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, pageCount, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-neutral-950/80 backdrop-blur-md animate-in fade-in duration-200">
      {/* Top Floating Executive Bar - Classy, Neat & Clean */}
      <div className="h-14 px-4 md:px-6 border-b border-white/[0.08] bg-[#0c0d0e]/95 backdrop-blur-2xl flex items-center justify-between shrink-0 text-white z-20 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        {/* Left: Back / Close & Doc Identity */}
        <div className="flex items-center gap-3 md:gap-4">
          <button
            type="button"
            onClick={onClose}
            className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/[0.08] text-xs font-medium transition-all cursor-pointer active:scale-95"
            title="Return to form editor (Esc)"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-white/60 group-hover:text-white" />
            <span className="hidden sm:inline">Editor</span>
          </button>

          <div className="h-4 w-[1px] bg-white/[0.12] hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/80 shrink-0">
              <FileText className="w-3.5 h-3.5 text-white/70" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white tracking-tight">
                  {documentData.docNumber}
                </span>
                <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-md bg-white/[0.06] text-white/75 border border-white/[0.08]">
                  {documentData.customTitle || documentData.type.replace(/_/g, " ")}
                </span>
              </div>
              <p className="text-[11px] text-white/40 truncate max-w-[180px] sm:max-w-[260px] md:max-w-[360px] leading-tight">
                {documentData.candidateName || "Candidate"} • {documentData.role || "Role"}
              </p>
            </div>
          </div>
        </div>

        {/* Center: Page Navigation (Multi-page) & Zoom Controls */}
        <div className="hidden lg:flex items-center gap-3">
          {pageCount > 1 && (
            <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-lg border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-1 rounded-md text-white/60 hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
                title="Previous Page (Left Arrow)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-1 px-1">
                {Array.from({ length: pageCount }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      type="button"
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-5 h-5 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                        currentPage === pageNum
                          ? "bg-white text-black shadow-xs"
                          : "text-white/60 hover:text-white hover:bg-white/[0.08]"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
                disabled={currentPage >= pageCount}
                className="p-1 rounded-md text-white/60 hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
                title="Next Page (Right Arrow)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <div className="h-3 w-[1px] bg-white/[0.12] mx-0.5" />

              <button
                type="button"
                onClick={() => setViewMode((m) => (m === "carousel" ? "continuous" : "carousel"))}
                className={`px-2 py-0.5 text-[10px] font-medium rounded-md transition-all cursor-pointer ${
                  viewMode === "continuous"
                    ? "bg-white text-black font-semibold shadow-xs"
                    : "text-white/60 hover:text-white hover:bg-white/[0.08]"
                }`}
                title={viewMode === "continuous" ? "Switch to Single Page View" : "Switch to Continuous Feed"}
              >
                {viewMode === "continuous" ? "Feed" : "Pages"}
              </button>
            </div>
          )}

          {/* Zoom controls */}
          <div className="flex items-center gap-0.5 bg-white/[0.04] p-1 rounded-lg border border-white/[0.08]">
            <button
              onClick={() => setZoomScale((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
              className="p-1 text-white/60 hover:text-white hover:bg-white/[0.08] rounded-md transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-white/70 w-11 text-center font-medium">
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              onClick={() => setZoomScale((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
              className="p-1 text-white/60 hover:text-white hover:bg-white/[0.08] rounded-md transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomScale(0.85)}
              className="p-1 text-white/60 hover:text-white hover:bg-white/[0.08] rounded-md transition-colors cursor-pointer"
              title="Fit to Height"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Actions (Print, Save Record, Download PDF, Close) */}
        <div className="flex items-center gap-2">
          <a
            href={`/verify/${encodeURIComponent(documentData.docNumber)}`}
            target="_blank"
            rel="noreferrer"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-300 hover:text-cyan-200 bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/30 transition-all cursor-pointer"
            title="Open Public Verification Certificate & Tamper Ledger"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Verify</span>
          </a>

          {/* Apply Authorized Signature Toggle Button */}
          {onToggleSignature && (
            <button
              type="button"
              onClick={onToggleSignature}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                hasSignature
                  ? isPanther
                    ? "bg-[#FFA400]/15 text-[#FFA400] border-[#FFA400]/40 shadow-sm shadow-[#FFA400]/10"
                    : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/10"
                  : "text-white/75 hover:text-white hover:bg-white/[0.08] border-white/[0.08]"
              }`}
              title={
                hasSignature
                  ? "Remove Authorized Signature"
                  : "Apply Authorized Signature"
              }
            >
              {hasSignature ? (
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    isPanther ? "text-[#FFA400]" : "text-emerald-400"
                  }`}
                />
              ) : (
                <PenLine className="w-3.5 h-3.5 text-white/60" />
              )}
              <span>
                {hasSignature ? "Signature Applied" : "Apply Signature"}
              </span>
            </button>
          )}

          {/* Apply Official Stamp Toggle Button */}
          {onToggleStamp && (
            <button
              type="button"
              onClick={onToggleStamp}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                hasStamp
                  ? isPanther
                    ? "bg-[#FFA400]/15 text-[#FFA400] border-[#FFA400]/40 shadow-sm shadow-[#FFA400]/10"
                    : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/10"
                  : "text-white/75 hover:text-white hover:bg-white/[0.08] border-white/[0.08]"
              }`}
              title={
                hasStamp
                  ? "Remove Official Stamp"
                  : "Apply Official Company Stamp"
              }
            >
              {hasStamp ? (
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    isPanther ? "text-[#FFA400]" : "text-emerald-400"
                  }`}
                />
              ) : (
                <Stamp className="w-3.5 h-3.5 text-white/60" />
              )}
              <span>
                {hasStamp ? "Stamp Applied" : "Apply Stamp"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/75 hover:text-white hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer"
            title="Print Document"
          >
            <Printer className="w-3.5 h-3.5 text-white/60" />
            <span className="hidden sm:inline">Print</span>
          </button>

          {/* Direct Email Dispatch Button */}
          {onSendEmail && (
            <button
              type="button"
              onClick={() => onSendEmail()}
              disabled={isSendingEmail}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                emailStatus?.sent
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs"
                  : isPanther
                  ? "bg-[#FFA400]/20 text-[#FFA400] hover:bg-[#FFA400]/30 border border-[#FFA400]/40"
                  : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
              }`}
              title={
                emailStatus?.sent
                  ? `Successfully sent to ${emailStatus.recipient || documentData.candidateEmail}`
                  : `Email Document to ${documentData.candidateEmail || "Candidate"}`
              }
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  <span>Sending...</span>
                </>
              ) : emailStatus?.sent ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                  <span>✓ Successfully Sent</span>
                </>
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                  <span>Send Email</span>
                </>
              )}
            </button>
          )}

          {/* Primary Download Button with Animated Spinning Circle Indicator */}
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isDownloading}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] shadow-sm ${
              isDownloading
                ? "opacity-75 cursor-wait"
                : "cursor-pointer"
            } ${
              isPanther
                ? "bg-[#FFA400] text-black hover:bg-[#ffb020] shadow-amber-500/10"
                : "bg-white text-black hover:bg-neutral-200"
            }`}
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Downloading PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer ml-1"
            title="Close Preview (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Modal Canvas Body */}
      <div className="flex-1 min-h-0 overflow-hidden relative flex items-center justify-center p-2 md:p-6 bg-[#18181b]/60">
        <div className="w-full h-full max-w-7xl flex flex-col items-center justify-center overflow-hidden">
          <DocumentPreview
            documentData={documentData}
            companyConfig={companyConfig}
            zoomScale={zoomScale}
            onZoomChange={setZoomScale}
            previewId="document-paper-preview"
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />
        </div>
      </div>
    </div>
  );
};
