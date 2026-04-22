import { useState, useEffect, useRef } from "react";
import talk from "../assets/talk.png";
import sound from "../assets/sound.png";
import Teclado from "../components/Teclado";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Avatar from "../components/ui/Avatar";
import { useGLTF, Outlines } from "@react-three/drei";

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

  // Sincronizar refs con estados
  useEffect(() => { opcionRef.current = opcion; }, [opcion]);
  useEffect(() => { modoRef.current = modo; }, [modo]);

  // --- FUNCIÓN ESCUCHAR (TTS) ---
  const speakTexto = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setOpcion("");
      return;
    }
    // Leer el texto (convertir el formato H-O-L-A a "H O L A" para mejor pronunciación)
    const textToRead = texto
      ? texto.replace(/-/g, " ")
      : "No hay texto que leer";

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

  // Limpiar TTS al desmontar
  useEffect(() => {
    // Cargar Diccionario de Señas Entrenadas
    try {
      const saved = localStorage.getItem("trained_signs_lsm");
      if (saved) setTrainedDict(JSON.parse(saved));
    } catch(e) { console.error("Error cargando dict", e); }

    // Configuración de Reconocimiento de VozspeakTexto();
    if (opcion === "escuchar") speakTexto();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opcion]);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Tu navegador no soporta reconocimiento de voz. Prueba con Google Chrome.");
      return;
    }

    // Crear instancia nueva cada vez para evitar estado sucio
    const rec = new SpeechRecognition();
    rec.lang = "es-MX";
    rec.continuous = false;
    rec.interimResults = false;
    recognitionRef.current = rec;

    rec.onstart = () => {
      isListeningRef.current = true;
      setIsListening(true);
    };

    rec.onresult = (event) => {
      const result = event.results[0][0].transcript;
      const cleanText = result.toUpperCase().replace(/[.,!?\u00bf\u00a1;:]/g, "").trim();

      // En modo deletreo: separar cada letra de cada palabra con guiones
      // Ej: "hola" -> "H-O-L-A", "hola mundo" -> "H-O-L-A M-U-N-D-O"
      let formatted;
      if (modoRef.current === "deletreo") {
        formatted = cleanText
          .split(" ")
          .map(word => word.split("").join("-"))
          .join(" ");
      } else {
        formatted = cleanText;
      }

      setTexto(formatted);
      setReproduciendo(true);
      stopListening();
    };

    rec.onerror = (e) => {
      console.error("STT Error:", e.error);
      if (e.error !== "aborted") stopListening();
    };

    rec.onend = () => {
      // Si sigue en modo escuchar, reiniciar automáticamente
      if (opcionRef.current === "hablar") {
        setTimeout(() => {
          if (opcionRef.current === "hablar") rec.start();
        }, 200);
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
    if (opcion === "hablar") {
      startListening();
    } else {
      stopListening();
    }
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
      
      utterance.onend = () => {
        if (active && sosActive) {
          setTimeout(screamHelp, 500); // Pequeña pausa entre gritos
        }
      };

      utterance.onerror = (e) => {
        console.error("SOS Synth Error:", e);
        if (active && sosActive) setTimeout(screamHelp, 1000);
      };

      window.speechSynthesis.speak(utterance);
    };

    if (sosActive) {
      window.speechSynthesis.cancel(); 
      screamHelp();
    } else {
      window.speechSynthesis.cancel();
    }

    return () => {
      active = false;
      window.speechSynthesis.cancel();
    };
  }, [sosActive]);

  const botonesDeletreo = [
    "Q",
    "W",
    "E",
    "R",
    "T",
    "Y",
    "U",
    "I",
    "O",
    "P",
    "A",
    "S",
    "D",
    "F",
    "G",
    "H",
    "J",
    "K",
    "L",
    "Ñ",
    "Z",
    "X",
    "C",
    "V",
    "B",
    "N",
    "M",
  ];
  const botonesPalabras = ["HOLA", "GRACIAS", "POR FAVOR", "ADIOS", "LSM"];

  return (
    <div className={`mx-4 rounded-3xl shadow-md pb-8 flex flex-col items-center mt-32 relative mb-28 transition-all duration-300 ${sosActive ? 'bg-red-50 animate-flash-red ring-8 ring-red-500' : 'bg-white'}`}>

      {/* --- FILA SUPERIOR: Botones de control (FUERA del canvas, flujo normal) --- */}
      <div className="w-full flex justify-between items-center px-6 pt-6 pb-2">
        <div className="flex gap-2">
           <button
             onClick={() => isListening ? stopListening() : setOpcion("hablar")}
             className={`px-4 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-all duration-300 ${
               isListening
                 ? "bg-red-500 text-white"
                 : "bg-univoz-bg text-univoz-dark"
             }`}
           >
             <span className={`w-3 h-3 rounded-full flex-shrink-0 ${
               isListening ? "bg-white animate-ping" : "bg-red-400"
             }`} />
             <img src={talk} alt="grabar" className={`w-6 h-6 ${isListening ? "brightness-0 invert" : ""}`} />
             {isListening && <span className="text-[10px] font-bold tracking-wide">ESCUCHANDO...</span>}
           </button>
           <button
             onClick={() => setOpcion(opcion === "escuchar" ? "" : "escuchar")}
             className={`px-4 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
               isSpeaking ? "bg-univoz-primary text-white" : "bg-univoz-bg text-univoz-dark"
             }`}
           >
             <img src={sound} alt="escuchar" className={`w-6 h-6 ${isSpeaking ? "brightness-0 invert animate-bounce" : ""}`} />
             {isSpeaking && <span className="text-[10px] font-bold">LEYENDO...</span>}
           </button>
        </div>
        {/* BOTON SOS */}
        <button 
           onClick={() => setSosActive(!sosActive)}
           className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-[10px] transition-all duration-300 shadow-xl border-4 ${sosActive ? 'bg-white text-red-600 border-red-600 animate-pulse-sos scale-110' : 'bg-red-600 text-white border-white'}`}
        >
          {sosActive ? 'STOP' : 'SOS'}
        </button>
      </div>

      {/* --- CANVAS 3D --- */}
      <div className="w-full h-80 rounded-2xl overflow-hidden bg-univoz-bg mx-4">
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

          <OrbitControls
            target={[0, 0.1, 0]}
            enablePan={false}
            minDistance={0.5}
            maxDistance={0.8}
            makeDefault
          />
        </Canvas>
      </div>

      <div className="flex gap-2 mt-2 items-center">
        <h1 className="text-m">Selecciona el modo :</h1>
        <button
          onClick={() => setModo("deletreo")}
          className={`px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
            modo === "deletreo"
              ? "bg-univoz-primary text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          Deletreo
        </button>
        <button
          onClick={() => setModo("palabra")}
          className={`px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
            modo === "palabra"
              ? "bg-univoz-primary text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          Palabra
        </button>
      </div>

      <div className="flex flex-col items-center mt-8 w-64">
        <label>Velocidad de señas : {velocidad}x </label>
        <input
          type="range"
          min={0.5}
          max={2}
          step={0.1}
          value={velocidad}
          onChange={(e) => setVelocidad(parseFloat(e.target.value))}
          className="accent-univoz-primary"
        />
      </div>

      <input
        type="text"
        placeholder="Preciona tu(s) Letra(s)/Palabra..."
        readOnly
        value={texto}
        className={`w-11/12 bg-gray-100 rounded-full px-4 py-3 mt-4 text-center border-2 outline-none ${
          texto !== "" ? "border-univoz-primary" : "border-gray-400"
        }`}
      />

      <Teclado
        texto={texto}
        setTexto={setTexto}
        reproduciendo={reproduciendo}
        setReproduciendo={setReproduciendo}
        modo={modo}
      />
    </div>
  );
}
