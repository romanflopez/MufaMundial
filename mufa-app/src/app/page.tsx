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
  nombre: string;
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

/**
 * Result screen: Displays poster card, download, and share buttons.
 */
function ResultScreen({
  mufaResult,
  onAnotherScan,
  onRejunte,
  squadMembers,
  setSquadMembers,
}: {
  mufaResult: MufaResult;
  onAnotherScan: () => void;
  onRejunte: () => void;
  squadMembers: SquadMember[];
  setSquadMembers: (members: SquadMember[]) => void;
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
            squadMembers={squadMembers}
            setSquadMembers={setSquadMembers}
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
