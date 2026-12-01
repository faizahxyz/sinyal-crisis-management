import React from 'react';

interface RadarIllustrationProps {
  totalDetected?: number;
  highRiskCount?: number;
}

export const RadarIllustration: React.FC<RadarIllustrationProps> = ({
  totalDetected = 14,
  highRiskCount = 4,
}) => {
  return (
    <div className="relative flex items-center justify-center w-full max-w-[400px] mx-auto select-none">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-auto"
        role="img"
        aria-label={`Ilustrasi radar pemantauan Sinyal menampilkan ${totalDetected} keluhan terdeteksi dan ${highRiskCount} risiko tinggi`}
      >
        <defs>
          <linearGradient id="radarSweepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D8E99B" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#D8E99B" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Outer circular frame */}
        <circle
          cx="200"
          cy="200"
          r="176"
          className="fill-[#193F38] dark:fill-[#14251F] stroke-[#29554C] dark:stroke-[#34483E]"
          strokeWidth="1.5"
        />

        {/* Concentric range rings */}
        <circle
          cx="200"
          cy="200"
          r="138"
          fill="none"
          className="stroke-[#2D5B51] dark:stroke-[#2E433A]"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle
          cx="200"
          cy="200"
          r="98"
          fill="none"
          className="stroke-[#2D5B51] dark:stroke-[#2E433A]"
          strokeWidth="1"
        />
        <circle
          cx="200"
          cy="200"
          r="56"
          fill="none"
          className="stroke-[#2D5B51] dark:stroke-[#2E433A]"
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        {/* Crosshairs */}
        <line
          x1="200"
          y1="24"
          x2="200"
          y2="376"
          className="stroke-[#29554C] dark:stroke-[#2A3D34]"
          strokeWidth="1"
        />
        <line
          x1="24"
          y1="200"
          x2="376"
          y2="200"
          className="stroke-[#29554C] dark:stroke-[#2A3D34]"
          strokeWidth="1"
        />
        <line
          x1="75"
          y1="75"
          x2="325"
          y2="325"
          className="stroke-[#244D44] dark:stroke-[#24362E]"
          strokeWidth="0.75"
        />
        <line
          x1="325"
          y1="75"
          x2="75"
          y2="325"
          className="stroke-[#244D44] dark:stroke-[#24362E]"
          strokeWidth="0.75"
        />

        {/* Sweeping wedge sector */}
        <g className="radar-sweep">
          <path
            d="M 200 200 L 200 24 A 176 176 0 0 1 352 112 Z"
            fill="url(#radarSweepGrad)"
          />
          <line
            x1="200"
            y1="200"
            x2="200"
            y2="24"
            stroke="#D8E99B"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />
        </g>

        {/* Detected signal blips (Low/Moderate vs High Risk Terracotta) */}
        <g>
          {/* Blip 1: High Risk Terracotta */}
          <circle cx="278" cy="126" r="11" fill="#C66B50" fillOpacity="0.24" />
          <circle cx="278" cy="126" r="5" fill="#C66B50" stroke="#F6F5EF" strokeWidth="1.2" />

          {/* Blip 2: High Risk Terracotta */}
          <circle cx="132" cy="252" r="10" fill="#C66B50" fillOpacity="0.24" />
          <circle cx="132" cy="252" r="4.5" fill="#C66B50" stroke="#F6F5EF" strokeWidth="1.2" />

          {/* Blip 3: Standard Muted Lime */}
          <circle cx="255" cy="245" r="8" fill="#D8E99B" fillOpacity="0.22" />
          <circle cx="255" cy="245" r="4" fill="#D8E99B" />

          {/* Blip 4: Standard Muted Lime */}
          <circle cx="150" cy="142" r="8" fill="#D8E99B" fillOpacity="0.22" />
          <circle cx="150" cy="142" r="4" fill="#D8E99B" />

          {/* Blip 5: Soft Sage */}
          <circle cx="215" cy="96" r="3.5" fill="#E1E9DF" />
          <circle cx="114" cy="192" r="3.5" fill="#D8E99B" />
        </g>

        {/* Center anchor */}
        <circle cx="200" cy="200" r="6" fill="#D8E99B" />
        <circle cx="200" cy="200" r="2.5" fill="#193F38" />

        {/* Subtle range labels inside SVG */}
        <text
          x="206"
          y="67"
          fill="#A9B9AF"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
        >
          RADAR X
        </text>
        <text
          x="206"
          y="108"
          fill="#A9B9AF"
          fontSize="9"
          fontFamily="IBM Plex Mono, monospace"
        >
          {totalDetected} SINYAL
        </text>
      </svg>
    </div>
  );
};
