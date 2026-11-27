"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Search, ArrowRight, FileCheck2, Fingerprint } from "lucide-react";

export default function VerificationLookupPage() {
  const [docId, setDocId] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = docId.trim();
    if (clean) {
      router.push(`/verify/${encodeURIComponent(clean)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-white flex flex-col justify-between selection:bg-cyan-500/20">
      <header className="border-b border-white/[0.08] bg-black/40 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20">
              KX
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white block">
                KavachX Official Registry
              </span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest block font-mono">
                Panthar InfoHub Public Ledger
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-16 w-full flex-1 flex flex-col justify-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mx-auto mb-6">
          <ShieldCheck className="w-4 h-4" />
          Public Document & Certificate Registry
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
          Verify Legal Document Authenticity
        </h1>
        <p className="text-sm text-white/50 mb-8 max-w-md mx-auto">
          Enter the Document Number (e.g. KX-DOC-2026-0001) or SHA-256 fingerprint from the letter footer to verify its official issuer record.
        </p>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
              placeholder="e.g. KX-DOC-2026-0001 or SHA-256 hash"
              className="w-full bg-white/[0.04] border border-white/[0.12] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer transition-all"
          >
            Verify <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <FileCheck2 className="w-4 h-4 text-emerald-400 mb-2" />
            <div className="text-xs font-semibold text-white/90">Instant QR Scanning</div>
            <div className="text-[11px] text-white/40 mt-0.5">Scan the QR code on the footer of any Panthar letter</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <Fingerprint className="w-4 h-4 text-cyan-400 mb-2" />
            <div className="text-xs font-semibold text-white/90">Cryptographic Seal</div>
            <div className="text-[11px] text-white/40 mt-0.5">Every letter is stamped with an immutable 256-bit hash</div>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/[0.08] bg-black/60 py-6 text-center text-xs text-white/40">
        <p>© {new Date().getFullYear()} Panthar InfoHub Pvt. Ltd. • IT Act 2000 (§65B) Compliant Registry</p>
      </footer>
    </div>
  );
}

