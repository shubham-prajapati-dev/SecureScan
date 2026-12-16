import React from "react";
export default function SecurityPreview() {
  return <div className="hero-security-card"><div className="security-preview">
    <div className="preview-header"><span>ANALYSIS WORKFLOW</span><strong>01 — 03</strong></div>
    <div className="preview-shield"><svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" strokeWidth="2"><path d="M32 5 9 14v17c0 15 23 28 23 28s23-13 23-28V14z"/><path d="m21 31 8 8 15-17"/></svg></div>
    <h3>From file to findings</h3><p>Review evidence before taking action.</p>
    <div className="workflow-steps">{["Submit a file","Analyze with VirusTotal","Review detection report"].map((step,i)=><div key={step}><span>0{i+1}</span>{step}</div>)}</div>
    <div className="safe-preview">Analysis is not a guarantee of safety.</div>
  </div></div>;
}