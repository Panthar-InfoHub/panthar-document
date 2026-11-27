"use client";

import React from "react";
import {
  FileText,
  History,
  FileCode,
  Settings,
  UploadCloud,
  X,
  RefreshCw,
  PanelLeftClose,
} from "lucide-react";

export type ActiveView = "generator" | "history" | "templates";

interface SidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  historyCount: number;
  isPanther?: boolean;
  onOpenSettings?: () => void;
  onOpenBulkGenerator?: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  isDesktopOpen?: boolean;
  onToggleDesktop?: () => void;
  onNewDocument?: () => void;
  currentDocType?: string;
  currentDocNumber?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  historyCount,
  isPanther = false,
  onOpenSettings,
  onOpenBulkGenerator,
  isOpenMobile = false,
  onCloseMobile,
  isDesktopOpen = true,
  onToggleDesktop,
  onNewDocument,
  currentDocType,
  currentDocNumber,
}) => {
  const activeClass = isPanther
    ? "bg-black text-[#FFA400] border border-amber-500/30 shadow-md shadow-amber-500/10"
    : "bg-black text-white shadow-md shadow-black/10";

  const inactiveClass =
    "text-black/70 hover:text-black hover:bg-black/5 border border-transparent";

  const toolButtonClass = isPanther
    ? "text-black/70 hover:text-black hover:bg-amber-500/10 hover:border-amber-500/20"
    : "text-black/70 hover:text-black hover:bg-black/5 hover:border-black/10";

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-4 select-none overflow-y-auto">
      <div className="space-y-4">
        {/* Mobile Header Close Button */}
        <div className="flex md:hidden items-center justify-between pb-3 border-b border-black/10">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isPanther ? "bg-[#FFA400]" : "bg-black"
              }`}
            />
            <span className="font-syne font-bold text-sm text-black">
              Navigation Menu
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-black/60 hover:text-black hover:bg-black/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Studio Status & Active Document Card */}
        <div
          className={`p-3 rounded-2xl border transition-all ${
            isPanther
              ? "bg-amber-500/[0.06] border-amber-500/20"
              : "bg-black/[0.03] border-black/10"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isPanther
                    ? "bg-[#FFA400] shadow-[0_0_8px_#FFA400]"
                    : "bg-black shadow-[0_0_8px_rgba(0,0,0,0.3)]"
                }`}
              />
              <span className="text-xs font-bold text-black font-syne">
                {isPanther ? "Panthar Infohub " : "KavachX."}
              </span>
            </div>
            {onToggleDesktop && (
              <button
                type="button"
                onClick={onToggleDesktop}
                className="hidden md:flex p-1 rounded-lg text-black/40 hover:text-black hover:bg-black/5 transition-colors cursor-pointer"
                title="Collapse Sidebar"
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {currentDocType && (
            <div className="flex items-center justify-between pt-1">
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  isPanther ? "bg-[#FFA400]/15 text-[#B87000]" : "bg-black/5 text-black/70"
                }`}
              >
                {currentDocType.replace(/_/g, " ")}
              </span>
              {currentDocNumber && (
                <span className="text-[10px] font-mono font-semibold text-black/50 truncate max-w-[105px]">
                  {currentDocNumber}
                </span>
              )}
            </div>
          )}

          {/* Database stats */}
          <div className="mt-2.5 pt-2 border-t border-black/5 flex items-center justify-between text-[11px] text-black/60">
            <div className="flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Database</span>
            </div>
            <span className="font-mono font-bold text-black">
              {historyCount} issued {historyCount === 1 ? "doc" : "docs"}
            </span>
          </div>
        </div>

        {/* New Draft Button */}
        {onNewDocument && (
          <button
            type="button"
            onClick={() => {
              onNewDocument();
              setActiveView("generator");
              onCloseMobile?.();
            }}
            className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all shadow-xs active:scale-[0.98] cursor-pointer ${
              isPanther
                ? "bg-[#FFA400] text-black font-bold border-amber-500/30 hover:bg-[#ff9500] shadow-amber-500/10"
                : "bg-black text-white hover:bg-black/90 border-black shadow-black/10"
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Draft</span>
          </button>
        )}

        {/* Section 1: Main Workspace Navigation */}
        <div className="space-y-1.5">
          <p className="text-[10px] uppercase font-mono tracking-widest text-black/40 px-3 mb-2 font-bold">
            Workspace
          </p>
          <div className="bg-black/[0.03] p-1.5 rounded-2xl border border-black/5 space-y-1">
            <button
              onClick={() => {
                setActiveView("generator");
                onCloseMobile?.();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeView === "generator" ? activeClass : inactiveClass
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4" />
                <span>Document Studio</span>
              </div>
            </button>

            <button
              onClick={() => {
                setActiveView("history");
                onCloseMobile?.();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeView === "history" ? activeClass : inactiveClass
              }`}
            >
              <div className="flex items-center gap-2.5">
                <History className="w-4 h-4" />
                <span>Vault & History</span>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                  activeView === "history"
                    ? isPanther
                      ? "bg-[#FFA400] text-black"
                      : "bg-white text-black"
                    : "bg-black/10 text-black"
                }`}
              >
                {historyCount}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveView("templates");
                onCloseMobile?.();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeView === "templates" ? activeClass : inactiveClass
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileCode className="w-4 h-4" />
                <span>Template Library</span>
              </div>
              <span
                className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full font-bold ${
                  isPanther && activeView === "templates"
                    ? "bg-[#FFA400] text-black"
                    : "bg-black/10 text-black"
                }`}
              >
                Custom
              </span>
            </button>
          </div>
        </div>

        {/* Section 2: Enterprise Tools & Configuration */}
        <div className="space-y-1.5">
          <p className="text-[10px] uppercase font-mono tracking-widest text-black/40 px-3 mb-2 font-bold">
            Tools & Management
          </p>
          <div className="space-y-1">
            {onOpenSettings && (
              <button
                type="button"
                onClick={() => {
                  onOpenSettings();
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${toolButtonClass}`}
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4" />
                  <span>Company & Signatures</span>
                </div>
              </button>
            )}

            {onOpenBulkGenerator && (
              <button
                type="button"
                onClick={() => {
                  onOpenBulkGenerator();
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${toolButtonClass}`}
              >
                <div className="flex items-center gap-2.5">
                  <UploadCloud className="w-4 h-4" />
                  <span>Bulk CSV Generator</span>
                </div>
                <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-black/5 text-black/60">
                  Batch
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar: Smooth Collapsible Bar */}
      <aside
        className={`${
          isDesktopOpen
            ? "w-64 lg:w-72 opacity-100"
            : "w-0 opacity-0 overflow-hidden border-none pointer-events-none"
        } hidden md:flex bg-[#fafafa] border-r border-black/10 flex-col justify-between shrink-0 select-none transition-all duration-300 ease-in-out`}
      >
        <div className="w-64 lg:w-72 h-full flex flex-col justify-between shrink-0">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden animate-in fade-in duration-200"
          onClick={onCloseMobile}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-[#fafafa] shadow-2xl animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
