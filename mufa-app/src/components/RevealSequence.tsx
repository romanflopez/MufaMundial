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
