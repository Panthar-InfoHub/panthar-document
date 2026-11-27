"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CompanyConfig } from "@/types/document";
import { Menu, LogOut, PanelLeftClose, PanelLeft } from "lucide-react";

interface MemberSession {
  name: string;
  email: string;
  role: string;
  designation: string;
  avatarInitials: string;
}

interface HeaderProps {
  companyConfig?: CompanyConfig;
  selectedCompanyKey: "kavach" | "panther";
  onSwitchCompany: (key: "kavach" | "panther") => void;
  onOpenSettings?: () => void;
  onOpenBulkGenerator?: () => void;
  onDownloadPdf?: () => void;
  onPreviewPdf?: () => void;
  onToggleMobileMenu?: () => void;
  isDesktopSidebarOpen?: boolean;
  onToggleDesktopSidebar?: () => void;
  onPrint?: () => void;
  onSaveToHistory?: () => void;
  isSaving?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCompanyKey,
  onSwitchCompany,
  onToggleMobileMenu,
  isDesktopSidebarOpen = true,
  onToggleDesktopSidebar,
}) => {
  const router = useRouter();
  const isPanther = selectedCompanyKey === "panther";
  const [currentMember, setCurrentMember] = useState<MemberSession | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        const ct = res.headers.get("content-type");
        return res.ok && ct && ct.includes("application/json") ? res.json() : null;
      })
      .then((data) => {
        if (data && data.authenticated && data.member) {
          setCurrentMember(data.member);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full h-16 z-50 bg-white/95 backdrop-blur-md border-b border-black/10 px-4 md:px-8 flex items-center justify-between shadow-xs transition-colors duration-300">
      {/* Left: Brand Identity (Only Logo + Company Name, no DocuCraft/Studio, no yellow background) */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Toggle Button for Sidebar (Desktop Collapse/Expand & Mobile Drawer) */}
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined" && window.innerWidth < 768) {
              onToggleMobileMenu?.();
            } else {
              onToggleDesktopSidebar?.();
            }
          }}
          className="p-2 rounded-xl border border-black/10 text-black/70 hover:text-black hover:bg-black/5 transition-all cursor-pointer flex items-center justify-center"
          title={isDesktopSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          aria-label="Toggle Sidebar"
        >
          <span className="md:hidden">
            <Menu className="w-4 h-4" />
          </span>
          <span className="hidden md:inline-flex">
            {isDesktopSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeft className="w-4 h-4" />
            )}
          </span>
        </button>

        <div className="flex items-center gap-3">
          {isPanther ? (
            <div className="flex items-center gap-2.5">
              <img
                src="/panther/panther-logo-transparent.svg"
                alt="Panthar InfoHub"
                className="h-8 md:h-9 w-auto max-w-[120px] object-contain"
              />
              <span className="font-syne text-lg md:text-xl font-bold tracking-tight text-black">
                Panthar InfoHub
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center p-1.5 shadow-xs">
                <img
                  src="/kavachX/kavach-icon.svg"
                  alt="KavachX"
                  className="w-full h-full object-contain brightness-0 invert"
                />
              </div>
              <img
                src="/kavachX/kavach-wordmark.svg"
                alt="KavachX."
                className="h-6 md:h-7 w-auto object-contain"
              />
            </div>
          )}
        </div>
      </div>

      {/* Right: Company Entity Toggle Shifted to Far Right */}
      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        {/* Desktop Toggle Switcher Capsule */}
        <div className="hidden sm:flex items-center bg-[#f4f4f5] p-1 rounded-full border border-black/10 shadow-xs">
          <button
            type="button"
            onClick={() => onSwitchCompany("kavach")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedCompanyKey === "kavach"
                ? "bg-black text-white shadow-xs font-bold"
                : "text-black/60 hover:text-black hover:bg-black/5"
            }`}
          >
            <img
              src="/kavachX/kavach-icon.svg"
              alt="KavachX"
              className={`w-3.5 h-3.5 object-contain ${
                selectedCompanyKey === "kavach" ? "brightness-0 invert" : ""
              }`}
            />
            <span>KavachX</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchCompany("panther")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              selectedCompanyKey === "panther"
                ? "bg-black text-white shadow-xs"
                : "text-black/60 hover:text-black hover:bg-black/5"
            }`}
          >
            <img
              src="/panther/panther-logo-transparent.svg"
              alt=""
              className="w-3.5 h-3.5 object-contain"
            />
            <span>Panthar Infohub</span>
          </button>
        </div>

        {/* Mobile Company Switcher Select */}
        <div className="sm:hidden flex items-center bg-[#f4f4f5] px-2 py-1.5 rounded-full border border-black/10">
          <select
            value={selectedCompanyKey}
            onChange={(e) => onSwitchCompany(e.target.value as "kavach" | "panther")}
            className="text-xs font-bold bg-transparent outline-none text-black cursor-pointer"
          >
            <option value="kavach">KavachX</option>
            <option value="panther">Panthar</option>
          </select>
        </div>

        {/* Member Profile Badge & Sign Out */}
        <div className="flex items-center gap-2 pl-2 border-l border-black/10">
          {currentMember && (
            <div className="hidden lg:flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-black text-[#FFA400] flex items-center justify-center text-[10px] font-bold font-mono shadow-xs">
                {currentMember.avatarInitials}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-black leading-tight truncate max-w-[120px]">
                  {currentMember.name}
                </p>
                <p className="text-[10px] text-black/50 leading-tight truncate max-w-[120px]">
                  {currentMember.designation}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out of Company Portal"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/15 text-xs font-semibold text-black/70 hover:text-black hover:border-black/30 hover:bg-black/5 transition-all cursor-pointer shadow-2xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
