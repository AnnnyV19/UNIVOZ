import play from "../assets/play.png";
import stop from "../assets/pause.png";
import repeat from "../assets/repeat.png";
import right from "../assets/right.png";
import left from "../assets/left.png";
import modelo3D from "../assets/modelo3D.png";
import { useState } from "react";

export default function Learning() {
  const [botonActivo, setBotonActivo] = useState("");

  const [velocidad, setVelocidad] = useState(1);
  return (
    <div className="bg-white mx-4 rounded-3xl shadow-md h-[60vh] flex flex-col items-center justify-center mt-32 relative">
      <div className=" w-full flex justify-between items-center px-6 absolute top-8">
        <button className="px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200  bg-univoz-bg text-univoz-dark active:bg-univoz-primary active:text-white group">
          <img
            src={left}
            alt="icono de repetir"
            className="w-7 h-7 group group-active:brightness-0 group-active:invert"
          />
          Anterior
        </button>
        <button className="px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200  bg-univoz-bg text-univoz-dark active:bg-univoz-primary active:text-white group">
          <img
            src={right}
            alt="icono de repetir"
            className="w-7 h-7 group group-active:brightness-0 group-active:invert"
          />
          Siguiente
        </button>
      </div>
      <div>
        <img src={modelo3D} alt="modelo 3D" className="w-50 h-50 " />
      </div>

      <div className="flex gap-4 mt-8">
        <button
          onClick={() => setBotonActivo("reproducir")}
          className={`px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
            botonActivo === "reproducir"
              ? "bg-univoz-primary text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          <img
            src={play}
            alt="icono de play"
            className={`w-7 h-7 ${botonActivo === "reproducir" ? "brightness-0 invert" : ""}`}
          />
          Reproducir
        </button>
        <button
          onClick={() => setBotonActivo("pausar")}
          className={`px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
            botonActivo === "pausar"
              ? "bg-univoz-primary text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          <img
            src={stop}
            alt="icono de pausa"
            className={`w-7 h-7 ${botonActivo === "pausar" ? "brightness-0 invert" : ""}`}
          />
          Pausar
        </button>
        <button className="px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200  bg-univoz-bg text-univoz-dark active:bg-univoz-primary active:text-white group">
          <img
            src={repeat}
            alt="icono de repetir"
            className="w-7 h-7 group group-active:brightness-0 group-active:invert"
          />
          Repetir
        </button>
      </div>
      <div className="flex flex-col items-center mt-8 w-64">
        <label>Velocidad de senas {velocidad}</label>
        <input
          type="range"
          min={0.5}
          max={2}
          step={0.1}
          value={velocidad}
          onChange={(e) => setVelocidad(e.target.value)}
          className="accent-univoz-primary"
        />
      </div>
    </div>
  );
}
