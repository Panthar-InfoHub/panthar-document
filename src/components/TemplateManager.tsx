"use client";

import React, { useState, useEffect } from "react";
import { CustomTemplateData, DocumentType } from "@/types/document";
import {
  Upload,
  Plus,
  Trash2,
  FileText,
  CheckCircle,
  Copy,
  ChevronDown,
  ChevronUp,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Award,
  TrendingUp,
  FileCode,
  ArrowRight,
  Sparkles,
  Info,
} from "lucide-react";

interface TemplateManagerProps {
  onSelectTemplate: (template: CustomTemplateData) => void;
}

const TEMPLATE_TYPE_ICONS: Record<string, React.ReactNode> = {
  OFFER_LETTER: <Briefcase className="w-4 h-4" />,
  INTERNSHIP_LETTER: <GraduationCap className="w-4 h-4" />,
  NDA: <ShieldCheck className="w-4 h-4" />,
  EXPERIENCE_LETTER: <Award className="w-4 h-4" />,
  PROMOTION_LETTER: <TrendingUp className="w-4 h-4" />,
  CUSTOM: <FileCode className="w-4 h-4" />,
};

const VARIABLE_TAGS = [
  "{{candidate_name}}",
  "{{role}}",
  "{{department}}",
  "{{annual_ctc}}",
  "{{joining_date}}",
  "{{work_location}}",
  "{{company_name}}",
  "{{notice_period}}",
];

export const TemplateManager: React.FC<TemplateManagerProps> = ({
  onSelectTemplate,
}) => {
  const [templates, setTemplates] = useState<CustomTemplateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);

  // New Template Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<DocumentType>("OFFER_LETTER");
  const [newDescription, setNewDescription] = useState("");
  const [newClauses, setNewClauses] = useState<string[]>([
    "Probation & Notice: 3 months probation period applies with 30 days notice period.",
    "Confidentiality: You agree to keep all company technical data, code, and customer records strictly confidential.",
  ]);
  const [newSampleNotes, setNewSampleNotes] = useState(
    "Please review and sign this agreement within 5 working days."
  );

  // Fetch templates from API
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/templates");
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const json = await res.json();
          if (json.success && json.data) {
            setTemplates(json.data);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load templates:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Handle file drop/upload (.txt, .md, .json)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!newTitle) {
      setNewTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      if (file.name.endsWith(".json")) {
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            setNewClauses(parsed.map(String));
          } else if (parsed.clauses && Array.isArray(parsed.clauses)) {
            setNewClauses(parsed.clauses.map(String));
            if (parsed.title) setNewTitle(parsed.title);
            if (parsed.type) setNewType(parsed.type);
            if (parsed.description) setNewDescription(parsed.description);
          }
          return;
        } catch {
          // fallback to text splitting
        }
      }

      // Split raw text by double line breaks or numbered paragraphs
      const paragraphs = text
        .split(/\n\s*\n|\r\n\s*\r\n/)
        .map((p) => p.trim())
        .filter((p) => p.length > 10);

      if (paragraphs.length > 0) {
        setNewClauses(paragraphs);
      }
    };
    reader.readAsText(file);
  };

  // Add / Remove clause in modal
  const handleAddClause = () => {
    setNewClauses((prev) => [...prev, ""]);
  };

  const handleUpdateClause = (idx: number, val: string) => {
    setNewClauses((prev) => {
      const copy = [...prev];
      copy[idx] = val;
      return copy;
    });
  };

  const handleRemoveClause = (idx: number) => {
    setNewClauses((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleInsertVariable = (variable: string) => {
    setNewClauses((prev) => {
      if (prev.length === 0) return [variable];
      const copy = [...prev];
      copy[copy.length - 1] = `${copy[copy.length - 1]} ${variable}`.trim();
      return copy;
    });
  };

  // Save new custom template to database
  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert("Please provide a template title.");
      return;
    }
    const filteredClauses = newClauses.map((c) => c.trim()).filter(Boolean);
    if (filteredClauses.length === 0) {
      alert("Please add at least one clause.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          type: newType,
          description: newDescription.trim(),
          clauses: filteredClauses,
          sampleNotes: newSampleNotes.trim(),
        }),
      });

      const ct = res.headers.get("content-type");
      const json = ct && ct.includes("application/json") ? await res.json() : null;
      if (!json || !json.success) {
        alert(json?.error || "Failed to save template.");
        setIsSubmitting(false);
        return;
      }

      // Prepend newly saved template to list
      setTemplates((prev) => [json.data, ...prev]);
      setIsModalOpen(false);
      resetModalForm();
    } catch (err: any) {
      alert("Failed to save template: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTemplate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this custom template?")) return;

    try {
      const res = await fetch(`/api/templates/${id}`, { method: "DELETE" });
      const ct = res.headers.get("content-type");
      const json = ct && ct.includes("application/json") ? await res.json() : null;
      if (json && json.success) {
        setTemplates((prev) => prev.filter((t) => t.id !== id));
      } else {
        alert(json?.error || "Could not delete template.");
      }
    } catch (err) {
      alert("Network error deleting template.");
    }
  };

  const resetModalForm = () => {
    setNewTitle("");
    setNewType("OFFER_LETTER");
    setNewDescription("");
    setNewClauses([
      "Probation & Notice: 3 months probation period applies with 30 days notice period.",
      "Confidentiality: You agree to keep all company technical data, code, and customer records strictly confidential.",
    ]);
    setNewSampleNotes("Please review and sign this agreement within 5 working days.");
  };

  const filteredTemplates = templates.filter((t) => {
    if (selectedCategory === "ALL") return true;
    return t.type === selectedCategory;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#fbfbfb] text-black">
      {/* Top Banner & Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-black/10 shadow-xs mb-6 shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-black shadow-[0_0_8px_rgba(0,0,0,0.3)] animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-black/50 font-bold">
              Legal Repository
            </span>
          </div>
          <h1 className="text-xl font-bold font-syne text-black">
            Template & Agreement Library
          </h1>
          <p className="text-xs text-black/60 font-medium mt-0.5">
            Upload custom company agreements, edit standard clauses, and instantiate them directly in the studio.
          </p>
        </div>

        {/* Upload Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="group inline-flex items-center justify-between gap-3 rounded-full bg-black pl-5 pr-2 py-2 text-xs font-semibold text-white transition-all hover:bg-neutral-800 active:scale-[0.98] shadow-md shadow-black/10 shrink-0"
        >
          <span>Upload New Template</span>
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-105">
            <Plus className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 shrink-0 select-none">
        {[
          { label: "All Templates", val: "ALL" },
          { label: "Offer Letters", val: "OFFER_LETTER" },
          { label: "NDAs", val: "NDA" },
          { label: "Internships", val: "INTERNSHIP_LETTER" },
          { label: "Promotions", val: "PROMOTION_LETTER" },
          { label: "Custom Agreements", val: "CUSTOM" },
        ].map((cat) => (
          <button
            key={cat.val}
            onClick={() => setSelectedCategory(cat.val)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedCategory === cat.val
                ? "bg-black text-white border-black shadow-xs"
                : "bg-white text-black/70 border-black/10 hover:border-black/30 hover:text-black"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="flex-1 overflow-y-auto pr-1 pb-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-black/50 space-y-3">
            <div className="w-8 h-8 border-3 border-black/20 border-t-black rounded-full animate-spin" />
            <p className="text-xs font-semibold">Loading templates...</p>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-black/10 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center mx-auto text-black">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-black font-syne">No Templates Found</h3>
              <p className="text-xs text-black/60 mt-1 max-w-md mx-auto">
                No templates found in this category. Click "Upload New Template" to upload your company's own customized agreement.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tmpl) => {
              const isExpanded = expandedTemplateId === tmpl.id;
              return (
                <div
                  key={tmpl.id}
                  className="bg-white rounded-3xl border border-black/10 p-5 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-black/25 transition-all group"
                >
                  <div>
                    {/* Top Meta Header */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center shadow-xs">
                          {TEMPLATE_TYPE_ICONS[tmpl.type] || <FileText className="w-4 h-4" />}
                        </div>
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-black/50">
                          {tmpl.type.replace(/_/g, " ")}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {tmpl.isDefault ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono uppercase font-bold bg-black/5 text-black border border-black/10">
                            Standard
                          </span>
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono uppercase font-bold bg-black text-white">
                              Custom
                            </span>
                            <button
                              onClick={(e) => handleDeleteTemplate(tmpl.id, e)}
                              className="p-1 rounded-full text-black/30 hover:text-red-600 hover:bg-black/5 transition-colors"
                              title="Delete template"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-sm font-bold text-black font-syne line-clamp-1 mb-1">
                      {tmpl.title}
                    </h3>
                    <p className="text-xs text-black/60 line-clamp-2 leading-relaxed mb-4">
                      {tmpl.description || "Official legal agreement terms ready for deployment."}
                    </p>

                    {/* Clauses Summary / Preview */}
                    <div className="bg-[#fafafa] rounded-2xl p-3 border border-black/5 mb-4">
                      <div className="flex justify-between items-center text-[11px] text-black/60 font-bold mb-1">
                        <span>Includes {tmpl.clauses.length} Legal Clauses</span>
                        <button
                          onClick={() => setExpandedTemplateId(isExpanded ? null : tmpl.id)}
                          className="flex items-center gap-1 text-black hover:underline"
                        >
                          <span>{isExpanded ? "Hide" : "Preview"}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-black/10 space-y-2 max-h-48 overflow-y-auto">
                          {tmpl.clauses.map((clause, idx) => (
                            <div key={idx} className="text-[11px] text-black/80 flex items-start gap-1.5 leading-snug">
                              <span className="font-mono text-black/40 font-bold">{idx + 1}.</span>
                              <span>{clause}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Action CTA */}
                  <div className="pt-2">
                    <button
                      onClick={() => onSelectTemplate(tmpl)}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-semibold bg-black text-white hover:bg-neutral-800 transition-all shadow-xs active:scale-[0.98]"
                    >
                      <span>Use In Document Studio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload & Create New Template Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-black/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex justify-between items-center p-5 border-b border-black/10 bg-[#fafafa]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-black text-white rounded-xl shadow-xs">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-black font-syne">
                    Upload & Configure Custom Template
                  </h3>
                  <p className="text-xs text-black/60 font-medium">
                    Upload an agreement file or configure custom legal clauses
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-black/50 hover:text-black p-2 rounded-xl hover:bg-black/5 transition-all text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveTemplate} className="p-6 overflow-y-auto space-y-5 text-black flex-1 bg-white">
              {/* File Dropzone */}
              <div className="border border-dashed border-black/25 rounded-2xl p-4 bg-[#fafafa] hover:bg-black/[0.02] flex flex-col items-center justify-center text-center transition-all cursor-pointer relative">
                <input
                  type="file"
                  accept=".txt,.md,.json"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="w-6 h-6 text-black/50 mb-1.5" />
                <p className="text-xs font-bold text-black">
                  Click or drag & drop template file here
                </p>
                <p className="text-[10px] text-black/50 mt-0.5">
                  Accepts .txt, .md, or .json with auto-clause extraction
                </p>
              </div>

              {/* Title & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-black/70 block mb-1.5">
                    Template Title *
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Senior Tech Lead Offer Letter"
                    className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-black/70 block mb-1.5">
                    Document Category *
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as DocumentType)}
                    className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white font-semibold transition-all"
                  >
                    <option value="OFFER_LETTER">Employment Offer Letter</option>
                    <option value="NDA">Non-Disclosure Agreement (NDA)</option>
                    <option value="INTERNSHIP_LETTER">Internship Offer Letter</option>
                    <option value="EXPERIENCE_LETTER">Experience & Relieving</option>
                    <option value="PROMOTION_LETTER">Promotion & Revision</option>
                    <option value="CUSTOM">Custom Legal Agreement</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-black/70 block mb-1.5">
                  Description / Purpose
                </label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="e.g. Standard NDA with 5-year confidentiality obligation"
                  className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              {/* Variables Quick Tags */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] text-black/60 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-black" />
                  <span>Insert Dynamic Placeholder Tags:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {VARIABLE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleInsertVariable(tag)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-black/5 hover:bg-black hover:text-white border border-black/10 transition-all font-semibold"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clauses Builder */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-black/70">
                    Agreement Clauses ({newClauses.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddClause}
                    className="flex items-center gap-1 text-xs text-black font-semibold hover:bg-black/5 px-3 py-1 rounded-full border border-black/15 transition-all"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Clause</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {newClauses.map((clause, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <span className="text-xs font-mono font-bold text-black/40 mt-2.5 w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <textarea
                        rows={2}
                        value={clause}
                        onChange={(e) => handleUpdateClause(idx, e.target.value)}
                        placeholder={`Enter Clause ${idx + 1}...`}
                        className="flex-1 bg-[#fbfbfb] border border-black/15 rounded-xl p-2.5 text-xs text-black focus:outline-none focus:border-black focus:bg-white transition-all"
                      />
                      {newClauses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveClause(idx)}
                          className="p-2 text-black/40 hover:text-red-600 rounded-lg hover:bg-black/5 mt-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Sample Notes */}
              <div>
                <label className="text-xs font-semibold text-black/70 block mb-1.5">
                  Acceptance Notes / Next Steps
                </label>
                <input
                  type="text"
                  value={newSampleNotes}
                  onChange={(e) => setNewSampleNotes(e.target.value)}
                  placeholder="e.g. Please sign and return the duplicate copy within 5 days."
                  className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center pt-4 border-t border-black/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-black/70 hover:text-black hover:bg-black/5 rounded-full transition-all border border-black/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group inline-flex items-center justify-between gap-3 rounded-full bg-black pl-5 pr-2 py-2 text-xs font-semibold text-white transition-all hover:bg-neutral-800 active:scale-[0.98] shadow-md shadow-black/10 disabled:opacity-50"
                >
                  <span>{isSubmitting ? "Saving..." : "Save Template to Library"}</span>
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-105">
                    <CheckCircle className="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
