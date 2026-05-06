import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import talk from "../assets/talk.png";
import sound from "../assets/sound.png";
import Teclado from "../components/Teclado";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Avatar from "../components/ui/Avatar";

export default function Communicate() {
  const [modo, setModo] = useState("deletreo");
  const [opcion, setOpcion] = useState("");
  const [velocidad, setVelocidad] = useState(1);
  const [texto, setTexto] = useState("");
  const [reproduciendo, setReproduciendo] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [trainedDict, setTrainedDict] = useState({});
  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);
  const opcionRef = useRef("");
  const [isListening, setIsListening] = useState(false);
  const modoRef = useRef("deletreo");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { opcionRef.current = opcion; }, [opcion]);
  useEffect(() => { modoRef.current = modo; }, [modo]);

  const speakTexto = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setOpcion("");
      return;
    }
    const textToRead = texto ? texto.replace(/-/g, " ") : "No hay texto que leer";
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "es-MX";
    utterance.rate = Math.max(0.5, velocidad * 0.7);
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => { setIsSpeaking(false); setOpcion(""); };
    utterance.onerror = () => { setIsSpeaking(false); setOpcion(""); };
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("trained_signs_lsm");
      if (saved) setTrainedDict(JSON.parse(saved));
    } catch(e) { console.error("Error cargando dict", e); }
    if (opcion === "escuchar") speakTexto();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opcion]);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Tu navegador no soporta reconocimiento de voz. Prueba con Google Chrome.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "es-MX";
    rec.continuous = false;
    rec.interimResults = false;
    recognitionRef.current = rec;
    rec.onstart = () => { isListeningRef.current = true; setIsListening(true); };
    rec.onresult = (event) => {
      const result = event.results[0][0].transcript;
      const cleanText = result.toUpperCase().replace(/[.,!?¿¡;:]/g, "").trim();
      let formatted;
      if (modoRef.current === "deletreo") {
        formatted = cleanText.split(" ").map(word => word.split("").join("-")).join(" ");
      } else {
        formatted = cleanText;
      }
      setTexto(formatted);
      setReproduciendo(true);
      stopListening();
    };
    rec.onerror = (e) => { if (e.error !== "aborted") stopListening(); };
    rec.onend = () => {
      if (opcionRef.current === "hablar") {
        setTimeout(() => { if (opcionRef.current === "hablar") rec.start(); }, 200);
      } else {
        isListeningRef.current = false;
        setIsListening(false);
      }
    };
    rec.start();
  };

  const stopListening = () => {
    setOpcion("");
    setIsListening(false);
    isListeningRef.current = false;
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch(e) {}
      recognitionRef.current = null;
    }
  };

  useEffect(() => {
    if (opcion === "hablar") startListening();
    else stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opcion]);

  useEffect(() => {
    let active = true;
    const screamHelp = () => {
      if (!active || !sosActive) return;
      const utterance = new SpeechSynthesisUtterance("¡AYUDA! ¡NECESITO ASISTENCIA!");
      utterance.lang = "es-MX";
      utterance.rate = 1.3;
      utterance.pitch = 1.2;
      utterance.volume = 1;
      utterance.onend = () => { if (active && sosActive) setTimeout(screamHelp, 500); };
      utterance.onerror = (e) => { if (active && sosActive) setTimeout(screamHelp, 1000); };
      window.speechSynthesis.speak(utterance);
    };
    if (sosActive) { window.speechSynthesis.cancel(); screamHelp(); }
    else window.speechSynthesis.cancel();
    return () => { active = false; window.speechSynthesis.cancel(); };
  }, [sosActive]);

  return (
    <div className={`min-h-screen flex flex-col pb-28 transition-all duration-300 ${sosActive ? "bg-red-50" : "bg-[#fafafa]"}`}>

      {/* Sub-header con botón de regreso */}
      <div className="flex items-center justify-between px-5 pt-6 pb-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/perfil")}
            className="w-10 h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 shadow-sm hover:shadow-md transition-shadow"
          >
            ←
          </button>
          <div>
            <h2 className="text-lg font-extrabold text-gray-900 leading-tight">Comunicarse</h2>
            <p className="text-xs text-gray-400">Avatar en Lengua de Señas</p>
          </div>
        </div>

        {/* Botón SOS */}
        <button
          onClick={() => setSosActive(!sosActive)}
          className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-[11px] transition-all duration-300 shadow-xl border-4 ${
            sosActive
              ? "bg-white text-red-600 border-red-600 animate-pulse-sos scale-110"
              : "bg-red-600 text-white border-white"
          }`}
        >
          {sosActive ? "STOP" : "SOS"}
        </button>
      </div>

      {/* Card principal */}
      <div className={`mx-4 bg-white rounded-3xl shadow-md flex flex-col overflow-hidden transition-all duration-300 ${sosActive ? "ring-4 ring-red-400 animate-flash-red" : ""}`}>

        {/* Controles de voz */}
        <div className="flex gap-2 px-5 pt-4 pb-2">
          <button
            onClick={() => isListening ? stopListening() : setOpcion("hablar")}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm shadow-sm transition-all duration-200 ${
              isListening ? "bg-red-500 text-white" : "bg-[#f5f3ff] text-[#503980]"
            }`}
          >
            <span className={`w-3 h-3 rounded-full flex-shrink-0 ${isListening ? "bg-white animate-ping" : "bg-red-400"}`} />
            <img src={talk} alt="grabar" className={`w-5 h-5 ${isListening ? "brightness-0 invert" : ""}`} />
            {isListening ? <span className="text-[10px] font-bold tracking-wide">ESCUCHANDO...</span> : <span>Dictar</span>}
          </button>

          <button
            onClick={() => setOpcion(opcion === "escuchar" ? "" : "escuchar")}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm shadow-sm transition-all duration-200 ${
              isSpeaking ? "bg-[#503980] text-white" : "bg-[#f5f3ff] text-[#503980]"
            }`}
          >
            <img src={sound} alt="escuchar" className={`w-5 h-5 ${isSpeaking ? "brightness-0 invert animate-bounce" : ""}`} />
            {isSpeaking ? <span className="text-[10px] font-bold">LEYENDO...</span> : <span>Escuchar</span>}
          </button>
        </div>

        {/* Canvas 3D */}
        <div className="w-full h-72 bg-[#f5f3ff]">
          <Canvas camera={{ position: [0, 1, 2], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 2, 2]} intensity={2.5} />
            <pointLight position={[-3, 2, -2]} intensity={4} color="white" />
            <Avatar
              texto={texto}
              reproduciendo={reproduciendo}
              velocidad={velocidad}
              setReproduciendo={setReproduciendo}
              trainedDict={trainedDict}
            />
            <OrbitControls target={[0, 0.1, 0]} enablePan={false} minDistance={0.5} maxDistance={0.8} makeDefault />
          </Canvas>
        </div>

        {/* Modo y velocidad */}
        <div className="px-5 pt-4 pb-2 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-600">Modo:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setModo("deletreo")}
                className={`px-4 py-1.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                  modo === "deletreo" ? "bg-[#503980] text-white shadow-sm" : "bg-[#f5f3ff] text-[#503980]"
                }`}
              >Deletreo</button>
              <button
                onClick={() => setModo("palabra")}
                className={`px-4 py-1.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                  modo === "palabra" ? "bg-[#503980] text-white shadow-sm" : "bg-[#f5f3ff] text-[#503980]"
                }`}
              >Palabra</button>
            </div>
          </div>

          <div className="flex flex-col gap-1 pb-1">
            <div className="flex justify-between text-xs text-gray-500 font-medium">
              <span>Velocidad de señas</span>
              <span className="font-bold text-[#503980]">{velocidad}x</span>
            </div>
            <input
              type="range" min={0.5} max={2} step={0.1} value={velocidad}
              onChange={(e) => setVelocidad(parseFloat(e.target.value))}
              className="accent-[#503980]"
            />
          </div>
        </div>

        {/* Input de texto */}
        <div className="px-5 pb-2">
          <input
            type="text"
            placeholder="Presiona tu(s) Letra(s)/Palabra..."
            readOnly
            value={texto}
            className={`w-full bg-[#f5f3ff] rounded-2xl px-4 py-3 text-center border-2 outline-none font-semibold text-gray-700 transition-colors ${
              texto !== "" ? "border-[#503980]" : "border-transparent"
            }`}
          />
        </div>

        {/* Teclado */}
        <Teclado
          texto={texto}
          setTexto={setTexto}
          reproduciendo={reproduciendo}
          setReproduciendo={setReproduciendo}
          modo={modo}
        />
      </div>
    </div>
  );
}
