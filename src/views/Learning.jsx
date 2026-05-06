import { useState } from "react";
import play from "../assets/play.png";
import stop from "../assets/pause.png";
import repeat from "../assets/repeat.png";
import right from "../assets/right.png";
import left from "../assets/left.png";
import modelo3D from "../assets/modelo3D.png";
import { useNavigate } from "react-router-dom";

export default function Learning() {
  const [botonActivo, setBotonActivo] = useState("");
  const [velocidad, setVelocidad] = useState(1);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col pb-28">

      {/* Sub-header con botón de regreso */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-2">
        <button
          onClick={() => navigate("/perfil")}
          className="w-10 h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 shadow-sm hover:shadow-md transition-shadow"
        >
          ←
        </button>
        <div>
          <h2 className="text-lg font-extrabold text-gray-900 leading-tight">Aprender LSM</h2>
          <p className="text-xs text-gray-400">Lengua de Señas Mexicana</p>
        </div>
      </div>

      {/* Card principal */}
      <div className="mx-4 mt-2 bg-white rounded-3xl shadow-md flex flex-col items-center py-8 px-6 relative gap-6">

        {/* Navegación anterior/siguiente */}
        <div className="w-full flex justify-between items-center absolute top-6 px-6">
          <button className="flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm bg-[#f5f3ff] text-[#503980] shadow-sm active:bg-[#503980] active:text-white transition-colors group">
            <img src={left} alt="anterior" className="w-5 h-5 group-active:brightness-0 group-active:invert" />
            Anterior
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm bg-[#f5f3ff] text-[#503980] shadow-sm active:bg-[#503980] active:text-white transition-colors group">
            Siguiente
            <img src={right} alt="siguiente" className="w-5 h-5 group-active:brightness-0 group-active:invert" />
          </button>
        </div>

        {/* Imagen modelo 3D */}
        <div className="mt-12 w-48 h-48 rounded-2xl overflow-hidden flex items-center justify-center bg-[#f5f3ff]">
          <img src={modelo3D} alt="modelo 3D" className="w-full h-full object-contain" />
        </div>

        {/* Controles de reproducción */}
        <div className="flex gap-3 mt-2">
          <button
            onClick={() => setBotonActivo("reproducir")}
            className={`flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm shadow-sm transition-all duration-200 ${
              botonActivo === "reproducir"
                ? "bg-[#503980] text-white"
                : "bg-[#f5f3ff] text-[#503980]"
            }`}
          >
            <img src={play} alt="play" className={`w-5 h-5 ${botonActivo === "reproducir" ? "brightness-0 invert" : ""}`} />
            Reproducir
          </button>

          <button
            onClick={() => setBotonActivo("pausar")}
            className={`flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm shadow-sm transition-all duration-200 ${
              botonActivo === "pausar"
                ? "bg-[#503980] text-white"
                : "bg-[#f5f3ff] text-[#503980]"
            }`}
          >
            <img src={stop} alt="pausa" className={`w-5 h-5 ${botonActivo === "pausar" ? "brightness-0 invert" : ""}`} />
            Pausar
          </button>

          <button className="flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm bg-[#f5f3ff] text-[#503980] shadow-sm active:bg-[#503980] active:text-white transition-colors group">
            <img src={repeat} alt="repetir" className="w-5 h-5 group-active:brightness-0 group-active:invert" />
            Repetir
          </button>
        </div>

        {/* Slider de velocidad */}
        <div className="flex flex-col items-center w-full max-w-xs gap-2">
          <div className="flex justify-between w-full text-xs text-gray-500 font-medium">
            <span>Velocidad</span>
            <span className="font-bold text-[#503980]">{velocidad}x</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={velocidad}
            onChange={(e) => setVelocidad(parseFloat(e.target.value))}
            className="w-full accent-[#503980]"
          />
        </div>
      </div>
    </div>
  );
}
