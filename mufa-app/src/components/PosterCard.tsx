// src/components/PosterCard.tsx

"use client";

import { forwardRef } from "react";

interface PosterCardProps {
  nombre: string;
  score: number;
  categoria: string;
  frase: string;
  colorHex: string;
  emoji: string;
  format: "9:16" | "1:1";
}

const EMOJIS: Record<string, string> = {
  "AMULETO VIVIENTE": "✨",
  "ESPECTADOR DE PALO": "😐",
  "HELADERA SOCIAL": "❄️",
  "KIRICOCHO TOTAL": "💀",
};

/**
 * Poster-style card that displays the mufa result.
 * Can be rendered as 9:16 (Stories) or 1:1 (Twitter/WhatsApp).
 * Uses forwardRef so parent can capture it as image.
 */
export const PosterCard = forwardRef<HTMLDivElement, PosterCardProps>(
  (
    { nombre, score, categoria, frase, colorHex, emoji, format },
    ref
  ) => {
    // Calculate dimensions based on format
    const dimensions =
      format === "9:16"
        ? "w-[360px] h-[640px]" // 9:16 ratio
        : "w-[400px] h-[400px]"; // 1:1 ratio

    return (
      <div
        ref={ref}
        className={`${dimensions} bg-black relative overflow-hidden flex flex-col items-center justify-center`}
        style={{
          borderLeft: `4px solid ${colorHex}`,
          borderRight: `4px solid ${colorHex}`,
          borderTop: `4px solid ${colorHex}`,
          borderBottom: `4px solid ${colorHex}`,
        }}
      >
        {/* Scanlines pattern background */}
        <div className="absolute inset-0 pointer-events-none opacity-5">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="scanlines"
                x="0"
                y="0"
                width="100%"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="100%"
                  y2="0"
                  stroke="#fff"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#scanlines)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
          {/* TOP TEXT */}
          <div className="text-center mb-8">
            <h1
              className="text-2xl font-black font-grotesk text-white"
              style={{ textTransform: "uppercase" }}
            >
              {nombre} FUE ESCANEADO
            </h1>
          </div>

          {/* EMOJI */}
          <div className="text-6xl mb-4">{emoji}</div>

          {/* PERCENTAGE - HUGE */}
          <div
            className="text-8xl font-black font-grotesk mb-6"
            style={{
              color: colorHex,
              textShadow: `0 0 20px ${colorHex}, 0 0 40px ${colorHex}`,
            }}
          >
            {score}%
          </div>

          {/* CATEGORY NAME */}
          <div className="text-center mb-4">
            <p
              className="text-xl font-black font-grotesk uppercase"
              style={{ color: colorHex }}
            >
              {categoria}
            </p>
          </div>

          {/* PHRASE */}
          <div className="text-center mb-8 max-w-xs">
            <p className="text-base font-manrope text-gray-300 italic">
              {frase}
            </p>
          </div>

          {/* WATERMARK */}
          <div className="text-xs text-gray-600 mt-auto">
            mufamundial.com
          </div>
        </div>
      </div>
    );
  }
);

PosterCard.displayName = "PosterCard";
