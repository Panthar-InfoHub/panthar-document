"use client";

import React, { useState } from "react";
import { CompanyConfig } from "@/types/document";
import { Building2, Upload, Check, RefreshCw } from "lucide-react";
import { DEFAULT_COMPANY_CONFIG, COMPANY_PROFILES } from "@/lib/templates";

interface CompanySettingsProps {
  config: CompanyConfig;
  onSave: (updated: CompanyConfig) => void;
  onClose: () => void;
}

export const CompanySettingsModal: React.FC<CompanySettingsProps> = ({
  config,
  onSave,
  onClose,
}) => {
  const [formData, setFormData] = useState<CompanyConfig>({ ...config });
  const [savedSuccess, setSavedSuccess] = useState(false);

  React.useEffect(() => {
    setFormData({ ...config });
  }, [config]);

  const handleChange = (field: keyof CompanyConfig, val: string) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleFileUpload = (field: "logoUrl" | "signeeSignatureUrl" | "stampUrl", file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleChange(field, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  const handleReset = () => {
    const isPanther =
      config.letterheadStyle === "panther" ||
      Boolean(config.companyName?.toLowerCase().includes("panthar"));
    const freshProfile = isPanther ? COMPANY_PROFILES.panther : COMPANY_PROFILES.kavach;
    setFormData(freshProfile);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-black/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-black/10 bg-[#fafafa]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-black text-white rounded-xl shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-black font-syne">Company Branding & Signatory Settings</h3>
              <p className="text-xs text-black/60 font-medium">Configure logo, official signee, seals, and header info</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-black/50 hover:text-black p-2 rounded-xl hover:bg-black/5 transition-all text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 text-black flex-1 bg-white">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">
                Company Legal Name
              </label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => handleChange("companyName", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">
                Tagline / Subheader
              </label>
              <input
                type="text"
                value={formData.companyTagline}
                onChange={(e) => handleChange("companyTagline", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Logo upload & Signature upload grid */}
          <div className="grid grid-cols-3 gap-4 pt-2">
            {/* Logo */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-black/70 block">Company Logo</label>
              <div className="border border-dashed border-black/20 rounded-2xl p-3 bg-[#fafafa] hover:bg-black/[0.02] flex flex-col items-center justify-center text-center transition-all min-h-[110px]">
                {formData.logoUrl ? (
                  // eslint-disable-next-html-link
                  <img src={formData.logoUrl} alt="Logo" className="h-12 object-contain mb-2" />
                ) : (
                  <Upload className="w-5 h-5 text-black/40 mb-1" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload("logoUrl", e.target.files[0])}
                  className="hidden"
                  id="logo-upload"
                />
                <label
                  htmlFor="logo-upload"
                  className="cursor-pointer text-[11px] text-black hover:underline font-bold"
                >
                  Upload Logo
                </label>
              </div>
            </div>

            {/* Signature */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-black/70 block">Signee Signature</label>
              <div className="border border-dashed border-black/20 rounded-2xl p-3 bg-[#fafafa] hover:bg-black/[0.02] flex flex-col items-center justify-center text-center transition-all min-h-[110px]">
                {formData.signeeSignatureUrl ? (
                  // eslint-disable-next-html-link
                  <img src={formData.signeeSignatureUrl} alt="Signature" className="h-12 object-contain mb-2" />
                ) : (
                  <Upload className="w-5 h-5 text-black/40 mb-1" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    e.target.files?.[0] && handleFileUpload("signeeSignatureUrl", e.target.files[0])
                  }
                  className="hidden"
                  id="sign-upload"
                />
                <label
                  htmlFor="sign-upload"
                  className="cursor-pointer text-[11px] text-black hover:underline font-bold"
                >
                  Upload Signature
                </label>
              </div>
            </div>

            {/* Seal / Stamp */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-black/70 block">Official Seal Stamp</label>
              <div className="border border-dashed border-black/20 rounded-2xl p-3 bg-[#fafafa] hover:bg-black/[0.02] flex flex-col items-center justify-center text-center transition-all min-h-[110px]">
                {formData.stampUrl ? (
                  // eslint-disable-next-html-link
                  <img src={formData.stampUrl} alt="Stamp" className="h-12 object-contain mb-2" />
                ) : (
                  <Upload className="w-5 h-5 text-black/40 mb-1" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload("stampUrl", e.target.files[0])}
                  className="hidden"
                  id="stamp-upload"
                />
                <label
                  htmlFor="stamp-upload"
                  className="cursor-pointer text-[11px] text-black hover:underline font-bold"
                >
                  Upload Seal
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">
                Authorized Signee Name
              </label>
              <input
                type="text"
                value={formData.signeeName}
                onChange={(e) => handleChange("signeeName", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">
                Signee Job Title
              </label>
              <input
                type="text"
                value={formData.signeeTitle}
                onChange={(e) => handleChange("signeeTitle", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-black/70 block mb-1.5">
              Company Address
            </label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => handleChange("address", e.target.value)}
              className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">Official Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-black/70 block mb-1.5">Website URL</label>
              <input
                type="text"
                value={formData.website}
                onChange={(e) => handleChange("website", e.target.value)}
                className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-black/70 block mb-1.5">
              CIN / Registration Number
            </label>
            <input
              type="text"
              value={formData.registrationNo}
              onChange={(e) => handleChange("registrationNo", e.target.value)}
              className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-3.5 py-2 text-sm text-black focus:outline-none focus:border-black focus:bg-white transition-all"
            />
          </div>

          {/* Footer controls */}
          <div className="flex justify-between items-center pt-4 border-t border-black/10">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs text-black/60 hover:text-black px-3.5 py-2 rounded-full hover:bg-black/5 transition-all font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-black/70 hover:text-black hover:bg-black/5 rounded-full transition-all border border-black/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-black hover:bg-black/85 text-white rounded-full transition-all shadow-md shadow-black/10 active:scale-[0.98]"
              >
                {savedSuccess ? <Check className="w-4 h-4" /> : null}
                {savedSuccess ? "Saved!" : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
