import React, { useRef } from "react";
import SecurityPreview from "./SecurityPreview";

function HeroSection({ onFileSelect, onGetStarted }) {
  const inputRef = useRef(null);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <section className="landing-hero">
      <div className="hero-left">
        <div className="security-badge">
          FILE SECURITY / THREAT ANALYSIS
        </div>

        <h1>
          Inspect files.<br /><span>Understand threats.</span>
        </h1>

        <p>
          Analyze suspicious files with VirusTotal and review detection results before deciding how to handle them.
        </p>

        <button
          className="hero-start"
          type="button"
          onClick={onGetStarted}
        >
          Open workspace →
        </button>

        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={handleFileChange}
        />

        <div className="landing-trust">
          <span>File analysis</span>
          <span>Detection reports</span>
          <span>Scan history</span>
        </div>
      </div>

      <SecurityPreview />
    </section>
  );
}

export default HeroSection;
