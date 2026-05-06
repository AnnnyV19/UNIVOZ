import { Route, Routes } from "react-router-dom";
import Splash from "./pages/Splash";
import Profile from "./pages/Profile";
import HowItWorks from "./pages/HowItWorks";
import AppLayout from "./pages/AppLayout";
import TextToSpeech from "./views/TextToSpeech";

export default function App() {
  return (
    <Routes>
      {/* Onboarding flow */}
      <Route path="/"              element={<Splash />} />
      <Route path="/perfil"        element={<Profile />} />
      <Route path="/como-funciona" element={<HowItWorks />} />
      <Route path="/app/nlsm"      element={<TextToSpeech />} />

      {/* Main app — sub-routes manejadas dentro de AppLayout */}
      <Route path="/app/*" element={<AppLayout />} />
    </Routes>
  );
}
