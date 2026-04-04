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
import { ResultScreen } from "@/components/ResultScreen";
import { RejunteScreen } from "@/components/RejunteScreen";

// ─── NEW TYPES ───────────────────────────────────────
interface MufaResult {
  nombre: string;
  score: number;
  categoria: string;
  frase: string;
  colorHex: string;
}

type Screen = "home" | "loading" | "reveal" | "result" | "rejunte";

interface SquadMember {
  id: string;
  inputValue: string;
  porcentaje: number;
  categoria: string;
  timestamp: number;
}

// ─── CONSTANTS ───────────────────────────────────────────
const FRASES_CARGA = [
  "Escaneando historial de cábalas...",
  "Verificando si gritaste un gol antes de tiempo...",
  "Analizando ADN de Kiricocho...",
  "Chequeando si tocaste madera...",
];

const CATEGORIAS = [
  {
    min: 0,
    max: 30,
    nombre: "AMULETO VIVIENTE",
    frases: [
      '"Ponete al lado de la tele que ganamos seguro."',
      '"Sos tan cábala que Bilardo te pediría consejos."',
      '"Con vos en el asado, ni el VAR nos frena."',
      '"Tu presencia vale más que un penal a favor."',
      '"Cuando naciste llovieron copas del mundo."',
      '"Te sentás y la pelota entra sola."',
      '"Tu camiseta debería estar en el museo de la AFA."',
      '"Scaloni te quiere en el banco de suplentes espiritual."',
      '"Cada vez que respirás, Messi hace un gol."',
      '"Sos el sahumerio humano de la Selección."',
      '"Con vos cerca, hasta Higuaín la embocaba."',
      '"Tu DNI debería decir profesión: cábala nacional."',
    ],
    colorHex: "#75aadb",
    bgColor: "bg-[#75aadb]",
    textOnBg: "text-white",
    icon: "shield_with_heart",
  },
  {
    min: 31,
    max: 55,
    inputValue: "ESPECTADOR DE PALO",
    frases: [
      '"Ni sumás ni restás. Mirá el partido pero no opines mucho."',
      '"Estás ahí, pero el universo no te registra."',
      '"Podés ir al asado, pero no toques la parrilla."',
      '"Sos como el banco de suplentes: presente pero irrelevante."',
      '"El cosmos te tiene en visto."',
      '"Podés mirar el partido, pero cerrá el orto."',
      '"Tu energía es tan neutra que ni el WiFi te detecta."',
      '"Ni cábala ni mufa: sos el empate del misticismo."',
      '"Sos el 0-0 de las supersticiones."',
      '"Si no venís al asado nadie se entera."',
      '"Tu aporte es como el del arquero suplente: estás por las dudas."',
      '"Sos el VAR del grupo: nadie te pidió pero ahí estás."',
      '"Tu presencia en el asado no mueve la aguja."',
    ],
    colorHex: "#d4af37",
    bgColor: "bg-[#d4af37]",
    textOnBg: "text-black",
    icon: "visibility",
  },
  {
    min: 56,
    max: 80,
    inputValue: "HELADERA SOCIAL",
    frases: [
      '"Cada vez que opinás, se lesiona un jugador."',
      '"Tu grupo de WhatsApp te tiene silenciado por algo."',
      '"No es casualidad que se corten los penales cuando mirás."',
      '"La última vez que gritaste un gol, lo anularon."',
      '"Alejate del televisor, por las dudas."',
      '"Cuando decís \'esta la ganamos\', automáticamente la perdemos."',
      '"Tu comentario de medio tiempo nos costó 3 goles."',
      '"La tele cambia de canal sola cuando te acercás."',
      '"Tu cábala negativa tiene más kilómetros que Messi."',
      '"El grupo de amigos ya armó otro chat sin vos."',
      '"Cada vez que mandás un audio se lesiona un titular."',
      '"Deberías ver los partidos en diferido, por seguridad nacional."',
    ],
    colorHex: "#9fff88",
    bgColor: "bg-primary",
    textOnBg: "text-black",
    icon: "ac_unit",
  },
  {
    min: 81,
    max: 100,
    inputValue: "KIRICOCHO TOTAL",
    frases: [
      '"Quedáte en tu casa, es por el bien de la Nación."',
      '"La selección pierde WiFi cuando vos prendés la tele."',
      '"Tenés más mufa que final con lluvia y cancha embarrada."',
      '"Ni Maradona desde el cielo te puede salvar."',
      '"Si decís Argentina campeón, directamente nos eliminan."',
      '"Tu presencia es un peligro para la seguridad nacional."',
      '"FIFA debería prohibirte mirar partidos."',
      '"Sos tan mufa que el mate se te lava solo."',
      '"Cuando naciste, Argentina perdió un amistoso."',
      '"Tu mufa tiene alcance intercontinental."',
      '"Deberías irte del país en fecha de eliminatorias."',
      '"Con solo leer tu inputValue, la pelota se pincha."',
      '"Si te ponés la camiseta, se descose sola."',
      '"Tu mufa es patrimonio cultural de la humanidad."',
    ],
    colorHex: "#ff725e",
    bgColor: "bg-tertiary",
    textOnBg: "text-on-tertiary",
    icon: "skull",
  },
];

function getCategoria(porcentaje: number) {
  return (
    CATEGORIAS.find((c) => porcentaje >= c.min && porcentaje <= c.max) ??
    CATEGORIAS[3]
  );
}

// ─── SLIDE VARIANTS ──────────────────────────────────────
const slideVariants = {
  enter: { opacity: 0, x: 60 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 },
};

// ─── MAIN COMPONENT ─────────────────────────────────────
export default function MufometroPage() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("home");
  const [inputValue, setInputValue] = useState("");
  const [mufaResult, setMufaResult] = useState<MufaResult | null>(null);
  const [squadMembers, setSquadMembers] = useState<SquadMember[]>([]);

  // ─── CONFETTI ──────────────────────────────────────────
  const fireConfetti = useCallback(() => {
    const end = Date.now() + 3000;
    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#9fff88", "#2dbcfe", "#75aadb", "#ffffff"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#9fff88", "#2dbcfe", "#75aadb", "#ffffff"],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  // ─── MEDIR MUFA ────────────────────────────────────────
  const medirMufa = useCallback(async () => {
    if (!inputValue.trim()) return;

    // Track event
    trackMufaScanStarted(inputValue);

    // Use new semi-random generator
    const score = generateMufaScore(inputValue);
    const categoria = getCategoryFromScore(score);

    // Get the category data
    const categoriaData = CATEGORIAS.find(c => c.inputValue === categoria);
    if (!categoriaData) return;

    // Create MufaResult
    const result: MufaResult = {
      nombre: inputValue,
      score,
      categoria,
      frase: categoriaData.frases[Math.floor(Math.random() * categoriaData.frases.length)],
      colorHex: categoriaData.colorHex,
    };

    setMufaResult(result);
    setCurrentScreen("loading");

    // Simulate loading for 3 seconds
    setTimeout(() => {
      setCurrentScreen("reveal");
    }, 3000);
  }, [inputValue]);

  // ─── SQUAD ─────────────────────────────────────────────
  const removeFromSquad = useCallback((id: string) => {
    setSquadMembers((prev) => prev.filter((m) => m.id !== id));
  }, []);


  // ─── RENDER ────────────────────────────────────────────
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
                    placeholder="Ingresá un inputValue"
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

          {/* ════════════════════════════════════════════════
              SCREEN: LOADING
             ════════════════════════════════════════════════ */}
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

          {/* ════════════════════════════════════════════════
              SCREEN: RESULT
             ════════════════════════════════════════════════ */}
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

          {/* ════════════════════════════════════════════════
              SCREEN: REJUNTE (Squad)
             ════════════════════════════════════════════════ */}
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
}
