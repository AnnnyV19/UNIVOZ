import Header from "../components/layout/Header";
import TabNavigation from "../components/layout/TabNavigation";
import { Route, Routes } from "react-router-dom";
import Learning from "../views/Learning";
import Communicate from "../views/Communicate";
import Translate from "../views/Translate";

export default function AppLayout() {
  return (
    <div className="min-h-screen overflow-y-auto bg-[#fafafa]">
      <Header />
      <Routes>
        <Route index        element={<Learning />}   />
        <Route path="communicate" element={<Communicate />} />
        <Route path="translate"   element={<Translate />}  />
      </Routes>
      <TabNavigation />
    </div>
  );
}
