import Header from "./components/layout/Header";
import TabNavigation from "./components/layout/TabNavigation";
import { Route } from "react-router-dom";
import { Routes } from "react-router-dom";
import Learning from "./views/Learning";
import Communicate from "./views/Communicate";
import Translate from "./views/Translate";

export default function App() {
  return (
    <div className="min-h-screen overflow-y-auto bg-univoz-light ">
      <Header />
      <Routes>
        <Route path="/" element={<Learning />}></Route>
        <Route path="/communicate" element={<Communicate />}></Route>
        <Route path="/translate" element={<Translate />}></Route>
      </Routes>
      <TabNavigation />
    </div>
  );
}
