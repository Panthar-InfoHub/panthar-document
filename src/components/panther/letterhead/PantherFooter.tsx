import React from "react";

const ORANGE = "#FFA400";
const BLACK = "#000000";

const W = 738;
const H = 131;

export function PantharFooter() {
  return (
    <footer className="w-full bg-white select-none">
      <div
        className="relative w-full aspect-[738/131] overflow-hidden bg-white"
        style={{ aspectRatio: "738 / 131" }}
      >
        <svg
          className="w-full h-full block"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Black base band */}
          <rect x="0" y="95" width={W} height="36" fill={BLACK} />
          {/* Orange parallelogram */}
          <polygon points="373,70 540,70 478,131 310,131" fill={ORANGE} />
          {/* Black stripe through the orange shape */}
          <polygon points="377,82 548,82 540,90 369,90" fill={BLACK} />
          {/* Black right shape (its slanted edge continues the orange's right edge) */}
          <polygon points="595,17 738,17 738,131 478,131" fill={BLACK} />

          {/* Address Text - Vector-anchored inside SVG so it NEVER shifts during PDF export */}
          <g
            fill="#111111"
            fontFamily="var(--font-poppins), 'Poppins', sans-serif"
            fontSize="11.8"
          >
            {/* Head Office */}
            <text x="36" y="24">
              <tspan fontWeight="700">Head Office :- </tspan>
              <tspan fontWeight="400">
                Block No 7, 1st Floor, Janki Tower, Kopri Gaon, Thane( East ) - 400603
              </tspan>
            </text>
            <text x="36" y="42" fontWeight="400">
              Maharashtra India
            </text>

            {/* Branch Office */}
            <text x="36" y="66">
              <tspan fontWeight="700">Office :- </tspan>
              <tspan fontWeight="400">
                SK Tower 3rd Floor, In front Of Silver Spoon,
              </tspan>
            </text>
            <text x="36" y="84" fontWeight="400">
              Rajghat Colony, Shivpuri Road, Jhansi (UP) - 284003
            </text>
          </g>
        </svg>
      </div>
    </footer>
  );
}
