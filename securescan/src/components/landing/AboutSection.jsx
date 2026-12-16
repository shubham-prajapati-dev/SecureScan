import React from "react";

function AboutSection() {

  return (
    <section
      className="landing-info"
      id="about"
    >

      <div className="landing-title">

        <span>
          ABOUT SECURESCAN
        </span>

        <h2>
          Built to make file security simple.
        </h2>

        <p>
          Upload your file, analyze potential
          threats and receive a clear security
          report.
        </p>

      </div>


      <div className="about-stats">

        <div>
          <strong>01</strong>
          <span>Submit a file</span>
        </div>

        <div>
          <strong>02</strong>
          <span>Review detections</span>
        </div>

        <div>
          <strong>03</strong>
          <span>Save results</span>
        </div>

      </div>

    </section>
  );
}

export default AboutSection;