"use client";

import React, { useState } from "react";
import { DocumentData, DocumentType } from "@/types/document";
import { DOCUMENT_TEMPLATES } from "@/lib/templates";
import { Layers, Download, Plus, Trash2, CheckCircle } from "lucide-react";

interface BulkGeneratorProps {
  onClose: () => void;
  onBatchSave: (docs: DocumentData[]) => void;
}

interface BulkRow {
  id: string;
  candidateName: string;
  candidateEmail: string;
  role: string;
  joiningDate: string;
  annualCtc: number;
}

export const BulkGeneratorModal: React.FC<BulkGeneratorProps> = ({
  onClose,
  onBatchSave,
}) => {
  const [docType, setDocType] = useState<DocumentType>("OFFER_LETTER");
  const [rows, setRows] = useState<BulkRow[]>([
    {
      id: "1",
      candidateName: "Aditya Kumar",
      candidateEmail: "aditya@example.com",
      role: "Frontend Developer",
      joiningDate: "2026-11-01",
      annualCtc: 800000,
    },
    {
      id: "2",
      candidateName: "Priya Sharma",
      candidateEmail: "priya@example.com",
      role: "Product Designer",
      joiningDate: "2026-11-01",
      annualCtc: 1000000,
    },
  ]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        candidateName: "",
        candidateEmail: "",
        role: "Software Engineer",
        joiningDate: new Date().toISOString().split("T")[0],
        annualCtc: 700000,
      },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleRowChange = (id: string, field: keyof BulkRow, val: unknown) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
      if (lines.length < 2) return;

      // Assume header: Candidate Name, Email, Role, Joining Date, Annual CTC
      const parsedRows: BulkRow[] = lines.slice(1).map((line, idx) => {
        const parts = line.split(",");
        return {
          id: String(idx + 1),
          candidateName: parts[0]?.trim() || "",
          candidateEmail: parts[1]?.trim() || "",
          role: parts[2]?.trim() || "Software Engineer",
          joiningDate: parts[3]?.trim() || new Date().toISOString().split("T")[0],
          annualCtc: Number(parts[4]?.trim()) || 600000,
        };
      });

      setRows(parsedRows);
    };
    reader.readAsText(file);
  };

  const handleGenerateBatch = async () => {
    setIsProcessing(true);
    setCompletedCount(0);

    try {
      const validRows = rows.filter((r) => r.candidateName && r.candidateEmail);
      if (validRows.length === 0) {
        alert("Please enter at least one candidate with a valid name and email.");
        setIsProcessing(false);
        return;
      }

      const res = await fetch("/api/documents/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: docType,
          rows: validRows,
        }),
      });

      const ct = res.headers.get("content-type");
      const json = ct && ct.includes("application/json") ? await res.json() : null;
      if (!json || !json.success || !json.documents) {
        alert(json?.error || "Failed to process bulk document generation.");
        setIsProcessing(false);
        return;
      }

      setCompletedCount(json.createdCount || validRows.length);
      onBatchSave(json.documents);

      alert(`Successfully generated and issued ${json.createdCount} ${docType.replace("_", " ")} documents! Invitation emails dispatched.`);
      onClose();
    } catch (err: any) {
      alert("Error occurred during bulk document processing: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-black/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-black/10 bg-[#fafafa]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-black text-white rounded-xl shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-black font-syne">Bulk Document Batch Generator</h3>
              <p className="text-xs text-black/60 font-medium">Generate multiple Offer Letters or NDAs simultaneously</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-black/50 hover:text-black p-2 rounded-xl hover:bg-black/5 transition-all text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-black flex-1 bg-white">
          {/* Document Type Selector & CSV Import */}
          <div className="flex justify-between items-center bg-[#fafafa] p-4 rounded-2xl border border-black/10">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-black/60 block mb-1.5">
                Batch Document Type
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
                className="bg-white border border-black/15 rounded-xl px-3.5 py-2 text-xs text-black focus:outline-none focus:border-black font-semibold shadow-xs"
              >
                <option value="OFFER_LETTER">Offer Letters (Full Time)</option>
                <option value="INTERNSHIP_LETTER">Internship Offer Letters</option>
                <option value="NDA">NDAs (Non-Disclosure Agreements)</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                id="csv-upload"
                className="hidden"
              />
              <label
                htmlFor="csv-upload"
                className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-white hover:bg-black/5 text-black rounded-full text-xs font-semibold border border-black/15 transition-all shadow-xs"
              >
                <Download className="w-4 h-4" />
                Upload CSV File
              </label>
            </div>
          </div>

          {/* Rows Input Table */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-black/60">
                Candidates Queue ({rows.length})
              </span>
              <button
                type="button"
                onClick={handleAddRow}
                className="flex items-center gap-1.5 text-xs text-black hover:bg-black/5 px-3.5 py-1.5 rounded-full border border-black/15 transition-all font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Row
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white shadow-xs">
              <table className="w-full text-left text-xs text-black">
                <thead className="bg-[#fafafa] text-black/60 font-bold uppercase text-[10px] tracking-wider border-b border-black/10">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Candidate Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Joining Date</th>
                    <th className="p-3">Annual CTC (₹)</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {rows.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-black/[0.02]">
                      <td className="p-3 font-mono text-black/40 font-bold">{idx + 1}</td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={r.candidateName}
                          onChange={(e) => handleRowChange(r.id, "candidateName", e.target.value)}
                          placeholder="Candidate Name"
                          className="w-full bg-[#fbfbfb] border border-black/15 rounded-lg px-2.5 py-1 text-xs text-black focus:outline-none focus:border-black focus:bg-white"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="email"
                          value={r.candidateEmail}
                          onChange={(e) => handleRowChange(r.id, "candidateEmail", e.target.value)}
                          placeholder="email@example.com"
                          className="w-full bg-[#fbfbfb] border border-black/15 rounded-lg px-2.5 py-1 text-xs text-black focus:outline-none focus:border-black focus:bg-white"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={r.role}
                          onChange={(e) => handleRowChange(r.id, "role", e.target.value)}
                          placeholder="Software Engineer"
                          className="w-full bg-[#fbfbfb] border border-black/15 rounded-lg px-2.5 py-1 text-xs text-black focus:outline-none focus:border-black focus:bg-white"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="date"
                          value={r.joiningDate}
                          onChange={(e) => handleRowChange(r.id, "joiningDate", e.target.value)}
                          className="bg-[#fbfbfb] border border-black/15 rounded-lg px-2.5 py-1 text-xs text-black focus:outline-none focus:border-black focus:bg-white"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          value={r.annualCtc}
                          onChange={(e) => handleRowChange(r.id, "annualCtc", Number(e.target.value))}
                          className="w-24 bg-[#fbfbfb] border border-black/15 rounded-lg px-2.5 py-1 text-xs text-black focus:outline-none focus:border-black focus:bg-white font-bold"
                        />
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(r.id)}
                          className="text-black/40 hover:text-red-600 p-1 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer controls */}
        <div className="flex justify-between items-center p-5 border-t border-black/10 bg-[#fafafa]">
          <p className="text-xs text-black/60 font-medium">
            {isProcessing ? (
              <span className="text-black font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 animate-spin" />
                Processing {completedCount} of {rows.length}...
              </span>
            ) : (
              `Ready to batch-generate ${rows.length} documents`
            )}
          </p>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-black/70 hover:text-black hover:bg-black/5 rounded-full transition-all border border-black/10"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerateBatch}
              disabled={isProcessing || rows.length === 0}
              className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-black hover:bg-black/85 text-white rounded-full shadow-md shadow-black/10 transition-all disabled:opacity-40 active:scale-[0.98]"
            >
              <Layers className="w-4 h-4" />
              Generate Batch & Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
