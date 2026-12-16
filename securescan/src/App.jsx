import React, { useState, useEffect } from "react";
import "./App.css";
import "./DashboardUI.css";
import "./SidebarFix.css";
import "./ProfessionalTheme.css";

import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem("securescan_theme") === "dark"; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.classList.toggle("securescan-dark", darkMode);
    try { localStorage.setItem("securescan_theme", darkMode ? "dark" : "light"); } catch {}
  }, [darkMode]);
  const toggleDarkMode = () => setDarkMode(value => !value);
  const [currentPage, setCurrentPage] = useState("landing");
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileSelect = (file) => {
    if (!file) return;
    setSelectedFile(file);
    setCurrentPage("dashboard");
  };

  const openDashboard = () => {
    setCurrentPage("dashboard");
  };

  const goHome = () => {
    setCurrentPage("landing");
  };

  return (
    <>
      {currentPage === "landing" && (
        <LandingPage darkMode={darkMode} toggleDarkMode={toggleDarkMode}
          onFileSelect={handleFileSelect}
          onGetStarted={openDashboard}
        />
      )}

      {currentPage === "dashboard" && (
        <DashboardPage darkMode={darkMode} toggleDarkMode={toggleDarkMode}
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          onHome={goHome}
        />
      )}
    </>
  );
}

export default App;
