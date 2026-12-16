import React from "react";

import LandingNavbar from "../components/landing/LandingNavbar";
import HeroSection from "../components/landing/HeroSection";
import FeaturesSection from "../components/landing/FeaturesSection";
import SecuritySection from "../components/landing/SecuritySection";
import AboutSection from "../components/landing/AboutSection";
import LandingFooter from "../components/landing/LandingFooter";

function LandingPage({ onFileSelect, onGetStarted, darkMode, toggleDarkMode }) {
  return (
    <div className={darkMode ? "landing-page dark-mode" : "landing-page"}>
      <LandingNavbar
        onFileSelect={onFileSelect}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      <HeroSection
        onFileSelect={onFileSelect}
        onGetStarted={onGetStarted}
      />

      <FeaturesSection />
      <SecuritySection />
      <AboutSection />
      <LandingFooter />
    </div>
  );
}

export default LandingPage;
