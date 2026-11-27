"use client";

import React, { useState, useEffect } from "react";
import { CompanyConfig, DocumentData, DocumentType } from "@/types/document";
import {
  getCompanyConfig,
  saveCompanyConfig,
  getDocumentHistory,
  saveDocumentToHistory,
  deleteDocumentFromHistory,
  generateNextDocNumber,
} from "@/lib/storage";
import {
  DOCUMENT_TEMPLATES,
  COMPANY_PROFILES,
  DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION,
  DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION,
} from "@/lib/templates";
import { getTemplateDefinition } from "@/templates/registry";
import { exportToPdf, printDocument, generatePdfBase64 } from "@/lib/pdfExporter";
import { Header } from "@/components/Header";
import { Sidebar, ActiveView } from "@/components/Sidebar";
import { DocumentForm } from "@/components/DocumentForm";
import { DocumentPreviewModal } from "@/components/DocumentPreviewModal";
import { DocumentHistoryTable } from "@/components/DocumentHistoryTable";
import { CompanySettingsModal } from "@/components/CompanySettingsModal";
import { BulkGeneratorModal } from "@/components/BulkGeneratorModal";
import { TemplateManager } from "@/components/TemplateManager";
import { CustomTemplateData } from "@/types/document";
import {
  RefreshCw,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  // 1. Local state setup
  const [selectedCompanyKey, setSelectedCompanyKey] = useState<"kavach" | "panther">("panther");
  const [activeView, setActiveView] = useState<ActiveView>("generator");
  const [companyConfig, setCompanyConfig] = useState<CompanyConfig>(COMPANY_PROFILES.panther);
  const [history, setHistory] = useState<DocumentData[]>([]);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{
    sent: boolean;
    recipient?: string;
    messageId?: string;
    error?: string;
  } | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Active document data state (Panther InfoHub Employment Offer default)
  const [documentData, setDocumentData] = useState<DocumentData>({
    id: "panther-init",
    docNumber: "PTHUB-27042612",
    type: "EMPLOYMENT_OFFER",
    issueDate: "15th September 2026",
    candidateName: "",
    candidateEmail: "",
    candidateAddress: "",
    candidatePhone: "",
    role: "",
    department: "",
    workLocation: "On-site",
    reportingTo: "Pulkit Shukla",
    joiningDate: "15th September 2026",
    expiryDate: "",
    probationPeriod: "3 Month",
    noticePeriod: "30 Days",
    annualCtc: 36000,
    stipendMonthly: 3000,
    customClauses: [
      "You are required to maintain the confidentiality of all company data and information.",
      "Sharing or distributing any company-related data with external parties is strictly prohibited.",
      "Any breach of confidentiality will result in immediate termination and may lead to legal consequences.",
      "Upholding the dignity of the organization and adhering to its policies and procedures is mandatory.",
      "Any misconduct or violation of these terms will be taken seriously.",
    ],
    additionalNotes: "",
    certificateDescription: DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION,
    includeSignatureAndStamp: false,
    includeSignature: true,
    includeStamp: false,
    status: "Draft",
    createdAt: "",
  });

  const isPanther =
    companyConfig.letterheadStyle === "panther" ||
    companyConfig.companyName.toLowerCase().includes("panthar");

  // Fetch documents from database API
  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/documents");
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            setHistory(json.data);
            return;
          }
        }
      }
    } catch (e) {
      console.warn("Could not fetch from database API, using local storage fallback", e);
    }
    setHistory(getDocumentHistory());
  };

  // Load stored data on mount
  useEffect(() => {
    const storedConfig = getCompanyConfig();
    setCompanyConfig(storedConfig);
    const isPantherStored =
      storedConfig.letterheadStyle === "panther" ||
      storedConfig.companyName.toLowerCase().includes("panthar");
    setSelectedCompanyKey(isPantherStored ? "panther" : "kavach");

    fetchDocuments();

    const initialDocNumber = generateNextDocNumber("KX");
    const today = new Date().toISOString().split("T")[0];
    setDocumentData((prev) => ({
      ...prev,
      id: String(Date.now()),
      docNumber: initialDocNumber,
      issueDate: today,
      createdAt: new Date().toISOString(),
    }));
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Reset document content when template changes
  const handleResetTemplateDefaults = (type: DocumentType) => {
    const tmpl = getTemplateDefinition(type, selectedCompanyKey);
    setDocumentData((prev) => ({
      ...prev,
      type,
      customTitle: undefined,
      employmentContentMode: "structured",
      customBodyContent: "", // Purge old manual editor content
      customClauses: tmpl.defaultClauses,
      additionalNotes: tmpl.sampleNotes,
    }));
  };

  // Save company config
  const handleSaveCompanyConfig = (updated: CompanyConfig) => {
    setCompanyConfig(updated);
    saveCompanyConfig(updated);
    showToast("Company settings updated");
  };

  // Save document to history (Post to database API)
  const handleSaveToHistory = async () => {
    setIsSaving(true);
    const updatedDoc: DocumentData = {
      ...documentData,
      status: "Issued",
    };

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedDoc),
      });
      const contentType = res.headers.get("content-type");
      const result = contentType && contentType.includes("application/json") ? await res.json() : null;

      if (result && result.success && result.data) {
        setDocumentData(result.data);
        saveDocumentToHistory(result.data);
        if (result.emailDispatched) {
          setEmailStatus({
            sent: true,
            recipient: result.emailRecipient,
            messageId: result.data.id,
          });
          showToast(`✓ Document saved & emailed to ${result.emailRecipient}!`);
        } else if (result.emailError) {
          setEmailStatus({
            sent: false,
            recipient: result.emailRecipient,
            error: result.emailError,
          });
          showToast(`Saved to DB. Email notice: ${result.emailError}`);
        } else {
          showToast("Successfully saved document to database!");
        }
      } else {
        saveDocumentToHistory(updatedDoc);
        showToast("Saved locally (DB returned warning)");
      }
    } catch {
      saveDocumentToHistory(updatedDoc);
      showToast("Saved locally (Offline/Fallback mode)");
    } finally {
      setIsSaving(false);
      fetchDocuments();
    }
  };

  // Direct on-demand email dispatch handler strictly sending to candidate email
  const handleSendDocumentEmail = async () => {
    const candidateEmail = (documentData.candidateEmail || "").trim();
    if (!candidateEmail || !candidateEmail.includes("@") || candidateEmail.endsWith(".local")) {
      showToast("Please enter a valid candidate email address in the document details.");
      return false;
    }

    setIsSendingEmail(true);
    try {
      // 1. Ensure the document is saved and registered in MongoDB first
      let currentDoc: DocumentData = documentData;
      try {
        const saveRes = await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...documentData,
            status: "Issued",
          }),
        });
        const ct = saveRes.headers.get("content-type");
        const saveResult = ct && ct.includes("application/json") ? await saveRes.json() : null;
        if (saveResult && saveResult.success && saveResult.data) {
          currentDoc = saveResult.data;
          setDocumentData(saveResult.data);
          saveDocumentToHistory(saveResult.data);
        }
      } catch (saveErr) {
        console.warn("Pre-save document warning before email dispatch:", saveErr);
      }

      // 2. Generate high-fidelity PDF base64 from current preview DOM
      let pdfBase64: string | null = null;
      try {
        pdfBase64 = await generatePdfBase64("document-paper-preview");
      } catch (pdfErr) {
        console.warn("Could not capture DOM PDF base64:", pdfErr);
      }

      // 3. Dispatch to candidate via /api/documents/send-email
      const res = await fetch("/api/documents/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: currentDoc.id,
          docNumber: currentDoc.docNumber,
          pdfBase64: pdfBase64 || undefined,
          docData: currentDoc,
        }),
      });

      const ct = res.headers.get("content-type");
      const result = ct && ct.includes("application/json") ? await res.json() : null;
      if (res.ok && result && result.success) {
        setEmailStatus({
          sent: true,
          recipient: result.recipient || candidateEmail,
          messageId: result.messageId,
        });
        showToast(`✓ Official document emailed to candidate: ${result.recipient || candidateEmail}!`);
        return true;
      } else {
        setEmailStatus({
          sent: false,
          recipient: candidateEmail,
          error: result?.error || "Email failed to send",
        });
        showToast(result.error || "Email dispatch failed");
        return false;
      }
    } catch (err: any) {
      setEmailStatus({
        sent: false,
        recipient: candidateEmail,
        error: err.message || "Network error while sending email",
      });
      showToast(`Network error: ${err.message}`);
      return false;
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Select document from history to edit
  const handleSelectEditFromHistory = (doc: DocumentData) => {
    setDocumentData({
      ...doc,
      includeSignature: doc.includeSignature !== undefined ? doc.includeSignature : Boolean(doc.includeSignatureAndStamp ?? true),
      includeStamp: Boolean(doc.includeStamp),
    });
    setEmailStatus(null);
    setActiveView("generator");
  };

  // Delete document from history
  const handleDeleteHistory = async (id: string) => {
    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "DELETE",
      });
      const ct = res.headers.get("content-type");
      const result = ct && ct.includes("application/json") ? await res.json() : null;
      if (!result || !result.success) {
        deleteDocumentFromHistory(id);
      }
    } catch {
      deleteDocumentFromHistory(id);
    }
    fetchDocuments();
    showToast("Document deleted successfully");
  };

  // Batch save multiple records
  const handleBatchSave = async (docs: DocumentData[]) => {
    for (const doc of docs) {
      try {
        await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(doc),
        });
      } catch {
        saveDocumentToHistory(doc);
      }
    }
    await fetchDocuments();
    showToast(`Successfully saved ${docs.length} documents to database!`);
  };

  // PDF Download Action
  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      if (!isPreviewModalOpen) {
        setIsPreviewModalOpen(true);
        await new Promise((r) => setTimeout(r, 400));
      }
      showToast("Generating high-resolution A4 PDF...");
      const docTitleClean = (documentData.customTitle || documentData.type).replace(/\s+/g, "_");
      const filename = `${documentData.candidateName.replace(/\s+/g, "_") || "Document"}_${docTitleClean}`;
      const success = await exportToPdf("document-paper-preview", filename);
      if (success) {
        handleSaveToHistory();
        showToast("PDF downloaded successfully!");
      } else {
        showToast("Error exporting PDF. Please try again.");
      }
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // Native Print Action
  const handlePrint = () => {
    showToast("Opening print dialog...");
    const success = printDocument("document-paper-preview");
    if (!success) {
      showToast("Error generating print document.");
    }
  };

  // Toggle Signature
  const handleToggleSignature = () => {
    setDocumentData((prev) => {
      const currentSignature = prev.includeSignature !== undefined
        ? prev.includeSignature
        : Boolean(prev.includeSignatureAndStamp);
      const currentStamp = prev.includeStamp !== undefined
        ? prev.includeStamp
        : Boolean(prev.includeSignatureAndStamp);
      const nextSignature = !currentSignature;
      showToast(nextSignature ? "Authorized signature applied!" : "Signature removed.");
      return {
        ...prev,
        includeSignature: nextSignature,
        includeStamp: currentStamp,
        includeSignatureAndStamp: nextSignature && currentStamp,
      };
    });
  };

  // Toggle Official Stamp
  const handleToggleStamp = () => {
    setDocumentData((prev) => {
      const currentSignature = prev.includeSignature !== undefined
        ? prev.includeSignature
        : Boolean(prev.includeSignatureAndStamp);
      const currentStamp = prev.includeStamp !== undefined
        ? prev.includeStamp
        : Boolean(prev.includeSignatureAndStamp);
      const nextStamp = !currentStamp;
      showToast(nextStamp ? "Official company seal applied!" : "Stamp removed.");
      return {
        ...prev,
        includeSignature: currentSignature,
        includeStamp: nextStamp,
        includeSignatureAndStamp: currentSignature && nextStamp,
      };
    });
  };

  // Create new blank document
  const handleNewDocument = () => {
    setEmailStatus(null);
    const isPantherSelected = selectedCompanyKey === "panther";
    const prefix = isPantherSelected ? "PTHUB" : "KX";
    const newDocNumber = `${prefix}-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const tmpl = getTemplateDefinition("EMPLOYMENT_OFFER", selectedCompanyKey);
    setDocumentData({
      id: String(Date.now()),
      docNumber: newDocNumber,
      type: "EMPLOYMENT_OFFER",
      issueDate: isPantherSelected ? "15th September 2026" : new Date().toISOString().split("T")[0],
      candidateName: "",
      candidateEmail: "",
      candidateAddress: "",
      candidatePhone: "",
      role: "",
      department: "",
      workLocation: isPantherSelected ? "On-site" : "Hybrid / Remote",
      reportingTo: isPantherSelected ? "Pulkit Shukla" : "Tech Lead",
      joiningDate: isPantherSelected ? "15th September 2026" : new Date().toISOString().split("T")[0],
      expiryDate: "",
      probationPeriod: isPantherSelected ? "3 Month" : "3 Months",
      noticePeriod: "30 Days",
      annualCtc: isPantherSelected ? 36000 : 1200000,
      stipendMonthly: isPantherSelected ? 3000 : 25000,
      customClauses: tmpl.defaultClauses,
      additionalNotes: tmpl.sampleNotes || "",
      certificateDescription: isPantherSelected
        ? DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION
        : DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION,
      includeSignatureAndStamp: false,
      includeSignature: true,
      includeStamp: false,
      status: "Draft",
      createdAt: new Date().toISOString(),
    });
    setActiveView("generator");
  };

  const handleSelectTemplateFromLibrary = (tmpl: CustomTemplateData) => {
    setDocumentData((prev) => ({
      ...prev,
      type: tmpl.type,
      customTitle: tmpl.type === "CUSTOM" || !tmpl.isDefault ? tmpl.title : undefined,
      employmentContentMode: tmpl.type === "CUSTOM" || !tmpl.isDefault ? "blank" : prev.employmentContentMode,
      customClauses: tmpl.clauses,
      customBodyContent:
        tmpl.bodyContent ||
        (tmpl.type === "CUSTOM" || !tmpl.isDefault
          ? `<h2 style="text-align: center;"><strong>${tmpl.title.toUpperCase()}</strong></h2><p></p>`
          : prev.customBodyContent),
      additionalNotes: tmpl.sampleNotes || prev.additionalNotes,
    }));
    setActiveView("generator");
  };

  const handleSwitchCompany = (key: "kavach" | "panther") => {
    setSelectedCompanyKey(key);
    const profile = COMPANY_PROFILES[key];
    setCompanyConfig(profile);
    saveCompanyConfig(profile);
    const prefix = key === "panther" ? "PIH" : "KX";
    const typeShort = documentData.type.substring(0, 3);
    const tmpl = getTemplateDefinition(documentData.type, key);
    setDocumentData((prev) => ({
      ...prev,
      docNumber: `${prefix}-${typeShort}-${Date.now().toString().slice(-4)}`,
      customClauses: tmpl.defaultClauses,
      additionalNotes: tmpl.sampleNotes,
    }));
  };

  return (
    <div className="h-screen max-h-screen bg-white text-black flex flex-col font-sans selection:bg-black selection:text-white relative overflow-hidden kavachx-grid">
      {/* Toast Notification (Subtle & Non-intrusive) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-black/90 backdrop-blur-md text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200 flex items-center gap-2 border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header (Clean, brand logo on left, toggle on right) */}
      <Header
        companyConfig={companyConfig}
        selectedCompanyKey={selectedCompanyKey}
        onSwitchCompany={handleSwitchCompany}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenBulkGenerator={() => setIsBulkOpen(true)}
        onDownloadPdf={handleDownloadPdf}
        onPreviewPdf={() => setIsPreviewModalOpen(true)}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        isDesktopSidebarOpen={isDesktopSidebarOpen}
        onToggleDesktopSidebar={() => setIsDesktopSidebarOpen((prev) => !prev)}
        onPrint={handlePrint}
        onSaveToHistory={handleSaveToHistory}
        isSaving={isSaving}
      />

      {/* Content Container (Top offset for fixed header) */}
      <div className="flex-1 min-h-0 flex overflow-hidden pt-16">
        {/* Navigation Sidebar */}
        <Sidebar
          activeView={activeView}
          setActiveView={setActiveView}
          historyCount={history.length}
          isPanther={isPanther}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenBulkGenerator={() => setIsBulkOpen(true)}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          isDesktopOpen={isDesktopSidebarOpen}
          onToggleDesktop={() => setIsDesktopSidebarOpen((prev) => !prev)}
          onNewDocument={handleNewDocument}
          currentDocType={documentData.type}
          currentDocNumber={documentData.docNumber}
        />

        {/* Dynamic Main Workspace */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden p-2.5 sm:p-4 md:p-6 bg-[#f8f9fa] transition-colors duration-300">
          {activeView === "generator" && (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {/* Centered Executive Form Workspace (Expanded Size) */}
              <div className="flex-1 min-h-0 flex flex-col max-w-[1750px] w-full mx-auto overflow-hidden">
                <div className="flex-1 min-h-0 overflow-hidden bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-black/10 shadow-xs flex flex-col transition-all duration-300">
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                    <DocumentForm
                      formData={documentData}
                      onChange={setDocumentData}
                      onResetTemplateDefaults={handleResetTemplateDefaults}
                      isPanther={isPanther}
                      companyConfig={companyConfig}
                      onGeneratePdf={() => setIsPreviewModalOpen(true)}
                      onSaveDraft={handleSaveToHistory}
                      isSaving={isSaving}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === "history" && (
            <div className="flex-1 overflow-y-auto">
              <DocumentHistoryTable
                history={history}
                onSelectEdit={handleSelectEditFromHistory}
                onDelete={handleDeleteHistory}
              />
            </div>
          )}

          {activeView === "templates" && (
            <div className="flex-1 overflow-hidden flex flex-col">
              <TemplateManager onSelectTemplate={handleSelectTemplateFromLibrary} />
            </div>
          )}
        </main>
      </div>

      {/* Full-Screen PDF Preview Studio Modal */}
      <DocumentPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        documentData={documentData}
        companyConfig={companyConfig}
        selectedCompanyKey={selectedCompanyKey}
        onDownloadPdf={handleDownloadPdf}
        isDownloading={isDownloadingPdf}
        onPrint={handlePrint}
        onSaveToHistory={handleSaveToHistory}
        isSaving={isSaving}
        onToggleSignature={handleToggleSignature}
        onToggleStamp={handleToggleStamp}
        onSendEmail={handleSendDocumentEmail}
        isSendingEmail={isSendingEmail}
        emailStatus={emailStatus}
      />

      {/* Modals */}
      {isSettingsOpen && (
        <CompanySettingsModal
          config={companyConfig}
          onSave={handleSaveCompanyConfig}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isBulkOpen && (
        <BulkGeneratorModal
          onClose={() => setIsBulkOpen(false)}
          onBatchSave={handleBatchSave}
        />
      )}
    </div>
  );
}
