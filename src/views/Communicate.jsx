import { useState } from "react";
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

  return (
    <div className="bg-white mx-4 rounded-3xl shadow-md min-h-[60vh] pb-8 flex flex-col items-center justify-center mt-32 relative mb-28">
      <div className=" w-full flex justify-between items-center px-6 absolute top-8">
        <button
          onClick={() => setOpcion(opcion === "hablar" ? "" : "hablar")}
          className={`px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
            opcion === "hablar"
              ? "bg-univoz-primary text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          <img
            src={talk}
            alt="icono de grabar"
            className={`w-7 h-7 ${opcion === "hablar" ? "brightness-0 invert" : ""}`}
          />
        </button>
        <button
          onClick={() => setOpcion(opcion === "escuchar" ? "" : "escuchar")}
          className={`px-6 py-2 rounded-full font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 ${
            opcion === "escuchar"
              ? "bg-univoz-primary text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          <img
            src={sound}
            alt="icono de escuchar"
            className={`w-7 h-7 ${opcion === "escuchar" ? "brightness-0 invert" : ""}`}
          />
        </button>
      </div>

      <div className="w-full h-80 rounded-2xl overflow-hidden mb-4 bg-univoz-bg">
        <Canvas camera={{ position: [0, 1, 2], fov: 45 }}>
          <ambientLight intensity={0.2} />
          <directionalLight position={[2, 5, 2]} intensity={2} />
          <pointLight position={[-2, 1, -1]} intensity={1} color="#ffffff" />
          <Avatar
            texto={texto}
            reproduciendo={reproduciendo}
            velocidad={velocidad}
            setReproduciendo={setReproduciendo}
          />

          <OrbitControls
            target={[0, 0, 0]} // <--- Corregido de target0 a target
            enablePan={false}
            minDistance={0.3}
            maxDistance={2}
            makeDefault
          />
        </Canvas>
      </div>

      {/* ... resto de tu código (Modos, Velocidad, Input, Teclado) ... */}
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
        placeholder="Escribe tu Frase/Palabra..."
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
      />
    </div>
  );
}
