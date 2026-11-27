"use client";

import React from "react";
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from "lucide-react";

interface DocumentZoomControlsProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitWidth: () => void;
  onReset: () => void;
  onSetScale: (scale: number) => void;
}

const PRESETS = [0.5, 0.75, 0.9, 1.0, 1.25];

export const DocumentZoomControls: React.FC<DocumentZoomControlsProps> = ({
  scale,
  onZoomIn,
  onZoomOut,
  onFitWidth,
  onReset,
  onSetScale,
}) => {
  const percentage = Math.round(scale * 100);

  return (
    <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-black/15 shadow-lg shadow-black/5 text-black select-none pointer-events-auto">
      {/* Zoom Out Button */}
      <button
        onClick={onZoomOut}
        className="p-1.5 hover:bg-black/5 active:scale-95 rounded-full transition-all text-black/70 hover:text-black"
        title="Zoom Out (Ctrl + Scroll Down)"
        aria-label="Zoom Out"
      >
        <ZoomOut className="w-4 h-4" />
      </button>

      {/* Preset Selector Dropdown / Value */}
      <div className="relative group">
        <button
          className="text-xs font-mono font-bold px-2 py-1 rounded-md hover:bg-black/5 text-black min-w-[52px] text-center transition-colors"
          title="Click to reset to 100%"
          onClick={onReset}
        >
          {percentage}%
        </button>

        {/* Quick Preset Flyout */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col bg-white border border-black/10 rounded-xl shadow-xl py-1 z-50 min-w-[70px]">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              onClick={() => onSetScale(preset)}
              className={`text-[11px] font-mono py-1 px-2.5 text-center hover:bg-black/5 transition-colors ${
                Math.round(preset * 100) === percentage ? "font-bold bg-black text-white hover:bg-black" : "text-black/80"
              }`}
            >
              {Math.round(preset * 100)}%
            </button>
          ))}
        </div>
      </div>

      {/* Zoom In Button */}
      <button
        onClick={onZoomIn}
        className="p-1.5 hover:bg-black/5 active:scale-95 rounded-full transition-all text-black/70 hover:text-black"
        title="Zoom In (Ctrl + Scroll Up)"
        aria-label="Zoom In"
      >
        <ZoomIn className="w-4 h-4" />
      </button>

      <div className="w-[1px] h-4 bg-black/15 mx-1" />

      {/* Auto Fit to Width Button */}
      <button
        onClick={onFitWidth}
        className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold hover:bg-black/5 active:scale-95 rounded-full transition-all text-black/80 hover:text-black"
        title="Auto Fit to Screen Width"
      >
        <Maximize2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Fit</span>
      </button>

      {/* 100% Reset */}
      <button
        onClick={onReset}
        className="p-1.5 hover:bg-black/5 active:scale-95 rounded-full transition-all text-black/60 hover:text-black"
        title="Reset to 100%"
        aria-label="Reset Zoom"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
