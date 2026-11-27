"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { CompanyConfig, DocumentData } from "@/types/document";
import { PantherLetterhead } from "@/components/panther/letterhead/PantherLetterhead";
import { KavachLetterhead } from "@/components/kavachx/letterhead/KavachLetterhead";
import {
  PantharEmploymentOfferFormat,
  PantharAppointmentLetterFormat,
  PantharPromotionLetterFormat,
  PantharContractLetterFormat,
  PantharNDAFormat,
  PantharFreelanceNDAFormat,
  PantharPolicyFormat,
  PantharFreelanceContractFormat,
  PantharCertificateFormat,
  PantharInternshipOfferFormat,
} from "@/components/panther/formats";
import {
  KavachDocumentFormat,
  KavachFreelanceNDAFormat,
  KavachCertificateFormat,
} from "@/components/kavachx/formats";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DocumentZoomControls } from "./shared/DocumentZoomControls";
import {
  getEmploymentOfferPageCount,
  splitEmploymentOfferContent,
} from "@/lib/paginationHelper";

interface DocumentPreviewProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
  previewId?: string;
  zoomScale?: number;
  onZoomChange?: (scale: number) => void;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  viewMode?: "carousel" | "continuous";
  onViewModeChange?: (mode: "carousel" | "continuous") => void;
}

// Standard A4 dimensions in pixels at 96 DPI: 210mm = 794px, 297mm = 1123px
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_GAP_PX = 32;
const PAGE_STRIDE_PX = A4_HEIGHT_PX + PAGE_GAP_PX; // 1155px

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  documentData,
  companyConfig,
  previewId = "document-paper-preview",
  zoomScale: externalZoomScale,
  onZoomChange,
  currentPage: externalPage,
  onPageChange,
  viewMode: externalViewMode,
  onViewModeChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [internalScale, setInternalScale] = useState<number>(0.85);
  const [internalPage, setInternalPage] = useState<number>(1);
  const [internalViewMode, setInternalViewMode] = useState<"carousel" | "continuous">("continuous");

  const scale = externalZoomScale !== undefined ? externalZoomScale : internalScale;
  const currentPage = externalPage !== undefined ? externalPage : internalPage;
  const viewMode = externalViewMode !== undefined ? externalViewMode : internalViewMode;

  const isPanther =
    companyConfig.letterheadStyle === "panther" ||
    companyConfig.companyName.toLowerCase().includes("panthar");

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  const hasSignOff = hasSignature || hasStamp;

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
  const isPolicyLetter = documentData.type === "POLICY_LETTER";
  const isEmploymentOffer =
    documentData.type === "OFFER_LETTER" || documentData.type === "EMPLOYMENT_OFFER";
  const isInternshipOffer =
    documentData.type === "INTERNSHIP_OFFER" || documentData.type === "INTERNSHIP_LETTER";
  const isAppointmentLetter =
    documentData.type === "APPOINTMENT_LETTER" || documentData.type === "JOINING_LETTER";
  const isPromotionLetter = documentData.type === "PROMOTION_LETTER";
  const isCertificate =
    documentData.type === "INTERNSHIP_CERTIFICATE" ||
    (isPanther && documentData.type === "EXPERIENCE_LETTER");

  // Exact page dimensions: 595x842 for all official letters/agreements, 794x1123 for ornate certificate
  const is595Page = !isCertificate;

  const employmentOfferPageCount = isEmploymentOffer
    ? getEmploymentOfferPageCount(
        documentData.employmentContentMode,
        documentData.customBodyContent,
        documentData.appointmentTerms?.length,
        documentData.customClauses?.length,
        documentData.additionalNotes,
        isPanther,
        { hasSignature, hasStamp }
      )
    : 1;

  const pageCount = isBlankMode
    ? blankModePageCount
    : isFreelanceContract
    ? 8
    : isMultiPageFreelanceNDA
    ? 5
    : isMultiPageNDA || isContractLetter
    ? 4
    : isEmploymentOffer
    ? employmentOfferPageCount
    : 1;

  // Exact page dimensions: 595x842 for Panther NDA and Freelance NDA, standard 794x1123 for other A4 documents
  const docWidthPx = is595Page ? 595 : A4_WIDTH_PX;
  const docHeightPx = is595Page ? 842 : A4_HEIGHT_PX;
  const pageGapPx = PAGE_GAP_PX;
  const pageStridePx = docHeightPx + pageGapPx;
  const contentHeightPx = docHeightPx * pageCount + (pageCount - 1) * pageGapPx;

  const handlePageChange = useCallback(
    (page: number) => {
      const clamped = Math.max(1, Math.min(pageCount, page));
      setInternalPage(clamped);
      onPageChange?.(clamped);

      if (viewMode === "continuous" && containerRef.current) {
        const targetTop = (clamped - 1) * pageStridePx * scale;
        containerRef.current.scrollTo({ top: targetTop, behavior: "smooth" });
      }
    },
    [pageCount, onPageChange, viewMode, pageStridePx, scale]
  );

  // Sync current page number while scrolling smoothly in continuous view mode
  useEffect(() => {
    if (viewMode !== "continuous" || pageCount <= 1) return;
    const container = containerRef.current;
    if (!container) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollTop = container.scrollTop;
          const effectiveStride = pageStridePx * scale;
          const pageIndex = Math.min(
            pageCount,
            Math.max(1, Math.floor((scrollTop + effectiveStride * 0.35) / effectiveStride) + 1)
          );
          if (pageIndex !== currentPage) {
            setInternalPage(pageIndex);
            onPageChange?.(pageIndex);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [viewMode, pageCount, pageStridePx, scale, currentPage, onPageChange]);

  // Reset to page 1 if document type or company changes and current page is out of bounds
  useEffect(() => {
    if (currentPage > pageCount) {
      handlePageChange(1);
    }
  }, [documentData.type, pageCount, currentPage, handlePageChange]);

  // Keyboard navigation for carousel / pages (Left / Right Arrow)
  useEffect(() => {
    if (pageCount <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const tagName = activeEl?.tagName.toLowerCase();
      if (
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        (activeEl as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePageChange(currentPage - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handlePageChange(currentPage + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, pageCount, handlePageChange]);

  const updateScale = useCallback(
    (newScale: number | ((prev: number) => number)) => {
      const clamp = (val: number) => Math.min(1.6, Math.max(0.35, Number(val.toFixed(2))));
      const current = externalZoomScale !== undefined ? externalZoomScale : internalScale;
      const next = clamp(typeof newScale === "function" ? newScale(current) : newScale);
      setInternalScale(next);
      onZoomChange?.(next);
    },
    [externalZoomScale, internalScale, onZoomChange]
  );

  // Auto-calculate Fit to Width scale based on document width
  const handleFitWidth = useCallback(() => {
    if (!containerRef.current) return;
    const availableWidth = containerRef.current.clientWidth - 48; // padding
    if (availableWidth > 0) {
      const calculatedFit = Math.min(1.0, Number((availableWidth / docWidthPx).toFixed(2)));
      updateScale(calculatedFit);
    }
  }, [docWidthPx, updateScale]);

  // Run auto-fit with ResizeObserver if not externally controlled
  useEffect(() => {
    const el = containerRef.current;
    if (!el || externalZoomScale !== undefined) return;

    const handleResize = () => {
      const availableWidth = el.clientWidth - 32;
      if (availableWidth > 0) {
        const calculatedFit = Math.min(0.9, Number((availableWidth / docWidthPx).toFixed(2)));
        updateScale(calculatedFit);
      }
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [docWidthPx, externalZoomScale, updateScale]);

  // Handle Ctrl + Mouse Wheel zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        updateScale((prev) => prev + delta);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [updateScale]);

  // Determine display height based on Carousel mode vs Continuous Feed
  const isCarousel = viewMode === "carousel" && pageCount > 1;
  const targetDisplayHeightPx = isCarousel ? docHeightPx : contentHeightPx;
  const currentYOffset = isCarousel ? (currentPage - 1) * pageStridePx : 0;

  return (
    <div className="relative w-full h-full flex flex-col min-h-0 select-none">
      {/* Scrollable Document Viewport with CSS Flex auto-centering */}
      <div
        ref={containerRef}
        className={`w-full flex-1 min-h-0 overflow-auto flex py-6 px-4 rounded-3xl border shadow-inner relative transition-colors duration-300 ${
          isPanther
            ? "bg-[#F7F4EC] border-amber-500/20"
            : "bg-[#F5F8EE] border-emerald-900/10"
        }`}
      >
        {/* Scaled bounding wrapper with margin: auto to guarantee zero left-clipping */}
        <div
          className={`m-auto flex-shrink-0 relative ${
            isCarousel ? "overflow-hidden rounded-md shadow-2xl" : ""
          }`}
          style={{
            width: `${Math.round(docWidthPx * scale)}px`,
            height: `${Math.round(targetDisplayHeightPx * scale)}px`,
            transition:
              "width 0.25s cubic-bezier(0.16, 1, 0.3, 1), height 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {/* Actual unscaled document positioned at (0, 0) of scaled box */}
          <div
            id={previewId}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${docWidthPx}px`,
              minHeight: `${contentHeightPx}px`,
              transform: `scale(${scale}) translateY(-${currentYOffset}px)`,
              transformOrigin: "top left",
              transition: isCarousel ? "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
            }}
          >
            {isBlankMode ? (
              <PantharEmploymentOfferFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "NDA" ? (
              <PantharNDAFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "FREELANCE_NDA" ? (
              <PantharFreelanceNDAFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "POLICY_LETTER" ? (
              <PantharPolicyFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "CONTRACT_LETTER" ? (
              <PantharContractLetterFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "FREELANCE_CONTRACT" ? (
              <PantharFreelanceContractFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "EMPLOYMENT_OFFER" ||
              documentData.type === "OFFER_LETTER" ? (
              <PantharEmploymentOfferFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "INTERNSHIP_OFFER" ||
              documentData.type === "INTERNSHIP_LETTER" ? (
              <PantharInternshipOfferFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "INTERNSHIP_CERTIFICATE" ||
              documentData.type === "EXPERIENCE_LETTER" ? (
              isPanther ? (
                <PantharCertificateFormat
                  documentData={documentData}
                  companyConfig={companyConfig}
                />
              ) : (
                <KavachCertificateFormat
                  documentData={documentData}
                  companyConfig={companyConfig}
                />
              )
            ) : documentData.type === "APPOINTMENT_LETTER" ||
              documentData.type === "JOINING_LETTER" ? (
              <PantharAppointmentLetterFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : documentData.type === "PROMOTION_LETTER" ? (
              <PantharPromotionLetterFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            ) : (
              <PantharEmploymentOfferFormat
                documentData={documentData}
                companyConfig={companyConfig}
              />
            )}
          </div>
        </div>
      </div>

      {/* Floating Navigation Arrows (Left & Right) */}
      {pageCount > 1 && (
        <>
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className={`absolute left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-black/15 shadow-xl flex items-center justify-center transition-all ${
              currentPage <= 1
                ? "opacity-0 pointer-events-none"
                : "opacity-80 hover:opacity-100 hover:scale-110 active:scale-95 text-black cursor-pointer"
            }`}
            title="Previous Page (Left Arrow)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= pageCount}
            className={`absolute right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-black/15 shadow-xl flex items-center justify-center transition-all ${
              currentPage >= pageCount
                ? "opacity-0 pointer-events-none"
                : "opacity-80 hover:opacity-100 hover:scale-110 active:scale-95 text-black cursor-pointer"
            }`}
            title="Next Page (Right Arrow)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Floating Glassmorphic Zoom Controller & Page Counter at Bottom Center */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center gap-2">
        {pageCount > 1 && (
          <div
            className={`pointer-events-auto backdrop-blur-md text-[11px] font-mono font-bold px-3 py-1 rounded-full shadow-lg border tracking-wider transition-all duration-300 ${
              isPanther
                ? "bg-black/95 text-[#FFA400] border-amber-500/40 shadow-amber-500/10"
                : "bg-black/85 text-white border-white/10"
            }`}
          >
            Page {currentPage} of {pageCount}
          </div>
        )}

        <DocumentZoomControls
          scale={scale}
          onZoomIn={() => updateScale((prev) => prev + 0.1)}
          onZoomOut={() => updateScale((prev) => prev - 0.1)}
          onFitWidth={handleFitWidth}
          onReset={() => updateScale(1.0)}
          onSetScale={(val: number) => updateScale(val)}
        />
      </div>
    </div>
  );
};
