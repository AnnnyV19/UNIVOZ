import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const profiles = [
  {
    id: "ciego",
    icon: "🔊",
    title: "Soy ciego/a",
    description: "Uso la app con voz y dictado.",
    bg: "#EEF2FF",
    iconColor: "#4F46E5",
  },
  {
    id: "sordo",
    icon: "👁️",
    title: "Soy sordo/a",
    description: "Necesito subtítulos, señas LSM y alertas visuales.",
    bg: "#F0FDF4",
    iconColor: "#16A34A",
  },
  {
    id: "mudo",
    icon: "💬",
    title: "Soy mudo/a",
    description: "Escucho y veo, pero no puedo hablar. La app habla por mí.",
    bg: "#FFFBEB",
    iconColor: "#D97706",
  },
  {
    id: "aprender",
    icon: "🤟",
    title: "Quiero aprender LSM",
    description: "Aprende Lengua de Señas Mexicana con nuestro avatar 3D.",
    bg: "#F5F0FF",
    iconColor: "#503980",
    directRoute: "/app",
  },
];

const subOptions = [
  { id: "nlsm", label: "No Conozco Lenguaje de Señas Mexicano" },
  { id: "lsm", label: "LSM (Lengua de Señas Mexicana)" },
];

export default function Profile() {
  const [selected, setSelected] = useState(null);
  const [subSelected, setSubSelected] = useState(null);
  const navigate = useNavigate();

  const handleSelectProfile = (profile) => {
    if (profile.directRoute) {
      navigate(profile.directRoute);
      return;
    }
    setSelected(profile.id);
    setSubSelected(null);
  };

  const handleContinue = () => {
    if (!selected || !subSelected) return;
    if (subSelected === "nlsm") {
      navigate("/app/nlsm", { state: { profile: selected } });
    } else {
      navigate("/app", { state: { profile: selected, sub: subSelected } });
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      <div className="w-full max-w-2xl mx-auto px-6 py-6 flex flex-col gap-5 flex-1">

        <div className="flex justify-between items-center">
          <button
            className="w-10 h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 text-lg shadow-sm"
            onClick={() => navigate("/")}
          >
            ←
          </button>
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-2xl shadow"
            style={{ background: "#503980" }}
          >
            🤟
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 leading-tight">
            ¿Cómo te puedo ayudar?
          </h1>
          <p className="text-sm text-gray-500 mt-1 leading-relaxed">
            Elige tu perfil para personalizar la experiencia de comunicación
            según tus necesidades.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profiles.map((profile, i) => (
            <motion.div
              key={profile.id}
              onClick={() => handleSelectProfile(profile)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer border-2 transition-colors duration-200 shadow-sm ${selected === profile.id
                  ? "border-[#503980] bg-purple-50"
                  : "border-transparent bg-white"
                }`}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: profile.bg }}
              >
                {profile.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">{profile.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed mt-0.5">
                  {profile.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex flex-col gap-3"
            >
              <p className="text-sm font-semibold text-gray-700">Selecciona una opción:</p>
              {subOptions.map((opt) => (
                <motion.div
                  key={opt.id}
                  onClick={() => setSubSelected(opt.id)}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-3 p-4 rounded-2xl cursor-pointer border-2 transition-colors duration-200 shadow-sm ${subSelected === opt.id
                      ? "border-[#503980] bg-purple-50"
                      : "border-transparent bg-white"
                    }`}
                >
                  <div
                    className="w-4 h-4 rounded-full border-2 flex-shrink-0"
                    style={{
                      borderColor: subSelected === opt.id ? "#503980" : "#d1d5db",
                      background: subSelected === opt.id ? "#503980" : "transparent",
                    }}
                  />
                  <span className="text-sm font-medium text-gray-800">{opt.label}</span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleContinue}
          className={`w-full py-5 rounded-2xl font-bold text-lg transition-colors duration-300 mt-auto ${selected && subSelected
              ? "text-white shadow-lg"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          style={selected && subSelected ? { background: "#503980" } : {}}
        >
          Continuar
        </motion.button>
      </div>
    </div>
  );
}
