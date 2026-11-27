"use client";

import React, { useState } from "react";
import { DocumentData } from "@/types/document";
import { Search, Download, Loader2, Trash2, Edit3, FileText, Calendar, User, Briefcase, ShieldCheck, Mail } from "lucide-react";
import { exportToPdf } from "@/lib/pdfExporter";

interface DocumentHistoryTableProps {
  history: DocumentData[];
  onSelectEdit: (doc: DocumentData) => void;
  onDelete: (id: string) => void;
}

export const DocumentHistoryTable: React.FC<DocumentHistoryTableProps> = ({
  history,
  onSelectEdit,
  onDelete,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);
  const [emailingDocId, setEmailingDocId] = useState<string | null>(null);

  const filtered = history.filter((doc) => {
    const matchesSearch =
      doc.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.docNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      Boolean(doc.customTitle && doc.customTitle.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = filterType === "ALL" || doc.type === filterType || doc.customTitle === filterType;

    return matchesSearch && matchesType;
  });

  const handleDownload = async (doc: DocumentData) => {
    if (downloadingDocId) return;
    setDownloadingDocId(doc.id);
    try {
      onSelectEdit(doc);
      await new Promise((r) => setTimeout(r, 400));
      await exportToPdf("document-paper-preview", `${doc.candidateName.replace(/\s+/g, "_")}_${doc.type}`);
    } finally {
      setDownloadingDocId(null);
    }
  };

  const handleResendEmail = async (doc: DocumentData) => {
    if (!doc.candidateEmail || doc.candidateEmail.endsWith(".local") || !doc.candidateEmail.includes("@")) {
      alert("No valid recipient email address found for this document.");
      return;
    }
    setEmailingDocId(doc.id);
    try {
      const res = await fetch("/api/documents/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: doc.id,
          docNumber: doc.docNumber,
          forceResend: true,
        }),
      });
      const ct = res.headers.get("content-type");
      const data = ct && ct.includes("application/json") ? await res.json() : null;
      if (data && data.success) {
        alert(`Official document successfully emailed to ${doc.candidateEmail}!`);
      } else {
        alert(`Email dispatch response: ${data?.error || "Failed to dispatch email via Resend"}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setEmailingDocId(null);
    }
  };

  return (
    <div className="space-y-6 text-black">
      {/* Top Stat Summary Cards: Crisp White Light Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-black/10 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-black/50 font-bold">Total Issued</p>
            <p className="font-syne text-3xl font-bold text-black mt-1">{history.length}</p>
          </div>
          <div className="p-3 bg-black/5 text-black rounded-2xl border border-black/10">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/10 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-black/50 font-bold">Offer Letters</p>
            <p className="font-syne text-3xl font-bold text-black mt-1">
              {history.filter((d) => d.type === "OFFER_LETTER").length}
            </p>
          </div>
          <div className="p-3 bg-black/5 text-black rounded-2xl border border-black/10">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/10 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-black/50 font-bold">NDAs Sealed</p>
            <p className="font-syne text-3xl font-bold text-black mt-1">
              {history.filter((d) => d.type === "NDA").length}
            </p>
          </div>
          <div className="p-3 bg-black/5 text-black rounded-2xl border border-black/10">
            <User className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/10 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-black/50 font-bold">Internships</p>
            <p className="font-syne text-3xl font-bold text-black mt-1">
              {history.filter((d) => d.type === "INTERNSHIP_LETTER").length}
            </p>
          </div>
          <div className="p-3 bg-black/5 text-black rounded-2xl border border-black/10">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white p-3 rounded-2xl border border-black/10 shadow-xs">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-black/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate name, doc number, role..."
            className="w-full bg-[#f8f8f8] border border-black/10 rounded-full pl-10 pr-4 py-2 text-xs text-black placeholder-black/40 focus:outline-none focus:border-black transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-[11px] font-mono uppercase tracking-wider text-black/50 font-bold">Filter:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-[#f8f8f8] border border-black/10 rounded-full px-4 py-2 text-xs text-black focus:outline-none focus:border-black font-medium"
          >
            <option value="ALL">All Documents</option>
            <option value="OFFER_LETTER">Offer Letters</option>
            <option value="NDA">NDAs</option>
            <option value="INTERNSHIP_LETTER">Internship Letters</option>
            <option value="EXPERIENCE_LETTER">Experience Letters</option>
            <option value="PROMOTION_LETTER">Promotion Letters</option>
          </select>
        </div>
      </div>

      {/* Documents Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-black/10 shadow-xs">
          <FileText className="w-10 h-10 text-black/20 mx-auto mb-3" />
          <h4 className="font-syne text-sm font-bold text-black/80">No Document Records Found</h4>
          <p className="text-xs text-black/50 mt-1">
            {history.length === 0
              ? "Generate your first official document using the Document Studio tab!"
              : "No records match your active search filters."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl bg-white border border-black/10 shadow-xs">
          <table className="w-full text-left text-xs text-black/80">
            <thead className="bg-[#f8f8f8] text-black/60 font-mono text-[10px] uppercase tracking-wider border-b border-black/10">
              <tr>
                <th className="p-4">Ref Number</th>
                <th className="p-4">Candidate</th>
                <th className="p-4">Document Type</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Date Issued</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 bg-transparent">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-black/[0.02] transition-colors">
                  <td className="p-4 font-mono font-bold text-black">{doc.docNumber}</td>
                  <td className="p-4 font-semibold text-black">
                    {doc.candidateName}
                    {doc.candidateEmail &&
                      doc.candidateEmail !== "recipient@document.local" &&
                      doc.candidateEmail !== "recipient@certificate.local" && (
                        <span className="block text-[11px] text-black/50 font-normal">
                          {doc.candidateEmail}
                        </span>
                      )}
                  </td>
                  <td className="p-4">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold bg-black/5 text-black border border-black/10">
                      {doc.customTitle ||
                        (doc.type && (doc.type as string) !== "NONE"
                          ? doc.type.replace(/_/g, " ")
                          : "Custom Document")}
                    </span>
                  </td>
                  <td className="p-4 text-black/70 font-medium">{doc.role && doc.role !== "N/A" ? doc.role : "—"}</td>
                  <td className="p-4 text-black/60 font-mono">{doc.issueDate}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {doc.magicLinkToken && (
                        <button
                          onClick={() => {
                            const url = `${window.location.origin}/sign/${doc.magicLinkToken}`;
                            navigator.clipboard.writeText(url);
                            alert(`Candidate E-Sign link copied to clipboard!\n${url}`);
                          }}
                          className="p-2 text-black hover:bg-black/10 rounded-full transition-all"
                          title="Copy Candidate E-Sign Link"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                        </button>
                      )}
                      <a
                        href={`/verify/${encodeURIComponent(doc.docNumber)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 text-cyan-600 hover:text-cyan-800 hover:bg-cyan-50 rounded-full transition-all inline-flex items-center justify-center"
                        title="View Official Verification Certificate"
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </a>
                      {doc.candidateEmail &&
                        doc.candidateEmail.includes("@") &&
                        !doc.candidateEmail.endsWith(".local") && (
                          <button
                            onClick={() => handleResendEmail(doc)}
                            disabled={emailingDocId === doc.id}
                            className="p-2 text-black hover:bg-black/10 rounded-full transition-all disabled:opacity-50"
                            title={
                              emailingDocId === doc.id
                                ? "Sending Email..."
                                : `Send Email to ${doc.candidateEmail}`
                            }
                          >
                            {emailingDocId === doc.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                            ) : (
                              <Mail className="w-4 h-4 text-black hover:text-amber-600" />
                            )}
                          </button>
                        )}
                      <button
                        onClick={() => onSelectEdit(doc)}
                        className="p-2 text-black hover:bg-black/10 rounded-full transition-all"
                        title="Load into Editor"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(doc)}
                        disabled={downloadingDocId === doc.id}
                        className="p-2 text-black hover:bg-black/10 rounded-full transition-all disabled:opacity-50"
                        title={downloadingDocId === doc.id ? "Downloading PDF..." : "Download PDF"}
                      >
                        {downloadingDocId === doc.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-black" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => onDelete(doc.id)}
                        className="p-2 text-black/40 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
