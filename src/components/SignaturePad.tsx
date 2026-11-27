"use client";

import React, { useRef, useState, useEffect } from "react";
import { CheckCircle2, RotateCcw, PenTool, Type, ShieldCheck } from "lucide-react";

interface SignaturePadProps {
  signerName: string;
  onSaveSignature: (signatureData: string) => void;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  signerName,
  onSaveSignature,
}) => {
  const [activeTab, setActiveTab] = useState<"draw" | "type">("draw");
  const [typedName, setTypedName] = useState(signerName || "");
  const [selectedFont, setSelectedFont] = useState<string>("font-serif italic");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Setup Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // High DPI scaling
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1e293b"; // dark slate ink
    ctx.lineWidth = 2.5;
  }, [activeTab]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setHasDrawn(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();

    // Export live data
    onSaveSignature(canvas.toDataURL("image/png"));
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    onSaveSignature("");
  };

  // Generate SVG vector for typed signature
  const handleTypeChange = (text: string) => {
    setTypedName(text);
    if (!text.trim()) {
      onSaveSignature("");
      return;
    }

    // Convert typed text into a styled SVG data URI
    const svgString = `
      <svg xmlns="http://www.w3.org/2000/svg" width="300" height="80" viewBox="0 0 300 80">
        <text x="20" y="50" font-family="Georgia, serif" font-size="28" font-style="italic" fill="#0f172a">
          ${text.trim()}
        </text>
        <line x1="20" y1="58" x2="280" y2="58" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4"/>
      </svg>
    `;
    const encoded = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
    onSaveSignature(encoded);
  };

  return (
    <div className="bg-white border border-black/10 rounded-2xl p-5 space-y-4 shadow-xs text-black">
      {/* Mode Selector */}
      <div className="flex items-center justify-between border-b border-black/10 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("draw");
              handleClear();
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "draw"
                ? "bg-black text-white shadow-xs"
                : "text-black/60 hover:text-black hover:bg-black/5"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Draw Signature
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("type");
              handleTypeChange(typedName || signerName);
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "type"
                ? "bg-black text-white shadow-xs"
                : "text-black/60 hover:text-black hover:bg-black/5"
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            Type Signature
          </button>
        </div>

        {activeTab === "draw" && hasDrawn && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 text-xs text-black/50 hover:text-red-600 transition-colors font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Draw Pad */}
      {activeTab === "draw" ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-black/20 bg-white">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full h-36 cursor-crosshair touch-none"
          />
          {!hasDrawn && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-black/40 text-xs font-medium">
              Use your finger or mouse to draw your signature here
            </div>
          )}
        </div>
      ) : (
        /* Type Signature */
        <div className="space-y-3">
          <input
            type="text"
            value={typedName}
            onChange={(e) => handleTypeChange(e.target.value)}
            placeholder="Type your full legal name..."
            className="w-full bg-[#fbfbfb] border border-black/15 rounded-xl px-4 py-2.5 text-sm text-black placeholder:text-black/40 focus:outline-none focus:border-black focus:bg-white transition-all"
          />
          <div className="p-4 bg-[#fafafa] rounded-2xl border border-black/10 flex items-center justify-center">
            <span className="font-serif italic text-2xl text-black tracking-wide">
              {typedName || signerName || "Your Signature"}
            </span>
          </div>
        </div>
      )}

      {/* Legal Disclosure */}
      <div className="flex items-start gap-2 text-[11px] text-black/60 pt-1">
        <ShieldCheck className="w-4 h-4 text-black shrink-0 mt-0.5" />
        <p>
          By signing, you confirm that this digital signature is legally binding under the Electronic Signatures Act and represents your intent to execute this agreement.
        </p>
      </div>
    </div>
  );
};
