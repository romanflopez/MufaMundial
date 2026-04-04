# MufaMundial Evolution Implementation Plan

> **For agentic workers:** Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform MufaMundial into a viral experience with animated reveal sequence, poster-style result cards, semi-random scoring, and multi-platform sharing.

**Architecture:** The app evolves from a simple home→loading→result flow to: home→loading→reveal(4 cards)→result card→share buttons. All logic is client-side. New utilities handle semi-random generation, reveal animations, poster card rendering, and Segment event tracking. Existing styling system (Tailwind, neon colors, Space Grotesk/Manrope) carries forward with new CSS for scanlines and neon strokes.

**Tech Stack:** Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, HTML2Canvas Pro, Segment Analytics, canvas-confetti

---

## File Structure

**Files to create:**
- `src/lib/mufa-generator.ts` — Semi-random scoring algorithm
- `src/components/RevealSequence.tsx` — 4-card reveal animation component
- `src/components/PosterCard.tsx` — Poster-style result card (1:1 and 9:16 variants)
- `src/lib/segment-tracking.ts` — Segment event helpers
- `src/lib/share-utils.ts` — Share button handlers (WhatsApp, Twitter, Instagram)

**Files to modify:**
- `src/app/page.tsx` — Replace old flow, integrate new components, update state
- `src/app/globals.css` — Add scanlines pattern, neon stroke utilities, card animations
- `src/app/layout.tsx` — Add Segment script tag

**No changes to:**
- `tailwind.config.ts` (colors already exist)
- Existing constants (CATEGORIAS, FRASES_CARGA)

---

## Tasks

### Task 1: Create Semi-Random Mufa Generator

**Files:**
- Create: `src/lib/mufa-generator.ts`

- [ ] **Step 1: Create the file with generateMufaScore function**

```typescript
// src/lib/mufa-generator.ts

/**
 * Generate a semi-random mufa score based on name.
 * Same name produces different scores (within ~30-point range).
 */
export function generateMufaScore(name: string): number {
  // Step 1: Hash the name (sum of ASCII values)
  const hash = name
    .toUpperCase()
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);

  // Step 2: Map hash to base range (0-100)
  const baseRange = hash % 100;

  // Step 3: Add randomization around that base (-15 to +15)
  const variance = Math.floor(Math.random() * 31) - 15;
  const finalScore = Math.max(0, Math.min(100, baseRange + variance));

  return finalScore;
}

/**
 * Map percentage score to category.
 */
export function getCategoryFromScore(score: number): string {
  if (score <= 30) return "AMULETO VIVIENTE";
  if (score <= 55) return "ESPECTADOR DE PALO";
  if (score <= 80) return "HELADERA SOCIAL";
  return "KIRICOCHO TOTAL";
}
```

- [ ] **Step 2: Verify the file was created**

Run: `ls -la src/lib/mufa-generator.ts`
Expected: File exists

- [ ] **Step 3: Commit**

```bash
git add src/lib/mufa-generator.ts
git commit -m "feat: add semi-random mufa score generator with name-based hashing"
```

---

### Task 2: Create Segment Tracking Utilities

**Files:**
- Create: `src/lib/segment-tracking.ts`

- [ ] **Step 1: Create tracking helpers**

```typescript
// src/lib/segment-tracking.ts

/**
 * Initialize Segment analytics (called once in layout/app init).
 * Segment script should be in layout.tsx <head>.
 */
export function initSegment() {
  if (typeof window !== "undefined" && (window as any).analytics) {
    console.log("Segment initialized");
  }
}

/**
 * Hash name for privacy (only 4 chars).
 */
function hashName(name: string): string {
  return name.substring(0, 4).toUpperCase();
}

/**
 * Track: User started a mufa scan.
 */
export function trackMufaScanStarted(name: string) {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("mufascan_started", {
      name_hash: hashName(name),
    });
  }
}

/**
 * Track: Result card was viewed.
 */
export function trackMufaResultViewed(
  score: number,
  category: string
) {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("mufascan_result_viewed", {
      score,
      category,
    });
  }
}

/**
 * Track: Card was downloaded.
 */
export function trackCardDownloaded(format: "9:16" | "1:1") {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("card_downloaded", {
      format,
    });
  }
}

/**
 * Track: Share button clicked.
 */
export function trackShareClicked(platform: "whatsapp" | "instagram" | "twitter") {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("share_clicked", {
      platform,
    });
  }
}

/**
 * Track: User clicks "scan another name".
 */
export function trackAnotherScanClicked() {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("another_scan_clicked", {});
  }
}
```

- [ ] **Step 2: Verify file created**

Run: `ls -la src/lib/segment-tracking.ts`
Expected: File exists

- [ ] **Step 3: Commit**

```bash
git add src/lib/segment-tracking.ts
git commit -m "feat: add Segment tracking event helpers"
```

---

### Task 3: Create Share Utilities

**Files:**
- Create: `src/lib/share-utils.ts`

- [ ] **Step 1: Create share button handlers**

```typescript
// src/lib/share-utils.ts

const MUFAMUNDIAL_URL = "https://mufamundial.com";

/**
 * Share to WhatsApp with name and category.
 */
export function shareToWhatsApp(nombre: string, categoria: string) {
  const message = encodeURIComponent(
    `Mira qué salí: ${nombre} es ${categoria} de mufa 👻\n${MUFAMUNDIAL_URL}`
  );
  const url = `https://wa.me/?text=${message}`;
  window.open(url, "_blank");
}

/**
 * Share to Twitter with pre-filled text.
 */
export function shareToTwitter(categoria: string) {
  const text = encodeURIComponent(
    `Soy ${categoria} de mufa 👻 Escaneá al tuyo en ${MUFAMUNDIAL_URL}`
  );
  const url = `https://twitter.com/intent/tweet?text=${text}`;
  window.open(url, "_blank");
}

/**
 * Share to Instagram Stories.
 * Note: Can't pre-load image, just open Instagram or show copy instruction.
 */
export function shareToInstagram() {
  // Instagram Stories API is limited on web. Best we can do is open Instagram
  // or show user a "copy image" instruction.
  const url = "https://www.instagram.com/";
  window.open(url, "_blank");
}

/**
 * Download canvas element as PNG.
 */
export async function downloadCardAsImage(
  elementRef: React.RefObject<HTMLDivElement>,
  format: "9:16" | "1:1"
) {
  if (!elementRef.current) return;

  const { html2canvas } = await import("html2canvas-pro");

  try {
    const canvas = await html2canvas(elementRef.current, {
      backgroundColor: "#0e0e0e",
      scale: 2,
    });

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `mufascan-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error downloading image:", error);
  }
}
```

- [ ] **Step 2: Verify file created**

Run: `ls -la src/lib/share-utils.ts`
Expected: File exists

- [ ] **Step 3: Commit**

```bash
git add src/lib/share-utils.ts
git commit -m "feat: add WhatsApp, Twitter, Instagram share utilities"
```

---

### Task 4: Create Reveal Sequence Component

**Files:**
- Create: `src/components/RevealSequence.tsx`

- [ ] **Step 1: Create the component**

```typescript
// src/components/RevealSequence.tsx

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface RevealSequenceProps {
  nombre: string;
  categoria: string;
  score: number;
  onComplete: () => void;
}

const ANALYZING_PHRASES = [
  "Detectamos que gritó GOL antes de tiempo 14 veces",
  "Su nivel de cábala es CRÍTICO",
  "Analizando historial de cábalas...",
  "Verificando si tocó madera...",
  "Chequeando remeras de la suerte...",
  "Escaneando dimensión mística...",
  "Consultando el I Ching del fútbol...",
];

const DATA_STATS = [
  "Veces que tocó madera: 0",
  "Remeras de la suerte: 3 (todas rotas)",
  "Chances de ganar: ¿Preguntale a Dios?",
  "Presencia en el estadio: PELIGROSA",
  "Nivel de cábala: DESBORDANTE",
  "Índice de mufa: FUERA DE ESCALA",
];

export function RevealSequence({
  nombre,
  categoria,
  score,
  onComplete,
}: RevealSequenceProps) {
  const [currentCard, setCurrentCard] = useState(0);

  useEffect(() => {
    if (currentCard === 0) {
      const timer = setTimeout(() => setCurrentCard(1), 3000);
      return () => clearTimeout(timer);
    } else if (currentCard === 1) {
      const timer = setTimeout(() => setCurrentCard(2), 3000);
      return () => clearTimeout(timer);
    } else if (currentCard === 2) {
      const timer = setTimeout(() => setCurrentCard(3), 2000);
      return () => clearTimeout(timer);
    } else if (currentCard === 3) {
      onComplete();
    }
  }, [currentCard, onComplete]);

  const handleCardClick = () => {
    if (currentCard < 3) {
      setCurrentCard(currentCard + 1);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <AnimatePresence mode="wait">
        {currentCard === 0 && (
          <Card1_Analyzing key="card1" nombre={nombre} onClick={handleCardClick} />
        )}
        {currentCard === 1 && (
          <Card2_Data key="card2" categoria={categoria} onClick={handleCardClick} />
        )}
        {currentCard === 2 && (
          <Card3_Veredicto key="card3" onClick={handleCardClick} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Card1_Analyzing({
  nombre,
  onClick,
}: {
  nombre: string;
  onClick: () => void;
}) {
  const phrase =
    ANALYZING_PHRASES[Math.floor(Math.random() * ANALYZING_PHRASES.length)];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6 }}
      onClick={onClick}
      className="cursor-pointer text-center max-w-md px-6"
    >
      <h1 className="text-4xl font-black text-white mb-6 font-grotesk">
        ANALIZANDO A {nombre.toUpperCase()}...
      </h1>
      <p className="text-xl text-[#2dbcfe] font-manrope">"{phrase}"</p>
      <p className="text-xs text-gray-500 mt-8">Click para continuar</p>
    </motion.div>
  );
}

function Card2_Data({
  categoria,
  onClick,
}: {
  categoria: string;
  onClick: () => void;
}) {
  const stat1 = DATA_STATS[Math.floor(Math.random() * DATA_STATS.length)];
  const stat2 = DATA_STATS[Math.floor(Math.random() * DATA_STATS.length)];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6 }}
      onClick={onClick}
      className="cursor-pointer text-center max-w-md px-6"
    >
      <h1 className="text-4xl font-black text-white mb-8 font-grotesk">
        DATOS CAPTURADOS
      </h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-lg text-[#9fff88] font-manrope mb-4"
      >
        {stat1}
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-lg text-[#d4af37] font-manrope"
      >
        {stat2}
      </motion.p>
      <p className="text-xs text-gray-500 mt-8">Click para continuar</p>
    </motion.div>
  );
}

function Card3_Veredicto({ onClick }: { onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
      className="cursor-pointer text-center max-w-md px-6"
    >
      <h1 className="text-4xl font-black text-white mb-8 font-grotesk">
        ACUMULANDO DATOS...
      </h1>
      <motion.div
        animate={{
          width: ["0%", "100%"],
        }}
        transition={{ duration: 2 }}
        className="h-2 bg-[#ff725e] mx-auto mb-8"
      />
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 0.6, repeat: Infinity }}
        className="text-6xl inline-block"
      >
        ⚡
      </motion.div>
      <p className="text-xs text-gray-500 mt-8 text-gray-400">
        Revelando veredicto...
      </p>
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify file created**

Run: `ls -la src/components/RevealSequence.tsx`
Expected: File exists

- [ ] **Step 3: Commit**

```bash
git add src/components/RevealSequence.tsx
git commit -m "feat: add reveal sequence component with 3 animated cards"
```

---

### Task 5: Create Poster Card Component

**Files:**
- Create: `src/components/PosterCard.tsx`

- [ ] **Step 1: Create the component**

```typescript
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
```

- [ ] **Step 2: Verify file created**

Run: `ls -la src/components/PosterCard.tsx`
Expected: File exists

- [ ] **Step 3: Commit**

```bash
git add src/components/PosterCard.tsx
git commit -m "feat: add poster card component with 9:16 and 1:1 format support"
```

---

### Task 6: Add CSS Utilities and Animations

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Read current globals.css**

Run: `head -50 src/app/globals.css`

- [ ] **Step 2: Add neon stroke and scanlines utilities to globals.css**

Add to the end of the file:

```css
/* ─── NEON STROKE UTILITIES ─── */
.neon-stroke-blue {
  border: 4px solid #75aadb;
  box-shadow: 0 0 10px rgba(117, 170, 219, 0.5);
}

.neon-stroke-gold {
  border: 4px solid #d4af37;
  box-shadow: 0 0 10px rgba(212, 175, 55, 0.5);
}

.neon-stroke-lime {
  border: 4px solid #9fff88;
  box-shadow: 0 0 10px rgba(159, 255, 136, 0.5);
}

.neon-stroke-red {
  border: 4px solid #ff725e;
  box-shadow: 0 0 10px rgba(255, 114, 94, 0.5);
}

/* ─── CARD ANIMATIONS ─── */
@keyframes reveal-fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes reveal-fade-out {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-20px);
  }
}

@keyframes neon-pulse {
  0%, 100% {
    text-shadow: 0 0 10px currentColor, 0 0 20px currentColor;
  }
  50% {
    text-shadow: 0 0 20px currentColor, 0 0 40px currentColor;
  }
}

.animate-reveal-in {
  animation: reveal-fade-in 0.6s ease-out;
}

.animate-reveal-out {
  animation: reveal-fade-out 0.6s ease-in;
}

.animate-neon-pulse {
  animation: neon-pulse 1s infinite;
}

/* ─── GLOW UTILITIES ─── */
.glow-blue {
  filter: drop-shadow(0 0 10px #75aadb);
}

.glow-red {
  filter: drop-shadow(0 0 10px #ff725e);
}

.glow-lime {
  filter: drop-shadow(0 0 10px #9fff88);
}

.glow-gold {
  filter: drop-shadow(0 0 10px #d4af37);
}
```

- [ ] **Step 3: Verify changes applied**

Run: `tail -80 src/app/globals.css`
Expected: See new neon-stroke and animation rules

- [ ] **Step 4: Commit**

```bash
git add src/app/globals.css
git commit -m "style: add neon stroke utilities and reveal card animations"
```

---

### Task 7: Add Segment Script to Layout

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Read current layout.tsx**

Run: `head -30 src/app/layout.tsx`

- [ ] **Step 2: Add Segment script to layout**

Find the `<head>` section and add before closing `</head>`:

```tsx
{/* Segment Analytics */}
<script
  dangerouslySetInnerHTML={{
    __html: `
      !function(){var analytics=window.analytics=window.analytics||[];if(!analytics.initialize)if(analytics.invoked)window.console&&console.error&&console.error("Segment snippet included twice.");else{analytics.invoked=!0;analytics.methods=["trackSubmit","trackClick","trackLink","trackForm","pageview","identify","reset","group","track","ready","alias","debug","page","once","off","on","addSourceMiddleware","addIntegrationMiddleware","setAnonymousId","addDestinationMiddleware"];analytics.factory=function(e){return function(){var t=Array.prototype.slice.call(arguments);t.unshift(e);analytics.push(t);return analytics}};for(var e=0;e<analytics.methods.length;e++){var key=analytics.methods[e];analytics[key]=analytics.factory(key)}analytics.load=function(e,t){var n=document.createElement("script");n.type="text/javascript";n.async=!0;n.src="https://cdn.segment.com/analytics.js/v1/"+e+"/analytics.min.js";var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(n,a);analytics._loadOptions=t};analytics._ready=!0;analytics.load("YOUR_SEGMENT_WRITE_KEY");analytics.page();}}();
    `,
  }}
/>
```

**Note:** Replace `"YOUR_SEGMENT_WRITE_KEY"` with actual Segment project write key (or use env var).

- [ ] **Step 3: Verify addition**

Run: `grep -n "Segment Analytics" src/app/layout.tsx`
Expected: Script tag present

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat: add Segment analytics script to layout"
```

---

### Task 8: Refactor page.tsx - Add Type & Update generateMufaScore

**Files:**
- Modify: `src/app/page.tsx` (lines 1-20)

- [ ] **Step 1: Read imports section**

Run: `head -20 src/app/page.tsx`

- [ ] **Step 2: Update imports to include new utilities**

Replace imports with:

```typescript
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import html2canvas from "html2canvas-pro";

import { generateMufaScore, getCategoryFromScore } from "@/lib/mufa-generator";
import {
  trackMufaScanStarted,
  trackMufaResultViewed,
  trackCardDownloaded,
  trackShareClicked,
  trackAnotherScanClicked,
} from "@/lib/segment-tracking";
import {
  shareToWhatsApp,
  shareToTwitter,
  shareToInstagram,
  downloadCardAsImage,
} from "@/lib/share-utils";
import { RevealSequence } from "@/components/RevealSequence";
import { PosterCard } from "@/components/PosterCard";
```

- [ ] **Step 3: Verify imports**

Run: `head -25 src/app/page.tsx | grep "import"`
Expected: All new imports present

- [ ] **Step 4: Add new Type for MufaResult**

Add after imports, before FRASES_CARGA:

```typescript
// ─── NEW TYPES ───────────────────────────────────────
interface MufaResult {
  nombre: string;
  score: number;
  categoria: string;
  frase: string;
  colorHex: string;
}

// Update existing Screen type:
type Screen = "home" | "loading" | "reveal" | "result" | "rejunte";
```

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx
git commit -m "refactor: update imports, add MufaResult type, update Screen type for reveal"
```

---

### Task 9: Refactor page.tsx - Update medirMufa Function

**Files:**
- Modify: `src/app/page.tsx` (lines 187-212)

- [ ] **Step 1: Locate the medirMufa function**

Run: `grep -n "const medirMufa" src/app/page.tsx`
Expected: Line number of function

- [ ] **Step 2: Replace medirMufa with new version using semi-random**

```typescript
const medirMufa = useCallback(async () => {
  if (!inputValue.trim()) return;

  // Track event
  trackMufaScanStarted(inputValue);

  // Use new semi-random generator
  const score = generateMufaScore(inputValue);
  const categoria = getCategoryFromScore(score);
  
  // Get the category data
  const categoriaData = CATEGORIAS.find(c => c.nombre === categoria);
  if (!categoriaData) return;

  // Pick random phrase
  const frase = categoriaData.frases[
    Math.floor(Math.random() * categoriaData.frases.length)
  ];

  // Create result object
  const result: MufaResult = {
    nombre: inputValue,
    score,
    categoria,
    frase: frase.replace(/"/g, ""),
    colorHex: categoriaData.colorHex,
  };

  setMufaResult(result);
  setCurrentScreen("loading");

  // Simulate loading for 3 seconds
  setTimeout(() => {
    setCurrentScreen("reveal");
  }, 3000);
}, [inputValue]);
```

- [ ] **Step 2: Verify function updated**

Run: `grep -A 20 "const medirMufa = useCallback" src/app/page.tsx | head -25`

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "refactor: update medirMufa to use semi-random generator and track events"
```

---

### Task 10: Refactor page.tsx - Update Main Render

**Files:**
- Modify: `src/app/page.tsx` (bottom section, render logic)

- [ ] **Step 1: Find the main return/render JSX**

Run: `grep -n "return (" src/app/page.tsx | head -1`

- [ ] **Step 2: Replace the entire conditional render logic**

Find where it currently renders `currentScreen` and replace with:

```typescript
  return (
    <div className="min-h-screen bg-black">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-black border-b border-[#262626]">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="font-black text-2xl font-grotesk">MUFAMUNDIAL</h1>
          {squadMembers.length > 0 && (
            <button
              onClick={() => setCurrentScreen("rejunte")}
              className="text-[#2dbcfe] hover:text-[#9fff88] transition text-sm font-bold"
            >
              👥 REJUNTE ({squadMembers.length}/11)
            </button>
          )}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {currentScreen === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center min-h-[calc(100vh-80px)]"
          >
            <div className="w-full max-w-md px-6">
              <motion.div
                initial={{ y: -20 }}
                animate={{ y: 0 }}
                transition={{ type: "spring", stiffness: 100 }}
              >
                <h2 className="text-5xl font-black font-grotesk text-center mb-4">
                  MUFÓMETRO 2026
                </h2>
                <p className="text-center text-gray-400 mb-8 font-manrope">
                  Descubrí si sos cábala o kiricocho para el Mundial
                </p>

                <div className="bg-[#191919] p-6 border border-[#262626] rounded-none">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && medirMufa()
                    }
                    placeholder="Ingresá un nombre"
                    className="w-full bg-black border border-[#2dbcfe] text-white px-4 py-3 mb-4 font-manrope placeholder:text-gray-600"
                  />
                  <button
                    onClick={medirMufa}
                    disabled={!inputValue.trim()}
                    className="w-full bg-[#2dbcfe] text-black font-black py-3 hover:bg-[#9fff88] transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ESCANEAR MUFA
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {currentScreen === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center min-h-[calc(100vh-80px)]"
          >
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-24 h-24 mx-auto mb-8 border-4 border-[#2dbcfe] border-t-[#9fff88]"
              />
              <motion.h2
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-3xl font-black font-grotesk text-[#2dbcfe] mb-4"
              >
                {inputValue.toUpperCase()}
              </motion.h2>
              <motion.p
                key={Math.random()}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-gray-400 font-manrope"
              >
                {FRASES_CARGA[
                  Math.floor(Math.random() * FRASES_CARGA.length)
                ]}
              </motion.p>
            </div>
          </motion.div>
        )}

        {currentScreen === "reveal" && mufaResult && (
          <RevealSequence
            key="reveal"
            nombre={mufaResult.nombre}
            categoria={mufaResult.categoria}
            score={mufaResult.score}
            onComplete={() => {
              trackMufaResultViewed(mufaResult.score, mufaResult.categoria);
              setCurrentScreen("result");
            }}
          />
        )}

        {currentScreen === "result" && mufaResult && (
          <ResultScreen
            mufaResult={mufaResult}
            onAnotherScan={() => {
              trackAnotherScanClicked();
              setInputValue("");
              setCurrentScreen("home");
            }}
            onRejunte={() => setCurrentScreen("rejunte")}
          />
        )}

        {currentScreen === "rejunte" && (
          <RejunteScreen
            squadMembers={squadMembers}
            onBack={() => setCurrentScreen("result")}
            onAddMore={() => {
              setInputValue("");
              setCurrentScreen("home");
            }}
            onRemove={removeFromSquad}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
```

- [ ] **Step 2: Verify render logic**

Run: `grep -n "currentScreen === \"reveal\"" src/app/page.tsx`
Expected: RevealSequence component referenced

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "refactor: update main render to use reveal sequence and result screen"
```

---

### Task 11: Create ResultScreen Component (Inline)

**Files:**
- Modify: `src/app/page.tsx` (add new component before export)

- [ ] **Step 1: Add ResultScreen component before main export**

Add this before the `export default function MufaMundialPage()`:

```typescript
/**
 * Result screen: Displays poster card, download, and share buttons.
 */
function ResultScreen({
  mufaResult,
  onAnotherScan,
  onRejunte,
}: {
  mufaResult: MufaResult;
  onAnotherScan: () => void;
  onRejunte: () => void;
}) {
  const [format, setFormat] = useState<"9:16" | "1:1">("9:16");
  const [isDownloading, setIsDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    setIsDownloading(true);
    trackCardDownloaded(format);
    await downloadCardAsImage(cardRef, format);
    setIsDownloading(false);
  };

  const handleShareWhatsApp = () => {
    trackShareClicked("whatsapp");
    shareToWhatsApp(mufaResult.nombre, mufaResult.categoria);
  };

  const handleShareTwitter = () => {
    trackShareClicked("twitter");
    shareToTwitter(mufaResult.categoria);
  };

  const handleShareInstagram = () => {
    trackShareClicked("instagram");
    shareToInstagram();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] py-8"
    >
      <div className="flex flex-col items-center gap-8">
        {/* POSTER CARD */}
        <PosterCard
          ref={cardRef}
          nombre={mufaResult.nombre}
          score={mufaResult.score}
          categoria={mufaResult.categoria}
          frase={mufaResult.frase}
          colorHex={mufaResult.colorHex}
          emoji={mufaResult.categoria === "AMULETO VIVIENTE" ? "✨" : 
                  mufaResult.categoria === "ESPECTADOR DE PALO" ? "😐" :
                  mufaResult.categoria === "HELADERA SOCIAL" ? "❄️" : "💀"}
          format={format}
        />

        {/* FORMAT TOGGLE */}
        <div className="flex gap-4">
          <button
            onClick={() => setFormat("9:16")}
            className={`px-4 py-2 text-sm font-bold transition ${
              format === "9:16"
                ? "bg-[#2dbcfe] text-black"
                : "bg-[#191919] text-gray-400 hover:text-white"
            }`}
          >
            9:16 (Stories)
          </button>
          <button
            onClick={() => setFormat("1:1")}
            className={`px-4 py-2 text-sm font-bold transition ${
              format === "1:1"
                ? "bg-[#2dbcfe] text-black"
                : "bg-[#191919] text-gray-400 hover:text-white"
            }`}
          >
            1:1 (Square)
          </button>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-4 justify-center max-w-lg">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="px-6 py-3 bg-[#9fff88] text-black font-bold hover:bg-[#2dbcfe] transition disabled:opacity-50"
          >
            {isDownloading ? "DESCARGANDO..." : "DESCARGAR"}
          </button>
          <button
            onClick={handleShareWhatsApp}
            className="px-6 py-3 bg-[#25D366] text-white font-bold hover:brightness-110 transition"
          >
            WHATSAPP
          </button>
          <button
            onClick={handleShareTwitter}
            className="px-6 py-3 bg-[#1DA1F2] text-white font-bold hover:brightness-110 transition"
          >
            TWITTER
          </button>
          <button
            onClick={handleShareInstagram}
            className="px-6 py-3 bg-gradient-to-r from-[#f58529] to-[#dd2a7b] text-white font-bold hover:brightness-110 transition"
          >
            INSTAGRAM
          </button>
        </div>

        {/* NAVIGATION BUTTONS */}
        <div className="flex flex-wrap gap-4 justify-center mt-4">
          <button
            onClick={onAnotherScan}
            className="px-6 py-3 border border-[#2dbcfe] text-[#2dbcfe] font-bold hover:bg-[#2dbcfe] hover:text-black transition"
          >
            ESCANEAR OTRO
          </button>
          <button
            onClick={onRejunte}
            className="px-6 py-3 border border-[#9fff88] text-[#9fff88] font-bold hover:bg-[#9fff88] hover:text-black transition"
          >
            VER REJUNTE
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Rejunte (Squad) screen: Shows all scanned people and group average.
 */
function RejunteScreen({
  squadMembers,
  onBack,
  onAddMore,
  onRemove,
}: {
  squadMembers: SquadMember[];
  onBack: () => void;
  onAddMore: () => void;
  onRemove: (id: string) => void;
}) {
  const groupAverage = Math.round(
    squadMembers.reduce((sum, m) => sum + m.porcentaje, 0) / squadMembers.length
  );
  const isDangerous = groupAverage > 70;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-[calc(100vh-80px)] py-8"
    >
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-4xl font-black font-grotesk mb-8">REJUNTE</h1>

        {/* GROUP AVERAGE */}
        <motion.div
          animate={{
            scale: isDangerous ? [1, 1.05, 1] : 1,
          }}
          transition={{ duration: 0.5, repeat: isDangerous ? Infinity : 0 }}
          className={`p-6 mb-8 border-4 ${
            isDangerous
              ? "border-[#ff725e] bg-[#ff725e] bg-opacity-10"
              : "border-[#9fff88] bg-[#9fff88] bg-opacity-10"
          }`}
        >
          <p className="text-gray-400 mb-2">MUFA GRUPAL</p>
          <p className={`text-5xl font-black font-grotesk ${
            isDangerous ? "text-[#ff725e]" : "text-[#9fff88]"
          }`}>
            {groupAverage}%
          </p>
          {isDangerous && (
            <p className="text-[#ff725e] font-bold mt-2">
              🚨 ESTE GRUPO ES PELIGROSO 🚨
            </p>
          )}
        </motion.div>

        {/* SQUAD MEMBERS */}
        <div className="grid gap-4 mb-8">
          {squadMembers.map((member) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#191919] border border-[#262626] p-4 flex justify-between items-center"
            >
              <div>
                <p className="text-white font-bold">{member.nombre}</p>
                <p className="text-gray-400 text-sm">{member.categoria}</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-2xl font-black font-grotesk text-[#2dbcfe]">
                  {member.porcentaje}%
                </p>
                <button
                  onClick={() => onRemove(member.id)}
                  className="text-gray-600 hover:text-[#ff725e] transition"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* BUTTONS */}
        <div className="flex gap-4">
          <button
            onClick={onAddMore}
            className="flex-1 px-6 py-3 bg-[#2dbcfe] text-black font-bold hover:bg-[#9fff88] transition"
          >
            AGREGAR MÁS
          </button>
          <button
            onClick={onBack}
            className="flex-1 px-6 py-3 border border-[#2dbcfe] text-[#2dbcfe] font-bold hover:bg-[#2dbcfe] hover:text-black transition"
          >
            VOLVER
          </button>
        </div>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify components added**

Run: `grep -n "function ResultScreen" src/app/page.tsx`
Expected: Component exists

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add ResultScreen and RejunteScreen components with share buttons"
```

---

### Task 12: Update Result Flow Logic

**Files:**
- Modify: `src/app/page.tsx` (add mufaResult state and integration)

- [ ] **Step 1: Find useState declarations at top of main component**

Run: `grep -n "const \[currentScreen" src/app/page.tsx`

- [ ] **Step 2: Add mufaResult state**

Add after `currentScreen` state:

```typescript
const [mufaResult, setMufaResult] = useState<MufaResult | null>(null);
```

- [ ] **Step 3: Update rejunte logic to include current result**

Find where `squadMembers` is managed and ensure when result is shown, it's added to squad. Update the result screen button to add to squad:

In the `ResultScreen` component, update the button area to include:

```typescript
{/* ADD TO SQUAD BUTTON */}
<button
  onClick={() => {
    if (squadMembers.length < 11) {
      const newMember: SquadMember = {
        id: crypto.randomUUID(),
        nombre: mufaResult.nombre,
        porcentaje: mufaResult.score,
        categoria: mufaResult.categoria,
        timestamp: Date.now(),
      };
      setSquadMembers([...squadMembers, newMember]);
    }
  }}
  disabled={squadMembers.length >= 11}
  className="px-6 py-3 bg-[#d4af37] text-black font-bold hover:bg-[#9fff88] transition disabled:opacity-50 disabled:cursor-not-allowed"
>
  SUMAR AL GRUPO ({squadMembers.length}/11)
</button>
```

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add mufaResult state and squad integration to result screen"
```

---

### Task 13: Test Full Flow Locally

**Files:**
- Test: Running dev server

- [ ] **Step 1: Start dev server**

Run: `cd mufa-app && npm run dev`
Expected: Server starts on localhost:3000

- [ ] **Step 2: Test home screen**

Open `http://localhost:3000` in browser.
Expected: Input field and "ESCANEAR MUFA" button visible

- [ ] **Step 3: Test mufa scan flow**

1. Enter a name (e.g., "Juan")
2. Click "ESCANEAR MUFA"
3. Loading screen should show for 3 seconds
4. Reveal sequence should play (Card 1 → Card 2 → Card 3 → auto-advance to result)
5. Result screen should display poster card with large %

Expected: All screens render, animations smooth, no console errors

- [ ] **Step 4: Test format toggle**

On result screen:
1. Toggle between "9:16 (Stories)" and "1:1 (Square)"
2. Card dimensions should change

Expected: Card resizes appropriately

- [ ] **Step 5: Test download**

Click "DESCARGAR" button.
Expected: PNG file downloads with name like "mufascan-[timestamp].png"

- [ ] **Step 6: Test share buttons**

Click each share button (WhatsApp, Twitter, Instagram).
Expected: Native share dialogs or URL opens in new tab (no errors in console)

- [ ] **Step 7: Test "Escanear Otro"**

Click "ESCANEAR OTRO" button.
Expected: Returns to home screen, input is cleared

- [ ] **Step 8: Test Rejunte**

1. Scan 2-3 names
2. On each result, click "SUMAR AL GRUPO" to add to squad
3. Click "VER REJUNTE"
Expected: Squad screen shows all members, group average, danger alert if > 70%

- [ ] **Step 9: Check browser console**

Run: Open browser DevTools → Console tab
Expected: No errors, Segment events logged (if logging enabled)

- [ ] **Step 10: Document any issues**

If any issues found, note them. If all tests pass:

```bash
git add .
git commit -m "test: verified full flow works end-to-end"
```

---

### Task 14: Final Cleanup & Polish

**Files:**
- Review: `src/app/page.tsx`

- [ ] **Step 1: Remove any old/unused code**

Search for old scoring logic that might still be in the file:
Run: `grep -n "medirMufa = " src/app/page.tsx`
Expected: Only one medirMufa definition (the new one)

- [ ] **Step 2: Verify no duplicate state**

Run: `grep -n "useState" src/app/page.tsx | wc -l`
Expected: Reasonable number (should be ~4-5), no dupes

- [ ] **Step 3: Check for console.log or debug code**

Run: `grep -n "console\." src/app/page.tsx`
Expected: Only legitimate logging (Segment, etc.), no debug logs

- [ ] **Step 4: Final commit**

```bash
git add src/app/page.tsx src/app/globals.css src/app/layout.tsx
git commit -m "cleanup: remove unused code, verify no debug statements"
```

---

## Summary

This plan transforms MufaMundial into a viral experience:

1. **Semi-random scoring** — Name influences but doesn't determine result
2. **4-card reveal sequence** — Dramatic, animated buildup
3. **Poster-style card** — Meme format optimized for social sharing
4. **Multi-format export** — 9:16 for Stories, 1:1 for Twitter/WhatsApp
5. **Social sharing** — WhatsApp, Twitter, Instagram integrated
6. **Analytics** — Segment tracking for conversion funnel
7. **Squad system** — Keep existing rejunte feature, enhanced integration

**Tech changes minimal:** Existing Next.js/Tailwind/Framer Motion stack carries forward, no new major dependencies except Segment.

---