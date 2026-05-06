import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";

export default function Splash() {
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const hasInteracted = useRef(false);

  const activateBlindMode = () => {
    const msg = new SpeechSynthesisUtterance(
      "Bienvenido a Univoz. Modo ciego activado. Di Comenzar para continuar, o di Cómo funciona para escuchar más información."
    );
    msg.lang = "es-MX";
    window.speechSynthesis.speak(msg);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "es-MX";
    recognition.onresult = (e) => {
      const said = e.results[0][0].transcript.toLowerCase();
      if (said.includes("comenzar")) navigate("/perfil");
      if (said.includes("funciona")) navigate("/como-funciona");
    };
    recognition.start();
  };

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (!hasInteracted.current) {
        activateBlindMode();
      }
    }, 10000);

    return () => clearTimeout(timerRef.current);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-12"
      style={{ background: "linear-gradient(180deg, #3a2960, #503980)" }}>

      {/* Logo + texto */}
      <motion.div
        className="flex flex-col items-center gap-4 text-white text-center"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center text-6xl shadow-xl">
          🤟
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight">Univoz</h1>
        <p className="text-lg opacity-90">Comunicación sin barreras</p>
        <p className="text-sm opacity-70">Lenguaje de Señas Mexicano 🤍</p>
      </motion.div>

      {/* Botones */}
      <motion.div
        className="flex flex-col gap-4 w-full max-w-xs"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          duration: 0.6,
          delay: 0.3,
          ease: "easeOut",
          type: "spring",
          bounce: 0.45,
        }}
      >
        <motion.button
          className="w-full py-5 rounded-2xl bg-white text-univoz-dark font-bold text-lg shadow-lg"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            hasInteracted.current = true;
            clearTimeout(timerRef.current);
            navigate("/perfil");
          }}
        >
          Comenzar
        </motion.button>

        <motion.button
          className="w-full py-5 rounded-2xl font-semibold text-lg text-white"
          style={{ background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.35)" }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            hasInteracted.current = true;
            clearTimeout(timerRef.current);
            navigate("/como-funciona");
          }}
        >
          ¿Cómo funciona?
        </motion.button>
      </motion.div>
    </div>
  );
}
