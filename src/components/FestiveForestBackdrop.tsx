import React, { memo } from "react";

const SNOWFLAKES = [
  { left: "4%", size: 4, duration: "11s", delay: "0s" },
  { left: "11%", size: 6, duration: "14s", delay: "-4s" },
  { left: "18%", size: 3, duration: "10s", delay: "-2s" },
  { left: "26%", size: 5, duration: "13s", delay: "-7s" },
  { left: "33%", size: 4, duration: "12s", delay: "-1s" },
  { left: "41%", size: 6, duration: "15s", delay: "-5s" },
  { left: "49%", size: 3, duration: "9.5s", delay: "-3s" },
  { left: "57%", size: 5, duration: "12.5s", delay: "-8s" },
  { left: "65%", size: 4, duration: "11.5s", delay: "-2.5s" },
  { left: "73%", size: 6, duration: "14.5s", delay: "-6s" },
  { left: "81%", size: 3, duration: "10.5s", delay: "-1.5s" },
  { left: "89%", size: 5, duration: "13.5s", delay: "-9s" },
  { left: "95%", size: 4, duration: "12s", delay: "-4.5s" },
];

const FestiveForestBackdrop = memo(function FestiveForestBackdrop() {
  return (
    <>
      {/* Falling Snow Dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="snow-dot absolute -top-4 rounded-full bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.6)]"
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                "--snow-duration": flake.duration,
                "--snow-delay": flake.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Bottom Pine Forest & Layered Snowdrift Landscape */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="h-36 w-full sm:h-48 lg:h-56"
        >
          {/* Back pine tree silhouettes */}
          <polygon points="40,210 110,75 180,210" fill="#082419" />
          <polygon points="150,210 235,55 320,210" fill="#0B2E20" />
          <polygon points="310,210 385,95 460,210" fill="#082419" />
          <polygon points="990,210 1070,80 1150,210" fill="#082419" />
          <polygon points="1130,210 1215,50 1300,210" fill="#0B2E20" />
          <polygon points="1275,210 1360,85 1445,210" fill="#082419" />

          {/* Back snowdrift */}
          <path
            d="M0,195 Q220,155 460,190 T960,185 T1440,175 L1440,260 L0,260 Z"
            fill="#DCEEE6"
            opacity="0.9"
          />

          {/* Foreground decorated pine trees */}
          <g>
            {/* Left tree cluster */}
            <polygon points="70,225 145,88 220,225" fill="#0E3B28" />
            <circle cx="145" cy="126" r="4" fill="#DC2626" />
            <circle cx="122" cy="162" r="3.5" fill="#F59E0B" />
            <circle cx="168" cy="175" r="3.5" fill="#22D3EE" />
            <circle cx="136" cy="198" r="4" fill="#DC2626" />

            <polygon points="210,230 270,122 330,230" fill="#124731" />
            <circle cx="270" cy="154" r="3.5" fill="#F59E0B" />
            <circle cx="250" cy="186" r="3.5" fill="#22D3EE" />
            <circle cx="288" cy="198" r="3.5" fill="#DC2626" />

            {/* Right tree cluster */}
            <polygon points="1115,230 1175,118 1235,230" fill="#124731" />
            <circle cx="1175" cy="150" r="3.5" fill="#22D3EE" />
            <circle cx="1156" cy="185" r="3.5" fill="#DC2626" />
            <circle cx="1194" cy="195" r="3.5" fill="#F59E0B" />

            <polygon points="1225,225 1305,82 1385,225" fill="#0E3B28" />
            <circle cx="1305" cy="122" r="4" fill="#F59E0B" />
            <circle cx="1280" cy="160" r="3.5" fill="#DC2626" />
            <circle cx="1328" cy="172" r="3.5" fill="#22D3EE" />
            <circle cx="1294" cy="196" r="4" fill="#F59E0B" />
          </g>

          {/* Crisp foreground white snowdrift */}
          <path
            d="M0,222 Q180,192 380,220 T820,218 T1220,214 T1440,206 L1440,260 L0,260 Z"
            fill="#F8FAFC"
          />
        </svg>
      </div>
    </>
  );
});

export default FestiveForestBackdrop;
