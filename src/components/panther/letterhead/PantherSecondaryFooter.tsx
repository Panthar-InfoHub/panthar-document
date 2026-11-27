import React from "react";

/**
 * Panther Infohub letterhead secondary footer (used on page 2 and beyond).
 *
 * Vector-anchored SVG black band with centered office details.
 * Being an SVG element rather than a CSS background color, it GUARANTEES exact
 * identical reproduction across editor preview, jsPDF capture, Puppeteer, and
 * native browser print dialogs, even if the user has "Background graphics" unchecked!
 */

const FONT =
  "var(--font-poppins), 'Poppins', var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";

export function PantherSecondaryFooter() {
  return (
    <footer
      className="w-full select-none shrink-0"
      style={{ height: "32px", minHeight: "32px", maxHeight: "32px" }}
    >
      <svg
        viewBox="0 0 595 32"
        className="w-full h-full block"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Vector Solid Black Band - Never stripped by print engines or Background graphics toggles */}
        <rect x="0" y="0" width="595" height="32" fill="#000000" />

        {/* Crisp Vector Text - Centered and anchored so it never shifts or clips */}
        <text
          x="297.5"
          y="20"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={FONT}
          fontSize="8.8"
          letterSpacing="0.01em"
        >
          <tspan fontWeight="700" fill="#FFFFFF">Head Office :- </tspan>
          <tspan fontWeight="400" fill="#FFFFFF">
            Geeta Omprakash Silotiya, Block No 7, 1ST Floor, Janki Tower Kopri Gaon Thane ( East ) Mumbai — 400603 Maharashtra India
          </tspan>
        </text>
      </svg>
    </footer>
  );
}
