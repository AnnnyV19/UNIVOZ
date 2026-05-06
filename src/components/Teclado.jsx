import { useState } from "react";

export default function Teclado({
  texto,
  setTexto,
  reproduciendo,
  setReproduciendo,
  modo = "deletreo",
}) {
  const abecedario = [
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

  const palabrasLSM = ["HOLA", "GRACIAS", "POR FAVOR", "ADIOS", "LSM"];

  const manejarClickBoton = (valor) => {
    if (modo === "deletreo") {
      setTexto((prevTexto) =>
        prevTexto === "" ? valor : prevTexto + "-" + valor,
      );
    } else {
      setTexto(valor);
    }
  };

  const manejarBorrar = () => {
    setTexto((prevTexto) => {
      if (prevTexto.length === 0) return "";

      return prevTexto.includes("-") ? prevTexto.slice(0, -2) : "";
    });
  };

  return (
    <div className="w-full mt-6 px-4">
      <div
        className={
          modo === "deletreo"
            ? "grid grid-cols-10 gap-2"
            : "flex flex-wrap justify-center gap-3"
        }
      >
        {(modo === "deletreo" ? abecedario : palabrasLSM).map((item) => (
          <button
            key={item}
            onClick={() => manejarClickBoton(item)}
            className={`bg-[#f5f3ff] text-[#503980] rounded-xl font-bold shadow-sm active:bg-[#503980] active:text-white transition-colors 
              ${modo === "deletreo" ? "py-2 text-sm" : "px-4 py-3 text-base min-w-[100px]"}`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex justify-between gap-2 mt-4 pb-2">
        <button
          onClick={manejarBorrar}
          className="bg-[#503980] text-white flex-1 py-3 rounded-full font-semibold shadow-sm active:bg-[#3a2960] transition-all text-sm"
        >
          Borrar
        </button>

        <button
          onClick={() => setTexto("")}
          className="bg-[#503980] text-white flex-1 py-3 rounded-full font-semibold shadow-sm active:bg-[#3a2960] transition-all text-sm"
        >
          Limpiar
        </button>

        <button
          onClick={() => setReproduciendo(!reproduciendo)}
          className={`flex-1 py-3 rounded-full font-semibold shadow-sm active:bg-[#3a2960] transition-all text-sm ${
            reproduciendo
              ? "bg-[#3a2960] text-white"
              : "bg-[#f5f3ff] text-[#503980]"
          }`}
        >
          {reproduciendo ? "Detener" : "Comenzar"}
        </button>
      </div>
    </div>
  );
}
