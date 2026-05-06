import learning from "../../assets/learning.png";
import camera from "../../assets/camera.png";
import communicate from "../../assets/communicate.png";
import { NavLink } from "react-router-dom";

export default function TabNavigation() {
  return (
    <nav className="fixed bottom-0 w-full bg-white rounded-t-3xl shadow-lg z-50 flex justify-around items-center py-4 border-t border-gray-100">
      <NavLink
        to="/app"
        end
        className={({ isActive }) =>
          "flex flex-col items-center gap-0.5 " +
          (isActive ? "text-[#503980]" : "text-gray-400")
        }
      >
        <img src={learning} alt="Aprender" className="w-7 h-7 mb-0.5" />
        <span className="text-xs font-semibold">Aprender</span>
      </NavLink>

      <NavLink
        to="/app/communicate"
        className={({ isActive }) =>
          "flex flex-col items-center gap-0.5 " +
          (isActive ? "text-[#503980]" : "text-gray-400")
        }
      >
        <img src={communicate} alt="Comunicarse" className="w-7 h-7 mb-0.5" />
        <span className="text-xs font-semibold">Comunicarse</span>
      </NavLink>

      <NavLink
        to="/app/translate"
        className={({ isActive }) =>
          "flex flex-col items-center gap-0.5 " +
          (isActive ? "text-[#503980]" : "text-gray-400")
        }
      >
        <img src={camera} alt="Traducir" className="w-7 h-7 mb-0.5" />
        <span className="text-xs font-semibold">Traducir señas</span>
      </NavLink>
    </nav>
  );
}
