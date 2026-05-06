import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import cameraIcon from "../assets/camera.png";
import deleteIcon from "../assets/delete.png";
import soundIcon from "../assets/sound.png";
import { FilesetResolver, HandLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";
import { 
  detectSignLSM, 
  detectFromTrained, 
  normalizeLandmarks,
  compressToTemporalBins,
  normalizeSequence,
  detectDynamicFromTrained
} from "../utils/signDetector";

export default function Translate() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const [textMode, setTextMode] = useState("letras"); // 'letras', 'palabras', o 'entrenar'
  const [textoTraducido, setTextoTraducido] = useState("");
  const [handedness, setHandedness] = useState("Ambas");
  const [trainType, setTrainType] = useState("letra"); // 'letra' o 'palabra'

  const landmarkerRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const requestRef = useRef();
  const lastVideoTimeRef = useRef(-1);
  
  // Memoria Local y Entrenamiento
  const [trainedDictionary, setTrainedDictionary] = useState({});
  const [trainerInput, setTrainerInput] = useState("");
  const currentLandmarksRef = useRef(null); 
  
  // Buffer de Grabación (Para señas con movimiento)
  const [isTrainingSequence, setIsTrainingSequence] = useState(false);
  const sequenceTrainerBuffer = useRef([]);
  const sequenceTrainerInitialPoseRef = useRef(null);
  const currentPoseRef = useRef(null);

  // Ref Mirrors para evitar Bugs de Re-Renders en RequestAnimationFrame
  const isTrainingSeqRef = useRef(false);
  const textModeRef = useRef("letras");
  const isRecordingRef = useRef(false);
  const trainedDictRef = useRef({});
  const autoReadRef = useRef(true);
  const handednessRef = useRef("Ambas");
  const trainTypeRef = useRef("letra");

  // Buffer Rodante de Traducción (Para reconocer movimiento en vivo)
  const rollingHistoryRef = useRef([]);
  const rollingPoseHistoryRef = useRef([]);

  // Estabilizador Predictivo
  const [signStatus, setSignStatus] = useState("");
  const frameCountRef = useRef(0);
  const currentSignRef = useRef(null);
  
  const wordBuilderRef = useRef("");
  const pauseTimerRef = useRef(null);
  
  // Smoothing y Estabilización Pro
  const smoothedLandmarksRef = useRef(null);
  const graceFramesRef = useRef(0); // Para evitar reseteo inmediato (Histéresis)

  // Inicializar tracker y memoria
  useEffect(() => {
    const initializeTracker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );
      landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
      });

      poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
      });
    };
    initializeTracker();

    try {
      const saved = localStorage.getItem("trained_signs_lsm");
      if (saved) {
         setTrainedDictionary(JSON.parse(saved));
         trainedDictRef.current = JSON.parse(saved);
      }
    } catch(e) { console.error("Error cargando diccionario", e); }
  }, []);

  // Mantener los Refs perfectamente en sincronía con el Estado sin reiniciar el bucle de cámara
  useEffect(() => {
    isTrainingSeqRef.current = isTrainingSequence;
    textModeRef.current = textMode;
    isRecordingRef.current = isRecording;
    trainedDictRef.current = trainedDictionary;
    autoReadRef.current = autoRead;
    handednessRef.current = handedness;
    trainTypeRef.current = trainType;
  }, [isTrainingSequence, textMode, isRecording, trainedDictionary, autoRead, handedness, trainType]);

  const decirEnVozAlta = (texto) => {
    if (!autoReadRef.current || !texto) return;
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = "es-MX";
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // Toggle de Grabación
  const toggleTraingCapture = () => {
    if (!trainerInput.trim()) {
      alert("⚠️ Escribe una letra o palabra para guardarla.");
      return;
    }
    
    if (isTrainingSequence) {
      // --- FINALIZAR GRABACIÓN ---
      setIsTrainingSequence(false);
      const wordKey = trainerInput.trim().toUpperCase();
      const dict = { ...trainedDictionary };
      
      const bufferLen = sequenceTrainerBuffer.current.length;
      if (bufferLen < 8) {
         // FUE UN TAP RAPIDO -> Seña Estática
         if(!currentLandmarksRef.current) {
            alert("❌ Manos no detectadas.");
            return;
         }
         if (!dict[wordKey]) dict[wordKey] = { type: trainTypeRef.current, variants: [] };
         dict[wordKey].variants.push(normalizeLandmarks(currentLandmarksRef.current, currentPoseRef.current));
         alert(`📸 Variante Estática (Nº ${dict[wordKey].variants.length}) guardada como ${trainTypeRef.current.toUpperCase()} para "${wordKey}"`);
      } else {
         // FUE UN TAP LARGO (Grabó historial) -> Seña Dinámica
         const bins = compressToTemporalBins(sequenceTrainerBuffer.current, 3);
         const normalizedSeq = normalizeSequence(bins, sequenceTrainerInitialPoseRef.current);
         if (!dict[wordKey]) dict[wordKey] = { type: trainTypeRef.current, variants: [] };
         dict[wordKey].variants.push(normalizedSeq);
         alert(`🎬 Variante en Movimiento (Nº ${dict[wordKey].variants.length}) guardada como ${trainTypeRef.current.toUpperCase()} para "${wordKey}" (${bufferLen} frames)`);
      }
      
      setTrainedDictionary(dict);
      localStorage.setItem("trained_signs_lsm", JSON.stringify(dict));
      setTrainerInput("");
      sequenceTrainerBuffer.current = [];

    } else {
      // --- INICIAR GRABACIÓN ---
      sequenceTrainerBuffer.current = [];
      setIsTrainingSequence(true);
    }
  };

  const deleteTrainedSign = (wordKey) => {
    const dict = { ...trainedDictionary };
    delete dict[wordKey];
    setTrainedDictionary(dict);
    localStorage.setItem("trained_signs_lsm", JSON.stringify(dict));
  };


  const detectFrame = () => {
    if (
      videoRef.current &&
      videoRef.current.readyState >= 2 &&
      landmarkerRef.current &&
      isCameraOn
    ) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      let startTimeMs = performance.now();
      if (lastVideoTimeRef.current !== video.currentTime) {
        lastVideoTimeRef.current = video.currentTime;
        const results = landmarkerRef.current.detectForVideo(video, startTimeMs);
        
        const poseResults = poseLandmarkerRef.current ? poseLandmarkerRef.current.detectForVideo(video, startTimeMs) : null;
        const currentPose = poseResults?.landmarks?.[0] || null;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // -- DIBUJAR REFERENCIA DE POSTURA --
        if (currentPose) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          // Línea entre hombros para indicar "Pecho"
          ctx.moveTo(currentPose[11].x * canvas.width, currentPose[11].y * canvas.height);
          ctx.lineTo(currentPose[12].x * canvas.width, currentPose[12].y * canvas.height);
          ctx.stroke();

          // -- DIBUJAR ROSTRO --
          ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
          [0, 2, 5, 9, 10].forEach(idx => {
            const p = currentPose[idx];
            ctx.beginPath();
            ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, 2 * Math.PI);
            ctx.fill();
          });

          // DIBUJAR ANCLA HOLÍSTICA (Promedio Nariz y Pecho)
          const midHombrosX = (currentPose[11].x + currentPose[12].x) / 2;
          const midHombrosY = (currentPose[11].y + currentPose[12].y) / 2;
          const anchorX = (currentPose[0].x + midHombrosX) / 2;
          const anchorY = (currentPose[0].y + midHombrosY) / 2;

          ctx.strokeStyle = "rgba(255, 255, 0, 0.8)"; // Amarillo para el ancla
          ctx.beginPath();
          ctx.moveTo(anchorX * canvas.width - 10, anchorY * canvas.height);
          ctx.lineTo(anchorX * canvas.width + 10, anchorY * canvas.height);
          ctx.moveTo(anchorX * canvas.width, anchorY * canvas.height - 10);
          ctx.lineTo(anchorX * canvas.width, anchorY * canvas.height + 10);
          ctx.stroke();
        }

        if (results.landmarks && results.landmarks.length > 0) {
          // --- SUAVIZADO EMA (Exponential Moving Average) ---
          const raw = results.landmarks[0];
          if (!smoothedLandmarksRef.current) {
            smoothedLandmarksRef.current = raw.map(p => ({ ...p }));
          } else {
            const alpha = 0.7; // Factor de suavizado (0.7 = 70% nuevo, 30% viejo)
            smoothedLandmarksRef.current = raw.map((p, i) => ({
              x: p.x * alpha + smoothedLandmarksRef.current[i].x * (1 - alpha),
              y: p.y * alpha + smoothedLandmarksRef.current[i].y * (1 - alpha),
              z: p.z * alpha + smoothedLandmarksRef.current[i].z * (1 - alpha),
            }));
          }

          const landmarks = smoothedLandmarksRef.current;
          currentLandmarksRef.current = landmarks; 
          currentPoseRef.current = currentPose;
          
          // CRÍTICO: Clonamos profundamente los nodos espaciales
          const clonedLandmarks = landmarks.map(lm => ({x: lm.x, y: lm.y, z: lm.z}));

          // Lógica de grabación para Señas en Movimiento (Entrenador)
          if (isTrainingSeqRef.current) {
             sequenceTrainerBuffer.current.push(clonedLandmarks);
             if (sequenceTrainerBuffer.current.length === 1) {
                sequenceTrainerInitialPoseRef.current = currentPose;
             }
          }

          // Lógica de Rolling History para evaluar movimiento en Vivo (Traductor)
          if (isRecordingRef.current && textModeRef.current !== 'entrenar') {
             rollingHistoryRef.current.push(clonedLandmarks);
             rollingPoseHistoryRef.current.push(currentPose);
             if (rollingHistoryRef.current.length > 35) {
                rollingHistoryRef.current.shift(); // Mantener buffer max 35
                rollingPoseHistoryRef.current.shift();
             }
          }

          if (pauseTimerRef.current) {
            clearTimeout(pauseTimerRef.current);
            pauseTimerRef.current = null;
          }

          results.landmarks.forEach((landmarks, index) => {
            const handInfo = results.handednesses[index][0].categoryName;
            if (handednessRef.current === 'Diestro' && handInfo !== 'Right') return;
            if (handednessRef.current === 'Zurdo' && handInfo !== 'Left') return;

            // -- DIBUJAR ESQUELETO --
            // Resaltar diferente si está grabando movimiento (Magenta)
            ctx.strokeStyle = isTrainingSeqRef.current ? "#FF00FF" : (textModeRef.current === 'entrenar' ? "#00FFFF" : "#00FF00"); 
            ctx.lineWidth = 4;
            ctx.fillStyle = ctx.strokeStyle;
            
            const draws = [
              [0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], 
              [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]
            ];
            draws.forEach(line => {
              ctx.beginPath();
              ctx.moveTo(landmarks[line[0]].x * canvas.width, landmarks[line[0]].y * canvas.height);
              for(let i=1; i<line.length; i++) {
                ctx.lineTo(landmarks[line[i]].x * canvas.width, landmarks[line[i]].y * canvas.height);
              }
              ctx.stroke();
            });

            landmarks.forEach((p) => {
              ctx.beginPath();
              ctx.arc(p.x * canvas.width, p.y * canvas.height, 5, 0, 2 * Math.PI);
              ctx.fill();
            });

            // -- DETECTAR LETRA O MOVIMIENTO --
            if (isRecordingRef.current && textModeRef.current !== 'entrenar') {
              
              let detected = null;
              
              // Filtrar el diccionario por el modo actual (Solo letras o solo palabras)
              const currentModeType = textModeRef.current === "letras" ? "letra" : "palabra";
              const filteredDict = {};
              Object.entries(trainedDictRef.current).forEach(([key, data]) => {
                // Compatibilidad con formato viejo (array directo) y nuevo (objeto con type)
                const type = data.type || "letra"; 
                const variants = data.variants || data;
                if (type === currentModeType) {
                   filteredDict[key] = variants;
                }
              });

              // 1. Evaluar si hizo una seña Dinámica con la Historia Rodante
              if (!detected && rollingHistoryRef.current.length >= 15) {
                 detected = detectDynamicFromTrained(rollingHistoryRef.current, filteredDict, rollingPoseHistoryRef.current[0]);
              }
              
              // 2. Si no es de movimiento, evaluar como Fotografía Estática KNN con referencia de Postura Actual
              if (!detected) detected = detectFromTrained(landmarks, filteredDict, currentPose);
              
              // 3. Fallback a Heurísticas Duras (Solo en modo Letras)
              if (!detected && textModeRef.current === "letras") detected = detectSignLSM(landmarks);
              
              if (detected) {
                if (currentSignRef.current === detected) {
                  frameCountRef.current += 1;
                  graceFramesRef.current = 0; // Se detectó, reseteamos gracia
                } else {
                  currentSignRef.current = detected;
                  frameCountRef.current = 1;
                  graceFramesRef.current = 0;
                }

                // Estabilizador para Fotografía Estática (Las dinámicas resuelven enseguida al alinear la ventana rodante)
                const targetVariants = trainedDictRef.current[detected]?.variants || trainedDictRef.current[detected];
                const isDynamic = (targetVariants && targetVariants[0]?.length === 5);
                const triggerThreshold = isDynamic ? 3 : 12;

                if (frameCountRef.current === triggerThreshold) {
                  setSignStatus(`Seña: ${detected}`);

                  if (detected.toUpperCase() === "BORRAR") {
                    if (textModeRef.current === "letras") {
                       setTextoTraducido(prev => prev.slice(0, -1));
                    } else if (textModeRef.current === "palabras") {
                       setTextoTraducido(prev => {
                          const arr = prev.trim().split(" ");
                          arr.pop();
                          return arr.join(" ") + (arr.length > 0 ? " " : "");
                       });
                       wordBuilderRef.current = ""; 
                    }
                    decirEnVozAlta("Borrando");
                  } else {
                    const targetVariants = trainedDictRef.current[detected]?.variants || trainedDictRef.current[detected];
                    const isDynamicWord = targetVariants && targetVariants[0]?.length === 5;
                    
                    if (textModeRef.current === "letras") {
                      setTextoTraducido(prev => prev + detected);
                      decirEnVozAlta(detected);
                    } else if (textModeRef.current === "palabras") {
                      if (isDynamicWord) {
                         // Las señas con movimiento normalmente son palabras enteras: Decirlas de inmediato!
                         setTextoTraducido(prev => prev + (prev.endsWith(" ") ? "" : " ") + detected + " ");
                         decirEnVozAlta(detected);
                         wordBuilderRef.current = ""; // Vaciar para que no se repitan después
                      } else {
                         // Señas estáticas: Agrupar Letras
                         wordBuilderRef.current += detected;
                         setTextoTraducido(prev => prev + detected);
                      }
                    }
                  }
                  rollingHistoryRef.current = []; // Reset memory
                  rollingPoseHistoryRef.current = [];
                }
              }
            } else {
               // SI NO SE DETECTA NADA EN ESTE FRAME:
               // Aplicamos histéresis: si llevamos poco perdiéndola, mantenemos el contador
               if (frameCountRef.current > 0 && graceFramesRef.current < 5) {
                  graceFramesRef.current += 1;
               } else {
                  frameCountRef.current = 0;
                  currentSignRef.current = null;
               }
            }
          });
        } else {
          smoothedLandmarksRef.current = null;
          currentLandmarksRef.current = null;
          currentPoseRef.current = null;
          setSignStatus("");
          currentSignRef.current = null;
          frameCountRef.current = 0;
          graceFramesRef.current = 0;
          rollingHistoryRef.current = []; // Manos fuera, limpiar memoria visual
          rollingPoseHistoryRef.current = [];

          if (isRecordingRef.current && textModeRef.current === "palabras" && wordBuilderRef.current.length > 0) {
             if (!pauseTimerRef.current) {
                pauseTimerRef.current = setTimeout(() => {
                   decirEnVozAlta(wordBuilderRef.current);
                   setTextoTraducido(prev => prev + " ");
                   wordBuilderRef.current = "";
                }, 1500); 
             }
          }
        }
      }
    }
    requestRef.current = requestAnimationFrame(detectFrame);
  };

  useEffect(() => {
    if (isCameraOn) {
      if(textModeRef.current === 'entrenar') setIsRecording(false); 
      requestRef.current = requestAnimationFrame(detectFrame);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isCameraOn]); // Ya no se re-inicia por estados!

  useEffect(() => {
    let stream = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) { }
    };

    if (isCameraOn) startCamera();
    else {
      if (videoRef.current) videoRef.current.srcObject = null;
      if (canvasRef.current) canvasRef.current.getContext('2d').clearRect(0,0, canvasRef.current.width, canvasRef.current.height);
      setIsRecording(false);
      setIsTrainingSequence(false);
    }
    return () => { if (stream) stream.getTracks().forEach((track) => track.stop()); };
  }, [isCameraOn]);


  const clearText = () => {
    setTextoTraducido("");
    wordBuilderRef.current = "";
  };

  const toggleRecording = () => {
    if (!isCameraOn && !isRecording) setIsCameraOn(true);
    setIsRecording(!isRecording);
  };

  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col pb-28">

      {/* Sub-header con botón de regreso */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-3">
        <button
          onClick={() => navigate("/perfil")}
          className="w-10 h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 shadow-sm hover:shadow-md transition-shadow"
        >
          ←
        </button>
        <div>
          <h2 className="text-lg font-extrabold text-gray-900 leading-tight">Traducir Señas</h2>
          <p className="text-xs text-gray-400">Detección en tiempo real con IA</p>
        </div>
      </div>

    <div className="flex flex-col gap-3 px-4 animate-fade-in relative z-10 w-full max-w-lg mx-auto">
      
      <div className="flex flex-col md:flex-row gap-2">
         {/* Targeta Control Lateralidad */}
         <div className="bg-white rounded-2xl p-2 md:p-3 shadow-sm flex justify-between items-center px-4 flex-1">
            <span className="font-bold text-[#503980] text-[10px] md:text-xs">Mano Dominante:</span>
            <div className="flex bg-gray-100 rounded-full p-1 relative w-auto">
               <div className={`absolute h-[80%] bg-[#503980] rounded-full transition-all duration-300`}
                  style={{ top: '10%', left: handedness === 'Zurdo' ? '1px' : handedness === 'Ambas' ? '33.33%' : '66%', width: '32%' }}>
               </div>
               <button onClick={() => setHandedness("Zurdo")} className={`px-2 md:px-3 py-1.5 text-[9px] md:text-[10px] font-bold rounded-full relative z-10 transition-colors ${handedness==='Zurdo'?'text-white':'text-gray-500'}`}>Izquierda</button>
               <button onClick={() => setHandedness("Ambas")} className={`px-2 md:px-3 py-1.5 text-[9px] md:text-[10px] font-bold rounded-full relative z-10 transition-colors ${handedness==='Ambas'?'text-white':'text-gray-500'}`}>Ambas</button>
               <button onClick={() => setHandedness("Diestro")} className={`px-2 md:px-3 py-1.5 text-[9px] md:text-[10px] font-bold rounded-full relative z-10 transition-colors ${handedness==='Diestro'?'text-white':'text-gray-500'}`}>Derecha</button>
            </div>
         </div>

         {/* Targeta Control Modo */}
         <div className="bg-white rounded-2xl p-2 md:p-3 shadow-sm flex justify-between items-center px-4 flex-1">
            <span className="font-bold text-[#503980] text-[10px] md:text-xs">Modo IA:</span>
            <div className="flex bg-gray-100 rounded-full p-1 relative w-auto">
               <div className={`absolute h-[80%] bg-[#503980] rounded-full transition-all duration-300`}
                  style={{ top: '10%', left: textMode === 'letras' ? '2px' : textMode === 'palabras' ? '33.33%' : '65%', width: '32%' }}>
               </div>
               <button onClick={() => setTextMode("letras")} className={`px-2 md:px-3 py-1.5 text-[9px] md:text-[10px] font-bold rounded-full relative z-10 transition-colors ${textMode==='letras'?'text-white':'text-gray-500'}`}>Letras</button>
               <button onClick={() => setTextMode("palabras")} className={`px-2 md:px-3 py-1.5 text-[9px] md:text-[10px] font-bold rounded-full relative z-10 transition-colors ${textMode==='palabras'?'text-white':'text-gray-500'}`}>Palabras</button>
               <button onClick={() => setTextMode("entrenar")} className={`px-2 md:px-3 py-1.5 text-[9px] md:text-[10px] font-bold rounded-full relative z-10 transition-colors ${textMode==='entrenar'?'text-white':'text-gray-500'}`}>Entrnr</button>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-3xl p-3 shadow-md flex flex-col gap-3">
        <div className="relative rounded-[1.5rem] overflow-hidden bg-black aspect-[4/4] md:aspect-[4/3] flex items-center justify-center border-4 border-gray-100">
          <video ref={videoRef} autoPlay playsInline muted className="absolute w-full h-full object-cover scale-x-[-1]" />
          <canvas ref={canvasRef} className="absolute w-full h-full object-cover scale-x-[-1] pointer-events-none" />

          {!isCameraOn && <div className="text-gray-500 font-medium z-10 mx-5 text-center">Cámara Apagada. Da tap en ON.</div>}

          {signStatus && isRecording && textMode !== 'entrenar' && (
             <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-[#00FF00] font-bold px-3 py-1 rounded-lg z-20 shadow-md">
                {signStatus}
             </div>
          )}
          {textMode === 'entrenar' && isCameraOn && (
             <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white font-bold px-3 py-1 rounded-lg z-20 shadow-md text-xs flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${isTrainingSequence ? 'bg-fuchsia-500 animate-pulse' : 'bg-cyan-400'}`}></div>
                {isTrainingSequence ? 'GRABANDO GESTO...' : 'Capacitación Local'}
             </div>
          )}

          <button
            onClick={() => setIsCameraOn(!isCameraOn)}
            className={`absolute top-4 right-4 w-12 h-12 md:w-16 md:h-16 rounded-full flex flex-col items-center justify-center shadow-lg transition-colors z-20 ${
              isCameraOn ? "bg-[#B4A0E5] bg-opacity-90" : "bg-gray-300"
            }`}
          >
            <img src={cameraIcon} alt="Cámara" className="w-6 h-6 md:w-8 md:h-8 opacity-80" />
            <span className="text-univoz-dark text-[10px] md:text-xs font-bold leading-tight mt-1">{isCameraOn ? "ON" : "OFF"}</span>
          </button>
        </div>

        <div className="flex justify-between items-center px-1 pb-1 w-full relative h-[60px]">
          {textMode === 'entrenar' ? (
             <div className="w-full flex flex-col gap-2 animate-fade-in">
               <div className="flex bg-gray-100 rounded-xl p-1 w-full justify-between items-center px-4 mb-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Categoría:</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setTrainType("letra")}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-colors ${trainType === 'letra' ? 'bg-univoz-primary text-white shadow-sm' : 'text-gray-400'}`}
                    >
                      LETRA
                    </button>
                    <button 
                      onClick={() => setTrainType("palabra")}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-colors ${trainType === 'palabra' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-400'}`}
                    >
                      PALABRA
                    </button>
                  </div>
               </div>
               <div className="w-full flex items-center gap-2">
                 <input
                   type="text"
                   maxLength={10}
                   className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 uppercase font-bold text-center focus:ring-2 focus:ring-[#5B3E96] outline-none"
                   placeholder="Ej. B, HOLA"
                   value={trainerInput}
                   readOnly={isTrainingSequence}
                   onChange={(e) => setTrainerInput(e.target.value)}
                 />
                 <button 
                    onClick={toggleTraingCapture}
                    className={`${isTrainingSequence ? 'bg-fuchsia-500 hover:bg-fuchsia-600 text-white' : 'bg-[#00FFFF] hover:bg-cyan-300 text-univoz-dark'} font-black px-4 py-3 rounded-xl shadow-md transition transform active:scale-95 text-xs text-center leading-tight`}
                 >
                   {isTrainingSequence ? 'Detener Secuencia' : 'Grabar Seña'}
                 </button>
               </div>
             </div>
          ) : (
            <>
              <button 
                onClick={toggleRecording}
                className={`flex items-center gap-3 text-white px-5 py-3.5 rounded-2xl shadow-md w-full mr-3 transition transform active:scale-95 animate-fade-in ${
                  isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-[#5B3E96] hover:bg-opacity-90'
                }`}>
                <div className={`w-4 h-4 rounded-full transition-colors ${isRecording ? 'bg-white animate-pulse' : 'bg-white rounded-sm'}`}></div>
                <span className="font-semibold text-sm mr-auto">{isRecording ? "Detener Traducción" : "Iniciar Grabación"}</span>
              </button>
              
              <button onClick={() => decirEnVozAlta(textoTraducido)} className="flex-shrink-0 w-14 h-14 bg-[#DDD6FE] rounded-full flex items-center justify-center shadow-md hover:bg-purple-300 transition animate-fade-in">
                <img src={soundIcon} alt="Sonido" className="w-7 h-7 opacity-80 filter brightness-50" />
              </button>
            </>
          )}
        </div>

        {textMode === 'entrenar' && Object.keys(trainedDictionary).length > 0 && (
           <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100 mt-2 animate-fade-in">
              <span className="w-full text-xs font-bold text-gray-400 mb-1">Señas en Base de Datos:</span>
              {Object.entries(trainedDictionary).map(([key, variants]) => (
                 <div key={key} className="bg-univoz-light text-univoz-dark px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-2 shadow-sm">
                    <span>{key} <span className="opacity-50 ml-1">({variants.length})</span></span>
                    <button 
                       onClick={() => deleteTrainedSign(key)} 
                       className="bg-white rounded-full w-4 h-4 flex items-center justify-center text-red-500 hover:text-red-700 hover:scale-110 transition-transform">
                       ✕
                    </button>
                 </div>
              ))}
           </div>
        )}

      </div>

      <div className="bg-[#f5f3ff] border-2 border-[#503980] rounded-2xl p-5 shadow-sm relative min-h-[130px] flex flex-col justify-between">
        <p className="text-[#503980] font-extrabold text-lg leading-tight uppercase pr-8 tracking-wide">
          {textoTraducido || (textMode==='entrenar' ? "ENTRENANDO SEÑAS. LA IA NO TRADUCIRÁ AQUÍ." : "ESPERANDO SEÑAS...")}
        </p>
        
        <div className="flex gap-2 absolute bottom-4 right-4">
          {textoTraducido && (
            <button 
              onClick={clearText} 
              className="bg-white text-univoz-dark text-[10px] font-bold px-3 py-1 rounded-full shadow-sm hover:bg-gray-100 transition-colors uppercase tracking-widest border border-gray-200"
            >
              Limpiar
            </button>
          )}
          <button onClick={clearText} className="hover:scale-110 transition-transform">
            <img src={deleteIcon} alt="Eliminar" className="w-6 h-6 opacity-60 mix-blend-multiply" />
          </button>
        </div>
      </div>

      <div className="bg-[#503980] rounded-2xl px-5 py-3 shadow-md flex items-center justify-between">
        <span className="text-white font-bold text-sm tracking-wide">LECTURA AUTOMATICA</span>
        <div className="flex items-center gap-2">
          <span className="text-univoz-light text-[10px] md:text-xs font-medium tracking-wide">(VOZ)</span>
          <button
            onClick={() => setAutoRead(!autoRead)}
            className={`w-12 h-6 rounded-full p-1 relative flex items-center transition-colors duration-300 shadow-inner ${
              autoRead ? "bg-[#DDD6FE]" : "bg-gray-400"
            }`}
          >
            <div className={`w-4 h-4 bg-[#5B3E96] rounded-full transform transition-transform duration-300 ${autoRead ? "translate-x-6" : "translate-x-0"}`}></div>
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
