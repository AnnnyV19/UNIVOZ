import { useState } from "react";

export default function Teclado({
  texto,
  setTexto,
  reproduciendo,
  setReproduciendo,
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

  const manejarClickLetra = (letra) => {
    setTexto((prevTexto) => {
      if (prevTexto === "") {
        return letra;
      }
      return prevTexto + "-" + letra;
    });
  };

  const manejarBorrar = () => {
    setTexto((prevTexto) => {
      if (prevTexto.length === 0) return "";

      return prevTexto.includes("-") ? prevTexto.slice(0, -2) : "";
    });
  };

  return (
    <div className="w-full mt-6 px-4">
      <div className="grid grid-cols-10 gap-2">
        {abecedario.map((letra) => (
          <button
            key={letra}
            onClick={() => manejarClickLetra(letra)}
            className="bg-univoz-bg text-univoz-dark rounded-md py-2 text-sm font-bold shadow-sm active:bg-univoz-primary active:text-white transition-colors"
          >
            {letra}
          </button>
        ))}
      </div>

      <div className="flex justify-between gap-2 mt-4">
        <button
          onClick={manejarBorrar}
          className="bg-univoz-primary text-white flex-1 py-3 rounded-full font-semibold shadow-sm active:bg-univoz-dark transition-all text-sm"
        >
          Borrar
        </button>

        <button
          onClick={() => setTexto("")}
          className="bg-univoz-primary text-white flex-1 py-3 rounded-full font-semibold shadow-sm active:bg-univoz-dark transition-all text-sm"
        >
          Limpiar
        </button>

        <button
          onClick={() => setReproduciendo(!reproduciendo)}
          className={`flex-1 py-3 rounded-full font-semibold shadow-sm active:bg-univoz-dark transition-all text-sm ${
            reproduciendo
              ? "bg-univoz-dark text-white"
              : "bg-univoz-bg text-univoz-dark"
          }`}
        >
          {reproduciendo ? "Detener" : "Comenzar"}
        </button>
      </div>
    </div>
  );
}
