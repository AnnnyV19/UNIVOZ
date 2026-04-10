import learning from "../../assets/learning.png";
import camera from "../../assets/camera.png";
import communicate from "../../assets/communicate.png";
import { NavLink } from "react-router-dom";
export default function TabNavigation() {
  return (
    <nav className="fixed bottom-0 w-full bg-white rounded-t-3xl shadow-lg z-50 flex justify-around items-center py-4 ">
      <NavLink
        to="/"
        className={({ isActive }) =>
          "flex flex-col items-center " +
          (isActive ? "text-univoz-primary" : "text-gray-400")
        }
      >
        <img src={learning} alt="icono de aprender" className="w-7 h-7 mb-1" />
        <span className="text-xs font-semibold">Aprender</span>
      </NavLink>
      <NavLink
        to="/communicate"
        className={({ isActive }) =>
          "flex flex-col items-center " +
          (isActive ? "text-univoz-primary" : "text-gray-400")
        }
      >
        <img
          src={communicate}
          alt="icono de comunicar"
          className="w-7 h-7 mb-1"
        />

        <span className="text-xs font-semibold">Comunicarse</span>
      </NavLink>
      <NavLink
        to="Translate"
        className={({ isActive }) =>
          "flex flex-col items-center " +
          (isActive ? "text-univoz-primary" : "text-gray-400")
        }
      >
        <img src={camera} alt="icono de traductor" className="w-7 h-7 mb-1" />
        <span className="text-xs font-semibold">Traducir senas</span>
      </NavLink>
    </nav>
  );
}
