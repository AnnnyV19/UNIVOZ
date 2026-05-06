import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const steps = [
  {
    icon: "🤟",
    title: "Aprende señas",
    description: "Accede a un diccionario visual de Lenguaje de Señas Mexicano con animaciones 3D.",
  },
  {
    icon: "💬",
    title: "Comunícate",
    description: "Escribe texto y el avatar 3D lo traduce automáticamente a señas en tiempo real.",
  },
  {
    icon: "📷",
    title: "Traduce señas",
    description: "Usa la cámara para interpretar señas y convertirlas en texto o voz.",
  },
  {
    icon: "♿",
    title: "Accesible para todos",
    description: "Diseñado para personas ciegas, sordas, mudas o sordomudas.",
  },
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      <div className="w-full max-w-2xl mx-auto px-6 py-6 flex flex-col gap-6">

        <div className="flex items-center gap-3">
          <button
            className="w-10 h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 shadow-sm"
            onClick={() => navigate("/")}
          >
            ←
          </button>
          <h1 className="text-xl font-extrabold text-gray-900">¿Cómo funciona?</h1>
        </div>

        <div className="flex flex-col gap-4">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-4 items-start bg-white rounded-2xl p-5 shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-2xl flex-shrink-0">
                {step.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          className="w-full py-5 rounded-2xl bg-univoz-primary text-white font-bold text-lg shadow-lg"
          onClick={() => navigate("/perfil")}
        >
          Comenzar ahora
        </motion.button>
      </div>
    </div>
  );
}
