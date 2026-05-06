import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function TextToSpeech() {
    const [text, setText] = useState("");
    const [listening, setListening] = useState(false);
    const recognitionRef = useRef(null);
    const navigate = useNavigate();
    const isListeningRef = useRef(false);

    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Tu navegador no soporta reconocimiento de voz");
            return;
        }
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = "es-MX";
        recognitionRef.current.continuous = true;
        recognitionRef.current.onstart = () => {
            setListening(true);
            isListeningRef.current = true;
        };
        recognitionRef.current.onend = () => {
            if (isListeningRef.current) {
                recognitionRef.current.start();
            } else {
                setListening(false);
            }
        };
        recognitionRef.current.onresult = (e) => {
            setText(e.results[0][0].transcript);
        };
        recognitionRef.current.start();
    };

    const stopListening = () => {
        isListeningRef.current = false;
        recognitionRef.current?.stop();
        setListening(false);
    };

    const speak = () => {
        if (!text.trim()) return;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "es-MX";
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="min-h-screen flex flex-col" style={{ background: "#f5f3ff" }}>

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 bg-white shadow-sm">
                <button
                    onClick={() => navigate("/perfil")}
                    className="flex items-center gap-2 px-5 py-2 rounded-full font-semibold text-sm shadow"
                    style={{ color: "#503980", border: "2px solid #503980" }}
                >
                    ← Volver
                </button>
                <h1 className="text-lg font-extrabold" style={{ color: "#503980" }}>UNIVOZ</h1>
                <div className="w-20" />
            </div>

            {/* Content */}
            <div className="flex flex-col items-center gap-6 px-6 pt-8 flex-1">

                <div className="w-full max-w-xl bg-white rounded-3xl shadow-md p-6 flex flex-col gap-4">
                    <h2 className="text-xl font-bold text-center" style={{ color: "#503980" }}>
                        Escribe para escuchar
                    </h2>

                    <textarea
                        className="w-full border-2 rounded-2xl p-4 text-gray-700 bg-white focus:outline-none focus:ring-2 resize-none"
                        style={{ borderColor: "#503980" }}
                        rows={6}
                        placeholder="Escribe aquí tu mensaje..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={speak}
                            className="w-full py-4 rounded-2xl font-bold text-white text-base shadow"
                            style={{ background: "#503980" }}
                        >
                            🔊 Leer en voz alta
                        </button>

                        <button
                            onClick={listening ? stopListening : startListening}
                            className="w-full py-4 rounded-2xl font-bold text-white text-base shadow"
                            style={{ background: listening ? "#dc2626" : "#503980" }}
                        >
                            {listening ? "🎙️ Escuchando... (toca para detener)" : "🎤 Dictar con voz"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Boton emergencia */}
            <div className="flex justify-center pb-8 pt-4">
                <button
                    className="px-10 py-4 rounded-full font-extrabold text-white text-lg shadow-lg"
                    style={{ background: "#dc2626" }}
                >
                    🚨 Emergencia
                </button>
            </div>
        </div>
    );
}
