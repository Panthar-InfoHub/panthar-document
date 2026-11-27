"use client";

import React, { useState, useEffect } from "react";
import { DocumentData, DocumentType, CustomTemplateData, CompanyConfig } from "@/types/document";
import {
  Briefcase,
  GraduationCap,
  ShieldLock,
  Award,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  DollarSign,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  FileText,
  Compass,
  UserCheck,
  FileCheck,
  Laptop,
  FileKey,
  FileSpreadsheet,
  ShieldAlert,
  Check,
  Search,
  X,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  FileCode,
  Loader2,
  Type,
  List,
  Eye,
  Sliders,
  PenLine,
  Stamp,
} from "lucide-react";
import {
  getCompanyTemplates,
  TemplateDefinition,
} from "@/templates/registry";
import {
  COMPANY_PROFILES,
  DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION,
  DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION,
} from "@/lib/templates";
import { TiptapEditor } from "./TiptapEditor";
import { DocumentPreview } from "./DocumentPreview";

interface DocumentFormProps {
  formData: DocumentData;
  onChange: (updated: DocumentData) => void;
  onResetTemplateDefaults: (type: DocumentType) => void;
  isPanther?: boolean;
  companyConfig?: CompanyConfig;
  onGeneratePdf?: () => void;
  onSaveDraft?: () => void;
  isSaving?: boolean;
}

type WizardStep = 1 | 2;

export const DocumentForm: React.FC<DocumentFormProps> = ({
  formData,
  onChange,
  onResetTemplateDefaults,
  isPanther = false,
  companyConfig,
  onGeneratePdf,
  onSaveDraft,
  isSaving = false,
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [searchQuery, setSearchQuery] = useState("");

  // Custom Template Database State
  const [dbTemplates, setDbTemplates] = useState<CustomTemplateData[]>([]);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customTitleInput, setCustomTitleInput] = useState("");
  const [customDescInput, setCustomDescInput] = useState("");
  const [saveAsTemplate, setSaveAsTemplate] = useState(true);
  const [isSubmittingCustom, setIsSubmittingCustom] = useState(false);

  // Fetch saved custom templates from database on mount
  useEffect(() => {
    let isMounted = true;
    const loadDbTemplates = async () => {
      try {
        const res = await fetch("/api/templates");
        if (!res.ok) return;
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) return;
        const json = await res.json();
        if (json && json.success && Array.isArray(json.data) && isMounted) {
          const customs = json.data.filter((t: any) => !t.isDefault);
          setDbTemplates(customs);
        }
      } catch (err) {
        console.warn("Could not fetch custom templates from database:", err);
      }
    };
    loadDbTemplates();
    return () => {
      isMounted = false;
    };
  }, []);

  const companyTemplates = getCompanyTemplates(isPanther ? "panther" : "kavach");

  const filteredTemplates = companyTemplates.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.type.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  });

  const handleChange = (field: keyof DocumentData, value: unknown) => {
    onChange({
      ...formData,
      [field]: value,
    });
  };

  const filteredDbTemplates = dbTemplates.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
  });

  const handleOpenCustomModal = () => {
    setCustomTitleInput(formData.customTitle || "");
    setCustomDescInput("");
    setSaveAsTemplate(true);
    setIsCustomModalOpen(true);
  };

  const handleCreateCustomDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = customTitleInput.trim();
    if (!title) return;

    setIsSubmittingCustom(true);
    try {
      if (saveAsTemplate) {
        const res = await fetch("/api/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            type: "CUSTOM",
            description: customDescInput.trim() || `Custom ${title} template`,
            clauses: [],
            bodyContent: "",
          }),
        });
        const contentType = res.headers.get("content-type");
        const json = contentType && contentType.includes("application/json") ? await res.json() : null;
        if (json && json.success && json.data) {
          setDbTemplates((prev) => [json.data, ...prev.filter((t) => t.id !== json.data.id)]);
        }
      }

      onChange({
        ...formData,
        type: "CUSTOM",
        customTitle: title,
        employmentContentMode: "blank",
        candidateName: "",
        candidateEmail: "",
        role: "",
        department: "",
        customClauses: [],
        customBodyContent: `<h2 style="text-align: center;"><strong>${title.toUpperCase()}</strong></h2><p></p>`,
        includeSignature: formData.includeSignature !== undefined ? formData.includeSignature : true,
        includeStamp: Boolean(formData.includeStamp),
      });

      setIsCustomModalOpen(false);
      setCurrentStep(2); // Direct to Write from Scratch editor in Step 2
    } catch (err) {
      console.error("Error creating custom document:", err);
    } finally {
      setIsSubmittingCustom(false);
    }
  };

  const handleSelectDbTemplate = (tmpl: CustomTemplateData) => {
    onChange({
      ...formData,
      type: "CUSTOM",
      customTitle: tmpl.title,
      employmentContentMode: "blank",
      candidateName: "",
      candidateEmail: "",
      role: "",
      department: "",
      customClauses: tmpl.clauses || [],
      customBodyContent:
        tmpl.bodyContent ||
        `<h2 style="text-align: center;"><strong>${tmpl.title.toUpperCase()}</strong></h2><p></p>`,
      includeSignature: formData.includeSignature !== undefined ? formData.includeSignature : true,
      includeStamp: Boolean(formData.includeStamp),
    });
    setCurrentStep(2); // Direct to Write from Scratch editor in Step 2
  };

  const handleDeleteDbTemplate = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this custom template?")) return;
    try {
      await fetch(`/api/templates/${id}`, { method: "DELETE" });
      setDbTemplates((prev) => prev.filter((t) => t.id !== id));
      if (formData.type === "CUSTOM") {
        onChange({
          ...formData,
          customTitle: undefined,
          customBodyContent: "",
        });
      }
    } catch (err) {
      console.error("Failed to delete custom template:", err);
    }
  };

  const isCertificate =
    formData.type === "INTERNSHIP_CERTIFICATE" || formData.type === "EXPERIENCE_LETTER";
  const isCustom = formData.type === "CUSTOM";

  const handleTemplateSelect = (type: DocumentType) => {
    const isCert = type === "INTERNSHIP_CERTIFICATE" || type === "EXPERIENCE_LETTER";
    onChange({
      ...formData,
      type,
      customTitle: undefined,
      employmentContentMode: "structured",
      customBodyContent: "", // Purge old manual editor content when switching templates
      certificateDescription: isCert
        ? (!formData.certificateDescription ||
           formData.certificateDescription === DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION ||
           (isPanther && formData.certificateDescription.includes("valuable contributions"))
            ? (isPanther
                ? DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION
                : DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION)
            : formData.certificateDescription)
        : formData.certificateDescription,
    });
    onResetTemplateDefaults(type);
  };

  // Field validations
  const isCandidateNameValid = Boolean(formData.candidateName && formData.candidateName.trim().length > 1);
  const isCandidateEmailValid = Boolean(
    formData.candidateEmail && formData.candidateEmail.includes("@") && formData.candidateEmail.includes(".")
  );
  const isBlankMode = formData.employmentContentMode === "blank";
  const isCustomBodyValid = Boolean(formData.customBodyContent && formData.customBodyContent.trim().length > 0);
  const isCertificateContentValid = Boolean(
    (formData.certificateDescription && formData.certificateDescription.trim().length > 0) ||
    (formData.customBodyContent && formData.customBodyContent.trim().length > 0)
  );

  const isRoleValid = (isBlankMode || isCertificate) ? true : Boolean(formData.role && formData.role.trim().length > 1);
  const isJoiningDateValid = (isBlankMode || isCertificate) ? true : Boolean(formData.joiningDate);

  const isStep1Complete = Boolean(
    formData.type &&
    formData.docNumber &&
    (formData.type !== "CUSTOM" || (formData.customTitle && formData.customTitle.trim().length > 0))
  );

  const isStep2Complete = isBlankMode
    ? isCustomBodyValid
    : isCertificate
    ? (isCandidateNameValid && isCertificateContentValid)
    : (isCandidateNameValid && isCandidateEmailValid && isRoleValid && isJoiningDateValid);

  const isAllComplete = isStep1Complete && isStep2Complete;

  const stepsConfig = [
    { num: 1, label: "Template" },
    {
      num: 2,
      label: isBlankMode
        ? "Document Editor"
        : isCertificate
        ? "Certificate Details"
        : "Document Details",
    },
  ];

  const renderIcon = (iconName: string, isSelected: boolean) => {
    const colorClass = isSelected
      ? isPanther
        ? "text-[#FFA400]"
        : "text-black"
      : "text-black/50 group-hover:text-black transition-colors";
    const iconSize = "w-5 h-5";

    switch (iconName) {
      case "Briefcase":
        return <Briefcase className={`${iconSize} ${colorClass}`} />;
      case "UserCheck":
        return <UserCheck className={`${iconSize} ${colorClass}`} />;
      case "FileCheck":
        return <FileCheck className={`${iconSize} ${colorClass}`} />;
      case "Laptop":
        return <Laptop className={`${iconSize} ${colorClass}`} />;
      case "ShieldLock":
        return <ShieldLock className={`${iconSize} ${colorClass}`} />;
      case "FileKey":
        return <FileKey className={`${iconSize} ${colorClass}`} />;
      case "ShieldCheck":
        return <ShieldCheck className={`${iconSize} ${colorClass}`} />;
      case "FileSpreadsheet":
        return <FileSpreadsheet className={`${iconSize} ${colorClass}`} />;
      case "Award":
        return <Award className={`${iconSize} ${colorClass}`} />;
      case "GraduationCap":
        return <GraduationCap className={`${iconSize} ${colorClass}`} />;
      case "ShieldAlert":
        return <ShieldAlert className={`${iconSize} ${colorClass}`} />;
      default:
        return <FileText className={`${iconSize} ${colorClass}`} />;
    }
  };


  const isMonthlyStipend = [
    "INTERNSHIP_CERTIFICATE",
    "FREELANCE_CONTRACT",
  ].includes(formData.type);

  const isEmploymentOffer =
    formData.type === "EMPLOYMENT_OFFER" || formData.type === "OFFER_LETTER";

  const defaultAppointmentTerms = [
    `Position: ${formData.role || "Web Developer Intern"}`,
    `Reporting Manager: ${formData.reportingTo || "Pulkit Shukla"}`,
    `Date of Joining: ${formData.joiningDate || "15th September 2026"}`,
    `Work Location: ${formData.workLocation || "On-site"}`,
    `Employment Type: ${formData.employmentType || "Intern"}`,
    `Extended Duration:- ${formData.probationPeriod || "3 Month"}`,
    `Stipend: ${formData.stipendMonthly ? formData.stipendMonthly + "/-" : "3000/-"}`,
    `Working Hours: 10:00 AM – 7:00 PM, Monday to Saturday`,
  ];
  const activeAppointmentTerms =
    formData.appointmentTerms && formData.appointmentTerms.length > 0
      ? formData.appointmentTerms
      : defaultAppointmentTerms;

  const defaultConditions = [
    "You are required to maintain the confidentiality of all company data and information.",
    "Sharing or distributing any company-related data with external parties is strictly prohibited.",
    "Any breach of confidentiality will result in immediate termination and may lead to legal consequences.",
    "Upholding the dignity of the organization and adhering to its policies and procedures is mandatory.",
    "Any misconduct or violation of these terms will be taken seriously.",
  ];
  const isOldGenericClauses =
    formData.customClauses &&
    formData.customClauses.some(
      (c) =>
        c.toLowerCase().includes("kavachx") ||
        c.toLowerCase().includes("provident fund") ||
        c.toLowerCase().includes("appointment terms:") ||
        c.toLowerCase().includes("confidentiality charter:") ||
        c.toLowerCase().includes("notice period & separation:") ||
        c.toLowerCase().includes("offer of employment:")
    );

  const activeConditions =
    formData.customClauses &&
    formData.customClauses.length > 0 &&
    !isOldGenericClauses
      ? formData.customClauses
      : defaultConditions;

  const activeCompanyConfig: CompanyConfig =
    companyConfig || (isPanther ? COMPANY_PROFILES.panther : COMPANY_PROFILES.kavach);

  type WritingMode = "pdf-form" | "scratch-writing";

  const [writingMode, setWritingMode] = useState<WritingMode>(() => {
    if (formData.type === "CUSTOM" || formData.employmentContentMode === "blank") return "scratch-writing";
    return "pdf-form";
  });

  const [mobileTab, setMobileTab] = useState<"primary" | "secondary">("primary");

  useEffect(() => {
    setMobileTab("primary");
  }, [currentStep, writingMode]);

  const isDiv1VisibleOnMobile =
    currentStep === 2 && writingMode === "scratch-writing"
      ? mobileTab === "secondary"
      : mobileTab === "primary";

  const isDiv2VisibleOnMobile =
    currentStep === 2 && writingMode === "scratch-writing"
      ? mobileTab === "primary"
      : mobileTab === "secondary";

  useEffect(() => {
    if (formData.type === "CUSTOM" || formData.employmentContentMode === "blank") {
      if (writingMode !== "scratch-writing") {
        setWritingMode("scratch-writing");
      }
    } else if (formData.employmentContentMode === "structured" && writingMode === "scratch-writing") {
      setWritingMode("pdf-form");
    }
  }, [formData.employmentContentMode, formData.type, writingMode]);

  const handleModeChange = (mode: WritingMode) => {
    if (isCustom) return;
    setWritingMode(mode);
    if (mode === "scratch-writing") {
      onChange({
        ...formData,
        employmentContentMode: "blank",
        customBodyContent:
          formData.customBodyContent ||
          `<h2 style="text-align: center;"><strong>${(formData.customTitle || "OFFICIAL DOCUMENT").toUpperCase()}</strong></h2><p></p>`,
      });
    } else {
      onChange({
        ...formData,
        employmentContentMode: "structured",
      });
    }
  };

  const handleClauseChange = (index: number, val: string) => {
    const list = [...activeConditions];
    list[index] = val;
    handleChange("customClauses", list);
  };

  const handleAddClause = () => {
    const list = [...activeConditions, "You are required to adhere to all established organizational protocols and guidelines."];
    handleChange("customClauses", list);
  };

  const handleDeleteClause = (index: number) => {
    const list = activeConditions.filter((_, i) => i !== index);
    handleChange("customClauses", list);
  };

  const handleResetClauses = () => {
    handleChange("customClauses", [...defaultConditions]);
  };

  const handleAppointmentTermChange = (index: number, val: string) => {
    const list = [...activeAppointmentTerms];
    list[index] = val;
    handleChange("appointmentTerms", list);
  };

  const handleAddAppointmentTerm = () => {
    const list = [...activeAppointmentTerms, "Specific Requirement: Details here"];
    handleChange("appointmentTerms", list);
  };

  const handleDeleteAppointmentTerm = (index: number) => {
    const list = activeAppointmentTerms.filter((_, i) => i !== index);
    handleChange("appointmentTerms", list);
  };

  const handleResetAppointmentTerms = () => {
    handleChange("appointmentTerms", [...defaultAppointmentTerms]);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 xl:gap-4 overflow-hidden text-black select-none h-full">
      {/* ========================================================================= */}
      {/* SMALL SCREEN MOBILE TAB & VIEW CONTROLLER (< lg only)                    */}
      {/* ========================================================================= */}
      <div className="lg:hidden shrink-0 flex items-center justify-between gap-2 bg-white border border-neutral-200/90 rounded-2xl p-2 shadow-2xs">
        {/* Left: Step Context */}
        <div className="flex items-center gap-1.5 px-2 min-w-0">
          {currentStep === 2 && (
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-700 hover:text-black transition-all cursor-pointer mr-0.5 shrink-0"
              title="Back to Step 1: Templates"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          <span className="text-xs font-bold font-syne text-neutral-900 truncate">
            {isCustom
              ? (formData.customTitle || "Custom Document")
              : `Step ${currentStep}: ${stepsConfig[currentStep - 1].label}`}
          </span>
        </div>

        {/* Right: Active View Toggle Pill */}
        <div className="inline-flex bg-neutral-100 p-0.5 rounded-xl border border-neutral-200/80">
          {currentStep === 2 && writingMode === "scratch-writing" ? (
            <>
              <button
                type="button"
                onClick={() => setMobileTab("primary")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  mobileTab === "primary"
                    ? isPanther
                      ? "bg-[#FFA400] text-black font-bold shadow-xs"
                      : "bg-neutral-900 text-white shadow-xs"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Write Canvas</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("secondary")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  mobileTab === "secondary"
                    ? isPanther
                      ? "bg-[#FFA400] text-black font-bold shadow-xs"
                      : "bg-neutral-900 text-white shadow-xs"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Doc Details</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setMobileTab("primary")}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  mobileTab === "primary"
                    ? isPanther
                      ? "bg-[#FFA400] text-black font-bold shadow-xs"
                      : "bg-neutral-900 text-white shadow-xs"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{currentStep === 1 ? "Templates" : "Fill Details"}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("secondary")}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  mobileTab === "secondary"
                    ? isPanther
                      ? "bg-[#FFA400] text-black font-bold shadow-xs"
                      : "bg-neutral-900 text-white shadow-xs"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DIV 1: WIZARD WORKSPACE (Left ~44% on desktop, independently scrollable)  */}
      {/* ========================================================================= */}
      <div className={`w-full lg:w-[44%] xl:w-[42%] flex-col h-full min-h-0 overflow-hidden bg-[#f9f9f9] border border-black/10 rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-2xs ${
        isDiv1VisibleOnMobile ? "flex" : "hidden lg:flex"
      }`}>
        {/* 1. Header Stepper Navigation */}
        <div className="shrink-0 mb-3 pb-2.5 border-b border-black/10 flex items-center gap-2">
          {currentStep === 2 && (
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="p-2 rounded-xl border border-black/10 bg-white hover:bg-black/5 text-black/70 hover:text-black transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 flex items-center justify-center"
              title="Back to Step 1: Templates"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          {/* Responsive Step Indicator Buttons */}
          <div className="grid grid-cols-2 gap-2 flex-1">
            {stepsConfig.map((s) => {
              const isActive = currentStep === s.num;

              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setCurrentStep(s.num as WizardStep)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isActive
                      ? "bg-black text-white border-black shadow-xs font-bold"
                      : "bg-[#f8f8f8] border-black/10 text-black/60 hover:bg-black/5 hover:text-black"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                      isActive
                        ? "bg-white text-black"
                        : "bg-black/10 text-black/70"
                    }`}
                  >
                    {s.num}
                  </div>
                  <span className="text-[11px] truncate font-medium">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Scrollable Step Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 sleek-scrollbar space-y-3.5">
          {/* STEP 1: 11 Document Templates Categorized */}
          {currentStep === 1 && (
          <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-200">
            {/* Header: Title */}
            <div>
              <h3 className="font-syne text-base sm:text-lg font-bold text-black">
                Select a Template
              </h3>
              <p className="text-xs text-black/50 mt-0.5">
                {isPanther ? "Panthar InfoHub Enterprise Templates" : "KavachX Official Legal Engine"}
              </p>
            </div>

            {/* Classy Search Input (Positioned Below Title) */}
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search
                  className={`w-4 h-4 transition-colors ${
                    searchQuery
                      ? isPanther
                        ? "text-[#D98200]"
                        : "text-black"
                      : "text-black/35"
                  }`}
                />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates (e.g. Offer, NDA, Contract, Internship, MOU, Policy)..."
                className={`w-full pl-9 pr-9 py-2.5 bg-[#f8f8f9] hover:bg-[#f2f2f4] focus:bg-white border text-xs sm:text-sm text-black placeholder:text-black/40 rounded-xl transition-all outline-none ${
                  isPanther
                    ? "border-black/10 focus:border-[#FFA400] focus:ring-2 focus:ring-[#FFA400]/20"
                    : "border-black/10 focus:border-black focus:ring-2 focus:ring-black/10"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-black/40 hover:text-black transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Primary Action Card: Create Custom Document */}
            <div className="w-full">
              <button
                type="button"
                onClick={handleOpenCustomModal}
                className={`group w-full text-left p-4 rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex items-center justify-between ${
                  formData.type === "CUSTOM" && !dbTemplates.some((t) => t.title === formData.customTitle)
                    ? isPanther
                      ? "border-[#FFA400] bg-[#FFA400]/[0.08] shadow-xs"
                      : "border-black bg-black/[0.04] shadow-xs"
                    : isPanther
                    ? "border-[#FFA400]/40 bg-gradient-to-r from-[#FFA400]/[0.05] via-white to-transparent hover:border-[#FFA400] hover:bg-[#FFA400]/[0.08]"
                    : "border-black/20 bg-gradient-to-r from-black/[0.02] via-white to-transparent hover:border-black hover:bg-black/[0.05]"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isPanther ? "bg-[#FFA400] text-black" : "bg-black text-white"
                    }`}
                  >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-syne text-[13px] sm:text-sm font-bold text-black tracking-tight">
                        + Create Custom Document
                      </h4>
                    
                    </div>
                
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-black/70 group-hover:text-black">
                    {formData.type === "CUSTOM" && formData.customTitle ? `Active: ${formData.customTitle}` : "Create New"}
                  </span>
                  <ArrowRight className="w-4 h-4 text-black/40 group-hover:text-black group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>

            {/* Template Cards or Empty Search State */}
            {filteredTemplates.length === 0 && filteredDbTemplates.length === 0 ? (
              <div className="py-12 text-center bg-black/[0.015] border border-dashed border-black/15 rounded-2xl p-6">
                <Search className="w-8 h-8 text-black/30 mx-auto mb-2" />
                <h4 className="font-syne font-bold text-sm text-black">
                  No matching templates found
                </h4>
                <p className="text-xs text-black/50 mt-1 max-w-sm mx-auto">
                  No templates match &ldquo;{searchQuery}&rdquo;. Try searching for keywords like Offer, NDA, Contract, Policy, or Internship.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-3.5 text-xs font-semibold px-4 py-1.5 rounded-full bg-black text-white hover:bg-black/80 transition-all cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              /* Classy 2-Column Template Cards (Spacious, elegant, no nested scrollbar) */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. Database-Saved Custom Templates */}
                {filteredDbTemplates.map((t) => {
                  const isSelected = formData.type === "CUSTOM" && formData.customTitle === t.title;

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectDbTemplate(t)}
                      className={`group relative text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? isPanther
                            ? "border-[#FFA400] bg-gradient-to-br from-[#FFA400]/[0.08] via-white to-white shadow-xs ring-1 ring-[#FFA400]"
                            : "border-black bg-gradient-to-br from-black/[0.04] via-white to-white shadow-xs ring-1 ring-black"
                          : "border-black/10 bg-white hover:border-black/30 hover:shadow-xs hover:bg-[#fafafa]"
                      }`}
                    >
                      <div>
                        {/* Top: Icon + Category + Active Indicator */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center justify-center">
                            <FileCode
                              className={`w-5 h-5 ${
                                isSelected ? (isPanther ? "text-[#FFA400]" : "text-black") : "text-black/50"
                              }`}
                            />
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300/40">
                              Custom DB
                            </span>
                            {isSelected ? (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isPanther ? "bg-[#FFA400] text-black" : "bg-black text-white"
                                }`}
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                Active
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => handleDeleteDbTemplate(e, t.id)}
                                className="p-1 text-black/30 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                                title="Delete custom template from database"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Title */}
                        <h4 className="font-syne text-[13px] font-bold text-black tracking-tight mb-1 group-hover:text-black">
                          {t.title}
                        </h4>

                        {/* Description */}
                        <p className="text-xs text-black/55 leading-relaxed line-clamp-2">
                          {t.description || "Custom user template saved in database."}
                        </p>
                      </div>
                    </button>
                  );
                })}

                {/* 2. System Built-in Templates */}
                {filteredTemplates.map((tmpl) => {
                  const isSelected =
                    formData.type === tmpl.type ||
                    (formData.type === "OFFER_LETTER" && tmpl.type === "EMPLOYMENT_OFFER") ||
                    (formData.type === "INTERNSHIP_LETTER" && tmpl.type === "INTERNSHIP_CERTIFICATE");

                  return (
                    <button
                      key={tmpl.type}
                      type="button"
                      onClick={() => handleTemplateSelect(tmpl.type)}
                      className={`group relative text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? isPanther
                            ? "border-[#FFA400] bg-gradient-to-br from-[#FFA400]/[0.08] via-white to-white shadow-xs ring-1 ring-[#FFA400]"
                            : "border-black bg-gradient-to-br from-black/[0.04] via-white to-white shadow-xs ring-1 ring-black"
                          : "border-black/10 bg-white hover:border-black/30 hover:shadow-xs hover:bg-[#fafafa]"
                      }`}
                    >
                      <div>
                        {/* Top: Icon + Category + Active Indicator */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          {/* Clean Icon with No Black Box Container */}
                          <div className="flex items-center justify-center">
                            {renderIcon(tmpl.iconName, isSelected)}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-black/40 font-bold">
                              {tmpl.category.split(" ")[0]}
                            </span>
                            {isSelected ? (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isPanther
                                    ? "bg-[#FFA400] text-black"
                                    : "bg-black text-white"
                                }`}
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                Active
                              </span>
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-black/15 group-hover:bg-black/30 transition-colors" />
                            )}
                          </div>
                        </div>

                        {/* Title */}
                        <h4 className="font-syne text-[13px] font-bold text-black tracking-tight mb-1 group-hover:text-black">
                          {tmpl.title}
                        </h4>

                        {/* Description */}
                        <p className="text-xs text-black/55 leading-relaxed line-clamp-2">
                          {tmpl.description}
                        </p>
                      </div>

                    
                    </button>
                  );
                })}
              </div>
            )}

            {/* Document Reference & Issue Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-black/10">
              <div className="bg-[#f9f9f9] p-3.5 rounded-2xl border border-black/10">
                <label className="text-[11px] font-mono uppercase tracking-wider text-black/60 block mb-1.5 font-bold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-black/40" />
                  Reference Number
                </label>
                <input
                  type="text"
                  value={formData.docNumber}
                  onChange={(e) => handleChange("docNumber", e.target.value)}
                  className="w-full bg-white border border-black/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-black font-mono font-bold focus:outline-none focus:border-black transition-colors"
                  placeholder="KX-OFF-2026-0001"
                />
              </div>

              <div className="bg-[#f9f9f9] p-3.5 rounded-2xl border border-black/10">
                <label className="text-[11px] font-mono uppercase tracking-wider text-black/60 block mb-1.5 font-bold flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-black/40" />
                  Issue Date
                </label>
                <input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => handleChange("issueDate", e.target.value)}
                  className="w-full bg-white border border-black/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-black font-medium focus:outline-none focus:border-black transition-colors"
                />
              </div>
            </div>

            {/* Custom Template Modal */}
            {isCustomModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-black/10 relative text-black">
                  <button
                    type="button"
                    onClick={() => setIsCustomModalOpen(false)}
                    className="absolute top-5 right-5 text-black/40 hover:text-black transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isPanther ? "bg-[#FFA400] text-black" : "bg-black text-white"
                      }`}
                    >
                      <FileCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-syne text-base font-bold text-black">
                        Create Custom Document
                      </h3>
                      <p className="text-xs text-black/50">
                        Name any legal document to save and generate
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleCreateCustomDocument} className="space-y-4">
                    <div>
                      <label className="text-[11px] font-mono uppercase tracking-wider text-black/70 block mb-1.5 font-bold">
                        Document Name *
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={customTitleInput}
                        onChange={(e) => setCustomTitleInput(e.target.value)}
                        placeholder="e.g. Relieving Letter, Partnership Agreement..."
                        className="w-full bg-[#f8f8fa] border border-black/15 rounded-xl px-3.5 py-2.5 text-sm text-black font-semibold focus:outline-none focus:border-black focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono uppercase tracking-wider text-black/70 block mb-1.5 font-bold">
                        Short Description (Optional)
                      </label>
                      <input
                        type="text"
                        value={customDescInput}
                        onChange={(e) => setCustomDescInput(e.target.value)}
                        placeholder="e.g. Formal release & relieving certificate"
                        className="w-full bg-[#f8f8fa] border border-black/15 rounded-xl px-3.5 py-2.5 text-xs text-black focus:outline-none focus:border-black focus:bg-white transition-all"
                      />
                    </div>

                    <div className="bg-black/[0.02] border border-black/10 rounded-xl p-3 flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        id="saveAsTemplate"
                        checked={saveAsTemplate}
                        onChange={(e) => setSaveAsTemplate(e.target.checked)}
                        className="mt-0.5 rounded border-black/20 text-black focus:ring-black cursor-pointer"
                      />
                      <label htmlFor="saveAsTemplate" className="text-xs text-black/70 cursor-pointer select-none">
                        <span className="font-bold text-black block">Save as reusable template</span>
                        Save this template in MongoDB database so you can re-use it anytime from Step 1.
                      </label>
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCustomModalOpen(false)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-black/60 hover:text-black hover:bg-black/5 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingCustom || !customTitleInput.trim()}
                        className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                          isPanther
                            ? "bg-[#FFA400] text-black hover:bg-[#ff9500]"
                            : "bg-black text-white hover:bg-neutral-800"
                        }`}
                      >
                        {isSubmittingCustom ? "Saving..." : "Create & Open Editor"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Document Editor */}
        {currentStep === 2 && (
          <div className="space-y-3.5 animate-in fade-in duration-200">
            {/* Div 1 Header: Mode Switcher */}
            {!isCertificate && !isCustom && (
              <div className="shrink-0 flex items-center justify-between pb-2.5 mb-1 border-b border-neutral-200/80">
                <span className="text-xs font-bold font-syne text-neutral-900">
                  Editing Mode
                </span>
                <div className="inline-flex bg-neutral-100 p-0.5 rounded-xl border border-neutral-200/80">
                  <button
                    type="button"
                    onClick={() => handleModeChange("pdf-form")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      writingMode === "pdf-form"
                        ? isPanther
                          ? "bg-[#FFA400] text-black font-bold shadow-xs"
                          : "bg-neutral-900 text-white shadow-xs"
                        : "text-neutral-600 hover:text-neutral-900"
                    }`}
                    title="Standard template form fields"
                  >
                    Standard Form
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange("scratch-writing")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      writingMode === "scratch-writing"
                        ? isPanther
                          ? "bg-[#FFA400] text-black font-bold shadow-xs"
                          : "bg-neutral-900 text-white shadow-xs"
                        : "text-neutral-600 hover:text-neutral-900"
                    }`}
                    title="Custom rich-text document editor"
                  >
                    Custom Editor
                  </button>
                </div>
              </div>
            )}

              {/* Active Custom Document Banner (if custom type) */}
              {formData.type === "CUSTOM" && (
                <div className="shrink-0 mb-2.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 p-2.5 rounded-xl flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold block leading-none">
                        Custom Document
                      </span>
                      <span className="text-xs font-bold text-amber-950 truncate block">
                        {formData.customTitle || "Untitled Custom Document"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-[11px] font-semibold text-amber-900 hover:text-black underline cursor-pointer shrink-0 ml-2"
                  >
                    Change
                  </button>
                </div>
              )}

              {/* Form Fields Body */}
              <div className="space-y-3.5">
                {/* 1. SCRATCH WRITING MODE */}
                {writingMode === "scratch-writing" ? (
                  <div className="space-y-3.5">
                    {/* Small-screen quick shortcut back to editor */}
                    <button
                      type="button"
                      onClick={() => setMobileTab("primary")}
                      className="lg:hidden w-full py-2.5 px-3 rounded-xl bg-neutral-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Done Editing Info • Back to Writing Canvas</span>
                    </button>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200/80 space-y-4 shadow-2xs">
                      <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-neutral-500" />
                          <h5 className="text-xs font-bold text-neutral-900">
                            Document & Recipient Details
                          </h5>
                        </div>
                        <span className="text-[10px] text-neutral-400 font-medium">Header Information</span>
                      </div>

                      <div className="space-y-3.5">
                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                            Document Title
                          </label>
                          <input
                            type="text"
                            value={formData.customTitle || ""}
                            onChange={(e) => handleChange("customTitle", e.target.value)}
                            placeholder="e.g. RELIEVING LETTER"
                            className="w-full h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                            Recipient Full Name
                          </label>
                          <input
                            type="text"
                            value={formData.candidateName || ""}
                            onChange={(e) => handleChange("candidateName", e.target.value)}
                            placeholder="e.g. Vikramaditya Sharma"
                            className="w-full h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                            Effective Date
                          </label>
                          <input
                            type="date"
                            value={formData.issueDate || ""}
                            onChange={(e) => handleChange("issueDate", e.target.value)}
                            className="w-full h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3.5 text-xs sm:text-sm text-neutral-900 font-medium transition-all shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : isCertificate ? (
                  /* 2. CERTIFICATE MODE */
                  <div className="space-y-3.5">
                    <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                      <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-neutral-500" />
                          <span className="text-xs font-bold text-neutral-900">Recipient Details</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleChange(
                              "certificateDescription",
                              isPanther
                                ? DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION
                                : DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION
                            )
                          }
                          className="px-2.5 py-1 text-[11px] font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-200 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Recipient Full Name <span className="text-amber-600 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            value={formData.candidateName}
                            onChange={(e) => handleChange("candidateName", e.target.value)}
                            placeholder="e.g. Samira Hadid"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Recipient Email (Optional)
                          </label>
                          <input
                            type="email"
                            value={formData.candidateEmail}
                            onChange={(e) => handleChange("candidateEmail", e.target.value)}
                            placeholder="samira@example.com"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-neutral-100">
                        <FileText className="w-3.5 h-3.5 text-neutral-500" />
                        <span className="text-xs font-bold text-neutral-900">Recognition Citation Presets</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          {
                            label: isPanther ? "Panthar Internship" : "Valuable Contributions",
                            text: isPanther
                              ? DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION
                              : DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION,
                          },
                          {
                            label: "Completion",
                            text: "In recognition of the successful completion of the internship program. For demonstrating exceptional dedication, diligence, and commendable technical acumen throughout the tenure.",
                          },
                          {
                            label: "Exemplary",
                            text: "In special recognition of outstanding performance, exemplary initiative, and dedication toward achieving excellence in core engineering deliverables.",
                          },
                          {
                            label: "Leadership",
                            text: "In grateful appreciation for your dedicated service, positive attitude, and impactful leadership in driving technical milestones and organizational success.",
                          },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => handleChange("certificateDescription", preset.text)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                              formData.certificateDescription === preset.text
                                ? isPanther
                                  ? "bg-[#FFA400]/20 border-[#FFA400] text-amber-950 font-bold"
                                  : "bg-neutral-900 text-white border-neutral-900 font-bold"
                                : "bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <textarea
                        rows={4}
                        value={
                          formData.certificateDescription ??
                          (isPanther
                            ? DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION
                            : DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION)
                        }
                        onChange={(e) => handleChange("certificateDescription", e.target.value)}
                        placeholder="Enter appreciation or citation text here..."
                        className="w-full bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl p-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium leading-relaxed resize-y shadow-2xs transition-all"
                      />
                    </div>
                  </div>
                ) : (
                  /* 3. PDF FORM MODE (Standard Official Fields) */
                  <div className="space-y-3.5">
                    {/* Section 1: Candidate & Contact Details */}
                    <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3.5 shadow-2xs">
                      <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-neutral-500" />
                          <h5 className="text-xs font-bold text-neutral-900">
                            Candidate & Contact Details
                          </h5>
                        </div>
                        <span className="text-[10px] text-neutral-400 font-medium">Personal Information</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Candidate Full Name <span className="text-amber-600 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            value={formData.candidateName}
                            onChange={(e) => handleChange("candidateName", e.target.value)}
                            placeholder="e.g. Vikramaditya Sharma"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Candidate Email <span className="text-amber-600 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="email"
                            value={formData.candidateEmail}
                            onChange={(e) => handleChange("candidateEmail", e.target.value)}
                            placeholder="vikram@example.com"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            value={formData.candidatePhone}
                            onChange={(e) => handleChange("candidatePhone", e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Permanent / Residential Address
                          </label>
                          <input
                            type="text"
                            value={formData.candidateAddress}
                            onChange={(e) => handleChange("candidateAddress", e.target.value)}
                            placeholder="Flat 402, Cyber Heights, Sector 62, Noida, UP - 201301"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Role & Employment Terms */}
                    <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3.5 shadow-2xs">
                      <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-3.5 h-3.5 text-neutral-500" />
                          <h5 className="text-xs font-bold text-neutral-900">
                            Role & Employment Terms
                          </h5>
                        </div>
                        <span className="text-[10px] text-neutral-400 font-medium">Position & Agreement</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Designation / Role Title <span className="text-amber-600 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            value={formData.role}
                            onChange={(e) => handleChange("role", e.target.value)}
                            placeholder="e.g. Senior Full-Stack Engineer"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Department
                          </label>
                          <input
                            type="text"
                            value={formData.department}
                            onChange={(e) => handleChange("department", e.target.value)}
                            placeholder="e.g. Engineering & Product"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Joining / Effective Date <span className="text-amber-600 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="date"
                            value={formData.joiningDate}
                            onChange={(e) => handleChange("joiningDate", e.target.value)}
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Work Location
                          </label>
                          <input
                            type="text"
                            value={formData.workLocation}
                            onChange={(e) => handleChange("workLocation", e.target.value)}
                            placeholder="e.g. On-site / Hybrid / Noida HQ"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Probation Period
                          </label>
                          <input
                            type="text"
                            value={formData.probationPeriod || ""}
                            onChange={(e) => handleChange("probationPeriod", e.target.value)}
                            placeholder="e.g. 3 Months"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-800 block mb-1">
                            Notice Period
                          </label>
                          <input
                            type="text"
                            value={formData.noticePeriod || ""}
                            onChange={(e) => handleChange("noticePeriod", e.target.value)}
                            placeholder="e.g. 30 Days"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl px-3 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 font-medium transition-all shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Conditional Financial & Compensation Terms */}
                    {formData.type === "POLICY_LETTER" && (
                      <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-3.5 h-3.5 text-neutral-500" />
                            <h5 className="text-xs font-bold text-neutral-900">
                              Travel Allowance (TA) Rate
                            </h5>
                          </div>
                          <span className="text-[10px] text-neutral-400 font-semibold uppercase">Daily Rate (₹)</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3.5 top-2.5 text-neutral-400 font-bold text-xs sm:text-sm">₹</span>
                          <input
                            type="number"
                            value={formData.taRatePerDay ?? 100}
                            onChange={(e) => handleChange("taRatePerDay", Number(e.target.value))}
                            placeholder="100"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl pl-8 pr-3 text-xs sm:text-sm text-neutral-900 font-semibold transition-all shadow-2xs"
                          />
                        </div>
                      </div>
                    )}

                    {(formData.type === "INTERNSHIP_OFFER" || formData.type === "INTERNSHIP_LETTER") && (
                      <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-3.5 h-3.5 text-neutral-500" />
                            <h5 className="text-xs font-bold text-neutral-900">
                              Internship Compensation Structure
                            </h5>
                          </div>
                          <span className="text-[10px] text-neutral-400 font-semibold uppercase">Clause 3</span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-neutral-100 p-1 rounded-xl">
                          {[
                            { id: "unpaid", label: "Unpaid" },
                            { id: "ta", label: "Travel (TA)" },
                            { id: "stipend", label: "Stipend" },
                            { id: "custom", label: "Custom" },
                          ].map((mode) => {
                            const currentMode =
                              formData.compensationType ||
                              (formData.taRatePerDay && Number(formData.taRatePerDay) > 0
                                ? "ta"
                                : formData.stipendMonthly && Number(formData.stipendMonthly) > 0
                                ? "stipend"
                                : "unpaid");
                            const isActive = currentMode === mode.id;
                            return (
                              <button
                                key={mode.id}
                                type="button"
                                onClick={() => handleChange("compensationType", mode.id)}
                                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                  isActive
                                    ? isPanther
                                      ? "bg-[#FFA400] text-black font-bold shadow-xs"
                                      : "bg-neutral-900 text-white shadow-xs"
                                    : "text-neutral-600 hover:text-neutral-900 hover:bg-white/60"
                                }`}
                              >
                                {mode.label}
                              </button>
                            );
                          })}
                        </div>

                        {((formData.compensationType || (formData.taRatePerDay && Number(formData.taRatePerDay) > 0 ? "ta" : formData.stipendMonthly && Number(formData.stipendMonthly) > 0 ? "stipend" : "unpaid")) === "unpaid") && (
                          <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-200/80">
                            Renders as: <span className="font-semibold text-neutral-900">&quot;• The first {formData.probationPeriod || "3 months"} of your internship will be unpaid.&quot;</span>
                          </p>
                        )}

                        {((formData.compensationType || (formData.taRatePerDay && Number(formData.taRatePerDay) > 0 ? "ta" : formData.stipendMonthly && Number(formData.stipendMonthly) > 0 ? "stipend" : "unpaid")) === "ta") && (
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-neutral-800 block">
                              Daily Travel Allowance (TA) Rate
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-2.5 text-neutral-400 font-bold text-xs sm:text-sm">₹</span>
                              <input
                                type="number"
                                value={formData.taRatePerDay ?? 150}
                                onChange={(e) => handleChange("taRatePerDay", Number(e.target.value))}
                                placeholder="150"
                                className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl pl-8 pr-3 text-xs sm:text-sm text-neutral-900 font-semibold transition-all shadow-2xs"
                              />
                            </div>
                          </div>
                        )}

                        {((formData.compensationType || (formData.taRatePerDay && Number(formData.taRatePerDay) > 0 ? "ta" : formData.stipendMonthly && Number(formData.stipendMonthly) > 0 ? "stipend" : "unpaid")) === "stipend") && (
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-neutral-800 block">
                              Monthly Stipend Amount
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-2.5 text-neutral-400 font-bold text-xs sm:text-sm">₹</span>
                              <input
                                type="number"
                                value={formData.stipendMonthly ?? 8000}
                                onChange={(e) => handleChange("stipendMonthly", Number(e.target.value))}
                                placeholder="8000"
                                className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl pl-8 pr-3 text-xs sm:text-sm text-neutral-900 font-semibold transition-all shadow-2xs"
                              />
                            </div>
                          </div>
                        )}

                        {((formData.compensationType || (formData.taRatePerDay && Number(formData.taRatePerDay) > 0 ? "ta" : formData.stipendMonthly && Number(formData.stipendMonthly) > 0 ? "stipend" : "unpaid")) === "custom") && (
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-neutral-800 block">
                              Custom Compensation Clause Text
                            </label>
                            <textarea
                              rows={2}
                              value={formData.compensationCustomText || ""}
                              onChange={(e) => handleChange("compensationCustomText", e.target.value)}
                              placeholder="The first three months of your internship will be..."
                              className="w-full bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl p-3 text-xs sm:text-sm text-neutral-900 font-medium transition-all shadow-2xs"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {isMonthlyStipend && (
                      <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-3.5 h-3.5 text-neutral-500" />
                            <h5 className="text-xs font-bold text-neutral-900">
                              Monthly Fee / Stipend
                            </h5>
                          </div>
                          <span className="text-[10px] text-neutral-400 font-semibold uppercase">INR (₹)</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3.5 top-2.5 text-neutral-400 font-bold text-xs sm:text-sm">₹</span>
                          <input
                            type="number"
                            value={formData.stipendMonthly || ""}
                            onChange={(e) => handleChange("stipendMonthly", Number(e.target.value))}
                            placeholder="30000"
                            className="w-full h-9 sm:h-10 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-black focus:ring-1 focus:ring-black/10 rounded-xl pl-8 pr-3 text-xs sm:text-sm text-neutral-900 font-semibold transition-all shadow-2xs"
                          />
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>
            </div>
        )}

      </div>

        {/* 3. Bottom Stepper Navigation Controls */}
        <div className="pt-2.5 mt-2 border-t border-black/10 flex items-center justify-end shrink-0">
          {currentStep === 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
                isPanther
                  ? "bg-[#FFA400] text-black hover:bg-[#ff9500] shadow-amber-500/20"
                  : "bg-black text-white hover:bg-neutral-800"
              }`}
            >
              <span>Next: Editor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {onSaveDraft && (
                <button
                  type="button"
                  onClick={onSaveDraft}
                  disabled={isSaving}
                  className="px-3.5 py-1.5 rounded-full border border-black/15 text-xs font-semibold text-black/70 hover:text-black hover:bg-black/5 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Draft"}
                </button>
              )}
              <button
                type="button"
                onClick={onGeneratePdf}
                disabled={!isAllComplete}
                className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
                  !isAllComplete
                    ? "bg-black/15 text-black/40 cursor-not-allowed"
                    : isPanther
                    ? "bg-[#FFA400] text-black hover:bg-[#ff9500] shadow-amber-500/20"
                    : "bg-black text-white hover:bg-neutral-800"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate PDF</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DIV 2: PERMANENT LIVE DOCUMENT PREVIEW (Right ~56% across Steps 1, 2, 3)   */}
      {/* ========================================================================= */}
      <div className={`w-full lg:w-[56%] xl:w-[58%] flex-col h-full min-h-0 overflow-hidden bg-[#e5e7eb]/40 border border-black/10 rounded-2xl sm:rounded-3xl shadow-inner relative ${
        isDiv2VisibleOnMobile ? "flex" : "hidden lg:flex"
      }`}>
        {/* Document Content Canvas */}
        <div className="flex-1 min-h-0 overflow-hidden relative flex flex-col">
          {currentStep === 2 && writingMode === "scratch-writing" ? (
            <div className="w-full h-full min-h-0 flex flex-col overflow-hidden">
              <TiptapEditor
                content={formData.customBodyContent || ""}
                onChange={(html) => handleChange("customBodyContent", html)}
                fontSize={formData.customFontSize || 11}
                onFontSizeChange={(size) => handleChange("customFontSize", size)}
                isPanther={isPanther}
              />
            </div>
          ) : (
            <DocumentPreview
              documentData={formData}
              companyConfig={activeCompanyConfig}
              previewId="editor-live-document-preview"
            />
          )}
        </div>

        {/* Small-Screen Bottom Action Controls for Div 2 (< lg only) */}
        <div className="lg:hidden p-2.5 bg-white border-t border-neutral-200/80 flex items-center justify-end shrink-0">
          {currentStep === 1 ? (
            <button
              type="button"
              onClick={() => {
                setCurrentStep(2);
                setMobileTab("primary");
              }}
              className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
                isPanther
                  ? "bg-[#FFA400] text-black hover:bg-[#ff9500] shadow-amber-500/20"
                  : "bg-neutral-900 text-white hover:bg-black"
              }`}
            >
              <span>Next: Editor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {onSaveDraft && (
                <button
                  type="button"
                  onClick={onSaveDraft}
                  disabled={isSaving}
                  className="px-3 py-1.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-700 hover:text-black hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Draft"}
                </button>
              )}
              <button
                type="button"
                onClick={onGeneratePdf}
                disabled={!isAllComplete}
                className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
                  !isAllComplete
                    ? "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                    : isPanther
                    ? "bg-[#FFA400] text-black hover:bg-[#ff9500] shadow-amber-500/20"
                    : "bg-neutral-900 text-white hover:bg-black"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate PDF</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
