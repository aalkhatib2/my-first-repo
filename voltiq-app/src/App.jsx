import { useCallback, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import AppTopBar from "./AppTopBar.jsx";
import Landing from "./Landing.jsx";
import Voltiq from "./Voltiq.jsx";
import Disclaimer from "./Disclaimer.jsx";
import Privacy from "./Privacy.jsx";
import SiteFooter from "./SiteFooter.jsx";
import { VoltiqThemeProvider } from "./VoltiqThemeProvider.jsx";
import "./App.css";

function AppRoutes() {
  const navigate = useNavigate();
  const [wizardKey, setWizardKey] = useState(0);

  const startWizard = useCallback(() => {
    setWizardKey(k => k + 1);
    navigate("/app");
  }, [navigate]);

  return (
    <>
      <a className="voltiq-skip-to-content" href="#main-content">
        Skip to content
      </a>
      <AppTopBar />
      <div className="voltiq-app-main-column">
        <Routes>
          <Route path="/" element={<Landing onStart={startWizard} />} />
          <Route path="/app" element={<Voltiq key={wizardKey} />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/privacy" element={<Privacy />} />
        </Routes>
      </div>
      <SiteFooter />
    </>
  );
}

export default function App() {
  return (
    <VoltiqThemeProvider>
      <AppRoutes />
    </VoltiqThemeProvider>
  );
}
