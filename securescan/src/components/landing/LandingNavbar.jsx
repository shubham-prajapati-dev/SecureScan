import React, { useRef } from "react";

function LandingNavbar({
  onFileSelect,
  darkMode,
  toggleDarkMode,
}) {

  const fileInputRef = useRef(null);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {

    const file = event.target.files?.[0];

    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <nav className="landing-navbar">

      <div className="landing-logo">

        <div className="logo-shield">
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"/><path d="m8 12 3 3 5-6"/></svg>
        </div>

        <div>
          <h2>SecureScan</h2>

          <span>
            Advanced File Security
          </span>
        </div>

      </div>


      <div className="landing-links">

        <a href="#features">
          Features
        </a>

        <a href="#security">
          Security
        </a>

        <a href="#about">
          About
        </a>


        {/* NIGHT MODE */}

        <button
          className="theme-toggle"
          onClick={toggleDarkMode}
          aria-label="Toggle night mode"
          title={
            darkMode
              ? "Switch to Light Mode"
              : "Switch to Night Mode"
          }
        >
          {darkMode ? "Light" : "Dark"}
        </button>


        <button
          className="landing-start"
          onClick={handleChooseFile}
        >
          Get Started
        </button>

      </div>


      <input
        ref={fileInputRef}
        type="file"
        hidden
        onChange={handleFileChange}
      />

    </nav>
  );
}

export default LandingNavbar;