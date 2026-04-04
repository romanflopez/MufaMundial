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
    nombre: "ESPECTADOR DE PALO",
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
    nombre: "HELADERA SOCIAL",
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
    nombre: "KIRICOCHO TOTAL",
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
      '"Con solo leer tu nombre, la pelota se pincha."',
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
  const [screen, setScreen] = useState<Screen>("home");
  const [nombre, setNombre] = useState("");
  const [fraseCarga, setFraseCarga] = useState(FRASES_CARGA[0]);
  const [porcentaje, setPorcentaje] = useState(0);
  const [squad, setSquad] = useState<SquadMember[]>([]);
  const [promedioGrupal, setPromedioGrupal] = useState(0);
  const [shareToast, setShareToast] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const shareCardRef = useRef<HTMLDivElement>(null);

  const cat = getCategoria(porcentaje);

  // ─── PROMEDIO AUTOMÁTICO ───────────────────────────────
  useEffect(() => {
    if (squad.length === 0) {
      setPromedioGrupal(0);
      return;
    }
    const sum = squad.reduce((acc, m) => acc + m.porcentaje, 0);
    setPromedioGrupal(Math.round(sum / squad.length));
  }, [squad]);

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
  const medirMufa = useCallback(() => {
    if (!nombre.trim()) {
      inputRef.current?.focus();
      return;
    }

    setScreen("loading");

    let phraseIndex = 0;
    const phraseInterval = setInterval(() => {
      phraseIndex = (phraseIndex + 1) % FRASES_CARGA.length;
      setFraseCarga(FRASES_CARGA[phraseIndex]);
    }, 600);

    setTimeout(() => {
      clearInterval(phraseInterval);
      const result = Math.floor(Math.random() * 101);
      setPorcentaje(result);
      setScreen("result");

      if (result <= 30) fireConfetti();
      if (result > 80 && navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
    }, 3000);
  }, [nombre, fireConfetti]);

  // ─── SQUAD ─────────────────────────────────────────────
  const addToSquad = useCallback(() => {
    if (screen !== "result") return;
    setSquad((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        nombre: nombre.trim(),
        porcentaje,
        categoria: getCategoria(porcentaje).nombre,
        timestamp: Date.now(),
      },
    ]);
    setScreen("rejunte");
  }, [screen, nombre, porcentaje]);

  const removeFromSquad = useCallback((id: string) => {
    setSquad((prev) => prev.filter((m) => m.id !== id));
  }, []);

  // ─── SHARE IMAGE ───────────────────────────────────────
  const compartir = useCallback(async () => {
    if (!shareCardRef.current) return;

    try {
      const canvas = await html2canvas(shareCardRef.current, {
        backgroundColor: "#0e0e0e",
        scale: 2,
        useCORS: true,
      });

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );

      if (!blob) return;

      const file = new File([blob], "mufascan-resultado.png", { type: "image/png" });
      const shareText = `🚨 RESULTADO OFICIAL 🚨\nSoy ${cat.nombre} con ${porcentaje}% de mufa.\n🔍 Escaneate en MUFASCAN: ${window.location.href}`;

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          text: shareText,
          files: [file],
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "mufascan-resultado.png";
        a.click();
        URL.revokeObjectURL(url);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2500);
      }
    } catch {
      // user cancelled
    }
  }, [cat, porcentaje]);

  // ─── ANULAR MUFA ───────────────────────────────────────
  const anularMufa = useCallback(() => {
    fireConfetti();
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  }, [fireConfetti]);

  // ─── HELPERS ───────────────────────────────────────────
  function getMemberEstado(p: number) {
    return p <= 30
      ? "Amuleto"
      : p <= 55
        ? "Neutral"
        : p <= 80
          ? "Enfriador"
          : "Peligro nuclear";
  }

  // ─── RENDER ────────────────────────────────────────────
  return (
    <>
      {/* ─── TOP BAR ───────────────────────────────────── */}
      <header className="bg-[#0e0e0e] text-primary sticky top-0 z-50 border-b-4 border-primary shadow-[0_10px_30px_-15px_rgba(159,255,136,0.3)]">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-md mx-auto">
          <button
            onClick={() => {
              if (screen === "loading") return;
              setScreen("home");
              setNombre("");
            }}
            className="flex items-center gap-3"
          >
            <span
              className="material-symbols-outlined text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              sports_soccer
            </span>
            <h1 className="text-2xl sm:text-3xl font-black italic text-primary drop-shadow-[0_0_10px_#9fff88] font-headline uppercase tracking-tighter">
              MUFA MUNDIAL
            </h1>
          </button>
          {/* Squad counter - clickable when there are members */}
          {squad.length > 0 && (
            <button
              onClick={() => {
                if (screen === "loading") return;
                setScreen("rejunte");
              }}
              className="flex items-center gap-2 bg-surface-container px-3 py-2 border border-outline-variant/30 hover:border-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-secondary text-xl">
                groups
              </span>
              <span className="font-headline font-black text-secondary text-sm">
                {squad.length}
              </span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pb-8 min-h-[calc(100dvh-76px)] flex flex-col">
        <AnimatePresence mode="wait">
          {/* ════════════════════════════════════════════════
              SCREEN: HOME
             ════════════════════════════════════════════════ */}
          {screen === "home" && (
            <motion.div
              key="home"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="flex-1 flex flex-col justify-center space-y-10 py-8"
            >
              {/* Hero */}
              <section className="relative">
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/20 blur-[80px] rounded-full pointer-events-none" />
                <h2 className="font-headline font-black text-5xl sm:text-6xl leading-[0.9] tracking-tighter uppercase mb-2 italic">
                  MUFÓMETRO{" "}
                  <span className="text-secondary neon-glow-secondary">
                    2026
                  </span>
                </h2>
                <p className="font-headline font-bold text-base sm:text-lg text-outline-variant uppercase tracking-wide leading-tight border-l-4 border-primary pl-4">
                  Descubrí si sos cábala o kiricocho para el Mundial
                </p>
              </section>

              {/* Scanner */}
              <section className="bg-surface-container p-6 relative overflow-hidden border-r-8 border-secondary">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="font-headline font-black text-2xl uppercase italic leading-none">
                    INGRESÁ UN NOMBRE
                  </h3>
                  <span className="material-symbols-outlined text-secondary animate-pulse">
                    radar
                  </span>
                </div>
                <div className="space-y-6">
                  <div className="relative group">
                    <input
                      ref={inputRef}
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") medirMufa();
                      }}
                      className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-secondary text-on-surface p-4 font-headline font-bold uppercase tracking-widest outline-none transition-all placeholder:text-outline-variant/50"
                      placeholder="Tu nombre (o el del culpable)..."
                    />
                    <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-secondary group-focus-within:w-full transition-all duration-500" />
                  </div>
                  <button
                    onClick={medirMufa}
                    disabled={!nombre.trim()}
                    className="w-full bg-primary hover:bg-secondary text-black font-headline font-black text-xl py-5 px-4 shadow-[4px_4px_0px_#026500] active:translate-y-1 active:shadow-none transition-all uppercase italic clip-slant disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    MEDIR MI MUFA
                  </button>
                </div>
              </section>
            </motion.div>
          )}

          {/* ════════════════════════════════════════════════
              SCREEN: LOADING
             ════════════════════════════════════════════════ */}
          {screen === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col items-center justify-center min-h-[70dvh] space-y-8"
            >
              {/* Radar spinner */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="relative w-32 h-32"
              >
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-transparent border-t-primary rounded-full" />
                <div className="absolute inset-3 border-4 border-transparent border-b-secondary rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-primary text-4xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    radar
                  </span>
                </div>
              </motion.div>

              {/* Name being scanned */}
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="font-headline font-black text-3xl uppercase text-primary tracking-tighter text-center"
              >
                {nombre}
              </motion.div>

              {/* Rotating phrases */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={fraseCarga}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.25 }}
                  className="font-headline font-bold text-xs uppercase tracking-widest text-secondary text-center px-6 max-w-[300px]"
                >
                  {fraseCarga}
                </motion.p>
              </AnimatePresence>

              {/* Progress bar */}
              <div className="w-48 h-1 bg-surface-container-high overflow-hidden">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 3, ease: "linear" }}
                  className="h-full bg-gradient-to-r from-primary to-secondary"
                />
              </div>
            </motion.div>
          )}

          {/* ════════════════════════════════════════════════
              SCREEN: RESULT
             ════════════════════════════════════════════════ */}
          {screen === "result" && (
            <motion.div
              key="result"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex-1 flex flex-col py-6 space-y-6"
            >
              {/* ── Shareable Card ─────────────────────────── */}
              <div
                ref={shareCardRef}
                className="relative bg-surface-container p-6 pt-10 text-center space-y-2 overflow-hidden"
                style={{
                  borderLeft: `6px solid ${cat.colorHex}`,
                  borderRight: `6px solid ${cat.colorHex}`,
                }}
              >
                {/* Corner badge */}
                <div
                  className={`absolute top-0 right-0 px-3 py-1.5 ${cat.bgColor} ${cat.textOnBg} font-headline font-black text-[10px] uppercase tracking-tighter`}
                >
                  {cat.nombre}
                </div>

                {/* Top label */}
                <div className="absolute top-0 left-0 px-3 py-1.5 bg-surface-container-highest font-headline font-black text-[10px] uppercase tracking-tighter text-outline-variant">
                  MUFA MUNDIAL 2026
                </div>

                <h3 className="font-headline font-bold text-outline-variant text-sm uppercase tracking-[0.2em] pt-4">
                  RESULTADO OFICIAL
                </h3>

                {/* Big Number */}
                <motion.div
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    damping: 8,
                    stiffness: 150,
                    delay: 0.15,
                  }}
                  className="font-headline font-black leading-none italic py-2"
                  style={{
                    fontSize: "140px",
                    color: cat.colorHex,
                    filter: `drop-shadow(0 0 30px ${cat.colorHex}80)`,
                  }}
                >
                  {porcentaje}
                  <span className="text-5xl align-top -ml-2">%</span>
                </motion.div>

                {/* Category Label */}
                <motion.div
                  initial={{ x: -80, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4, type: "spring", damping: 15 }}
                  className={`${cat.bgColor} ${cat.textOnBg} font-headline font-black px-6 py-2.5 text-xl skew-x-[-12deg] shadow-xl inline-block`}
                >
                  {cat.nombre}
                </motion.div>

                {/* Name */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="pt-3 pb-1"
                >
                  <span className="font-headline font-bold text-outline-variant text-xs uppercase tracking-widest">
                    Sentenciado:{" "}
                  </span>
                  <span
                    className="font-headline font-black text-sm uppercase"
                    style={{ color: cat.colorHex }}
                  >
                    {nombre}
                  </span>
                </motion.div>

                {/* Watermark */}
                <div className="flex items-center justify-center gap-3 pt-4 pb-1 border-t border-outline-variant/20 mt-2">
                  <div className="flex items-center gap-1.5 opacity-50">
                    <span
                      className="material-symbols-outlined text-base text-primary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      radar
                    </span>
                    <span className="font-headline font-black text-[11px] uppercase tracking-[0.15em] text-primary">
                      MUFASCAN
                    </span>
                  </div>
                  <span className="text-outline-variant/30 text-xs">|</span>
                  <span className="font-headline font-bold text-[9px] uppercase tracking-widest opacity-30">
                    MUNDIAL 2026
                  </span>
                </div>
              </div>

              {/* ── Action Buttons ─────────────────────────── */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="space-y-3"
              >
                {/* Share */}
                <button
                  onClick={compartir}
                  className="w-full bg-secondary text-on-secondary font-headline font-black text-lg py-4 uppercase flex items-center justify-center gap-3 shadow-[4px_4px_0px_#003851] active:translate-y-1 active:shadow-none transition-all"
                >
                  <span className="material-symbols-outlined text-2xl">
                    share
                  </span>
                  COMPARTIR
                </button>

                {/* Add to squad */}
                <button
                  onClick={addToSquad}
                  disabled={squad.length >= 11}
                  className="w-full border-2 border-primary text-primary font-headline font-black text-lg py-4 uppercase flex items-center justify-center gap-3 hover:bg-primary hover:text-black transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-2xl">
                    group_add
                  </span>
                  SUMAR AL GRUPO ({squad.length}/11)
                </button>

                <div className="grid grid-cols-2 gap-3">
                  {/* Scan again */}
                  <button
                    onClick={() => {
                      setNombre("");
                      setScreen("home");
                    }}
                    className="bg-surface-container-highest border-2 border-outline-variant text-on-surface font-headline font-black py-4 uppercase flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">
                      restart_alt
                    </span>
                    <span className="text-sm">OTRO NOMBRE</span>
                  </button>

                  {/* Anular mufa */}
                  <button
                    onClick={anularMufa}
                    className="bg-surface-container-highest border-2 border-primary text-primary font-headline font-black py-4 uppercase flex items-center justify-center gap-2 hover:bg-primary hover:text-black transition-colors"
                  >
                    <span className="material-symbols-outlined">
                      magic_button
                    </span>
                    <span className="text-sm">ANULAR MUFA</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* ════════════════════════════════════════════════
              SCREEN: REJUNTE (Squad)
             ════════════════════════════════════════════════ */}
          {screen === "rejunte" && (
            <motion.div
              key="rejunte"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="flex-1 py-8 space-y-6"
            >
              <div className="flex justify-between items-end">
                <h3 className="font-headline font-black text-3xl uppercase italic">
                  TU GRUPO
                </h3>
                <span className="text-[10px] font-bold text-secondary uppercase bg-secondary/10 px-2 py-1">
                  {squad.length}/11
                </span>
              </div>

              {/* Alert */}
              <AnimatePresence>
                {promedioGrupal > 70 && squad.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="animate-alert text-black font-headline font-black py-3 px-4 flex items-center gap-3 overflow-hidden"
                  >
                    <span
                      className="material-symbols-outlined shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      warning
                    </span>
                    <div className="whitespace-nowrap font-black uppercase text-sm">
                      🚨 ESTE GRUPO ES PELIGROSO 🚨
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Player list */}
              {squad.length === 0 ? (
                <div className="bg-surface-container p-8 text-center space-y-4">
                  <span className="material-symbols-outlined text-5xl text-outline-variant">
                    groups
                  </span>
                  <p className="text-outline-variant font-headline uppercase text-sm">
                    Todavía no hay nadie en el grupo
                  </p>
                  <button
                    onClick={() => setScreen("home")}
                    className="bg-primary text-black font-headline font-black py-3 px-6 uppercase"
                  >
                    MEDIR A ALGUIEN
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {squad.map((member) => {
                      const c = getCategoria(member.porcentaje);
                      return (
                        <motion.div
                          key={member.id}
                          initial={{ opacity: 0, x: -30 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 30 }}
                          layout
                          className="bg-surface-container flex items-center gap-4 p-4"
                          style={{ borderLeft: `4px solid ${c.colorHex}` }}
                        >
                          <div
                            className="w-12 h-12 flex items-center justify-center bg-background font-headline font-black text-sm"
                            style={{
                              color: c.colorHex,
                              border: `1px solid ${c.colorHex}33`,
                            }}
                          >
                            {member.porcentaje}%
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-headline font-bold uppercase leading-tight truncate">
                              {member.nombre}
                            </div>
                            <div className="text-[10px] text-outline-variant font-bold uppercase">
                              {getMemberEstado(member.porcentaje)}
                            </div>
                          </div>
                          <span
                            className="material-symbols-outlined"
                            style={{ color: c.colorHex }}
                          >
                            {c.icon}
                          </span>
                          <button
                            onClick={() => removeFromSquad(member.id)}
                            className="text-outline-variant hover:text-tertiary transition-colors"
                          >
                            <span className="material-symbols-outlined text-lg">
                              close
                            </span>
                          </button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}

              {/* Promedio */}
              {squad.length > 0 && (
                <motion.div
                  layout
                  className={`p-4 flex justify-between items-center shadow-[8px_8px_0px_#003851] ${
                    promedioGrupal > 70
                      ? "bg-tertiary"
                      : promedioGrupal > 50
                        ? "bg-primary"
                        : "bg-secondary"
                  }`}
                >
                  <span
                    className={`font-headline font-black uppercase italic ${
                      promedioGrupal > 70
                        ? "text-on-tertiary"
                        : "text-on-secondary"
                    }`}
                  >
                    MUFA GRUPAL
                  </span>
                  <span
                    className={`font-headline font-black text-3xl ${
                      promedioGrupal > 70
                        ? "text-on-tertiary"
                        : "text-on-secondary"
                    }`}
                  >
                    {promedioGrupal}%
                  </span>
                </motion.div>
              )}

              {/* Actions */}
              <button
                onClick={() => {
                  setNombre("");
                  setScreen("home");
                }}
                className="w-full border-2 border-secondary text-secondary font-headline font-black py-4 uppercase flex items-center justify-center gap-2 hover:bg-secondary hover:text-black transition-colors"
              >
                <span className="material-symbols-outlined">person_add</span>
                MEDIR A OTRO
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ─── SHARE TOAST ─────────────────────────────────── */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-secondary text-on-secondary font-headline font-black px-6 py-3 uppercase text-sm shadow-xl z-[60]"
          >
            Imagen descargada!
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
