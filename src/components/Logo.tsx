import React from "react";

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  size?: number;
}

export default function Logo({ className = "", showTagline = true, size = 120 }: LogoProps) {
  return (
    <div className={`flex flex-col items-center text-center select-none ${className}`}>
      {/* SVG Mascot */}
      <div className="relative">
        {/* Decorative background energy rings */}
        <div className="absolute inset-0 bg-gradient-to-tr from-ninja-red/20 to-ninja-yellow/20 rounded-full animate-pulse filter blur-xl scale-110 -z-10" />
        
        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transform hover:scale-115 hover:rotate-3 transition-all duration-500 drop-shadow-[0_12px_20px_rgba(230,57,70,0.3)] cursor-pointer"
        >
          {/* Crossed Katanas */}
          {/* Katana 1 (Diagonal: Top-Left to Bottom-Right) */}
          <g id="katana-1">
            {/* Blade */}
            <path
              d="M 40 40 L 160 160"
              stroke="#94a3b8"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Edge reflection */}
            <path
              d="M 37 37 L 157 157"
              stroke="#e2e8f0"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Guard */}
            <circle cx="65" cy="65" r="13" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
            {/* Handle */}
            <path
              d="M 65 65 L 25 25"
              stroke="#18181b"
              strokeWidth="11"
              strokeLinecap="round"
            />
            {/* Handle wrapping details (red diamond laces) */}
            <path d="M 55 55 L 50 50" stroke="#ef4444" strokeWidth="2.5" />
            <path d="M 45 45 L 40 40" stroke="#ef4444" strokeWidth="2.5" />
            <path d="M 35 35 L 30 30" stroke="#ef4444" strokeWidth="2.5" />
          </g>

          {/* Katana 2 (Diagonal: Top-Right to Bottom-Left) */}
          <g id="katana-2">
            {/* Blade */}
            <path
              d="M 160 40 L 40 160"
              stroke="#94a3b8"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Edge reflection */}
            <path
              d="M 163 37 L 43 157"
              stroke="#e2e8f0"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Guard */}
            <circle cx="135" cy="65" r="13" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
            {/* Handle */}
            <path
              d="M 135 65 L 175 25"
              stroke="#18181b"
              strokeWidth="11"
              strokeLinecap="round"
            />
            {/* Handle wrapping details */}
            <path d="M 145 55 L 150 50" stroke="#ef4444" strokeWidth="2.5" />
            <path d="M 155 45 L 160 40" stroke="#ef4444" strokeWidth="2.5" />
            <path d="M 165 35 L 170 30" stroke="#ef4444" strokeWidth="2.5" />
          </g>

          {/* Red Headband Knot and Tails (Waving behind potato) */}
          <g id="headband-tails" className="animate-pulse">
            <path
              d="M 65 72 Q 35 65 20 85 Q 15 98 32 92 Q 52 85 64 78"
              fill="#ef4444"
              stroke="#991b1b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 62 76 Q 38 95 18 100 Q 12 112 28 114 Q 48 114 62 82"
              fill="#ef4444"
              stroke="#991b1b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Cartoon Potato Body */}
          <g id="potato-body">
            {/* Main Potato Oval Shape */}
            <path
              d="M 55 105 C 55 60, 145 60, 145 105 C 145 155, 55 155, 55 105 Z"
              fill="url(#potatoGrad)"
              stroke="#18181b"
              strokeWidth="5"
            />
            {/* Potato dots / specs for organic cartoon look */}
            <circle cx="75" cy="90" r="2.5" fill="#78350f" opacity="0.35" />
            <circle cx="125" cy="135" r="3" fill="#78350f" opacity="0.35" />
            <circle cx="70" cy="125" r="2" fill="#78350f" opacity="0.35" />
            <circle cx="130" cy="90" r="2" fill="#78350f" opacity="0.35" />
            <circle cx="100" cy="148" r="2" fill="#78350f" opacity="0.35" />
          </g>

          {/* Black Ninja Mask */}
          <g id="ninja-mask">
            {/* Main black mask band */}
            <path
              d="M 58 92 Q 100 87 142 92 C 145 101, 145 111, 141 118 Q 100 122 59 118 C 55 111, 55 101, 58 92 Z"
              fill="#18181b"
              stroke="#09090b"
              strokeWidth="4"
            />
            {/* Eyes Cutout */}
            <path
              d="M 72 99 Q 100 96 128 99 Q 123 111 100 111 Q 77 111 72 99 Z"
              fill="#fef3c7"
            />
            {/* Eyes (Determined expressions) */}
            <g id="eyes">
              {/* Left Eye */}
              <path d="M 79 103 Q 85 99 91 103" stroke="#18181b" strokeWidth="3" strokeLinecap="round" />
              <circle cx="85" cy="105" r="2.5" fill="#18181b" />
              <circle cx="86.5" cy="103.5" r="0.8" fill="#ffffff" />

              {/* Right Eye */}
              <path d="M 109 103 Q 115 99 121 103" stroke="#18181b" strokeWidth="3" strokeLinecap="round" />
              <circle cx="115" cy="105" r="2.5" fill="#18181b" />
              <circle cx="116.5" cy="103.5" r="0.8" fill="#ffffff" />
            </g>
          </g>

          {/* Red Headband (Front wrapping banner with a knot highlight) */}
          <g id="headband-front">
            <path
              d="M 64 78 C 82 72, 118 72, 136 78 L 138 86 C 118 80, 82 80, 62 86 Z"
              fill="#ef4444"
              stroke="#991b1b"
              strokeWidth="3.5"
            />
            {/* Logo highlight spot on headband */}
            <circle cx="100" cy="78" r="3" fill="#fbbf24" />
          </g>

          {/* Linear / Radial Gradient Definitions */}
          <defs>
            <radialGradient id="potatoGrad" cx="50%" cy="40%" r="55%" fx="42%" fy="30%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="60%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Tagline texts under logo */}
      {showTagline && (
        <div className="mt-4 space-y-2">
          <h2 className="font-display text-3xl md:text-4xl font-black text-[#FFD166] tracking-widest uppercase italic leading-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)]">
            POW‑TATO!
          </h2>
          <p className="font-display text-[10px] md:text-xs font-black text-white tracking-[0.35em] uppercase leading-none">
            Fresh. Hot. Ninja.
          </p>
        </div>
      )}
    </div>
  );
}
