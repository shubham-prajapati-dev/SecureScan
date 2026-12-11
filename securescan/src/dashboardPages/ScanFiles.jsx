import React, { useState } from "react";
import UploadPanel from "../components/dashboard/UploadPanel";
import ScanningPanel from "../components/dashboard/ScanningPanel";
import PhishingEmailAnalyzer from "../components/dashboard/PhishingEmailAnalyzer";
import { downloadPdfReport } from "../utils/pdfReport";

const API_BASE_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? import.meta.env.VITE_API_URL || "http://localhost:5000"
    : "";

async function readApiResponse(response, fallbackMessage) {
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  if (!response.ok || !data.success) {
    throw new Error(data.message || `${fallbackMessage} (${response.status})`);
  }
  return data;
}

function ScanFiles({ selectedFile, onFileSelect }) {
  const [url, setUrl] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlMessage, setUrlMessage] = useState("");
  const [urlResult, setUrlResult] = useState(null);
  const [urlError, setUrlError] = useState("");

  const checkUrl = async (event) => {
    event.preventDefault();
    setUrlError("");
    setUrlMessage("");
    setUrlResult(null);

    let parsedUrl;
    try {
      parsedUrl = new URL(url.trim());
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Only HTTP and HTTPS links can be checked.");
      }
      if (parsedUrl.username || parsedUrl.password) {
        throw new Error("Links containing usernames or passwords are not allowed.");
      }
    } catch (error) {
      setUrlError(error.message || "Please enter a valid URL starting with http:// or https://.");
      return;
    }

    setUrlLoading(true);
    setUrlMessage("Submitting link to VirusTotal...");
    try {
      const submitResponse = await fetch(`${API_BASE_URL}/api/url-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: parsedUrl.href }),
      });
      const submitted = await readApiResponse(submitResponse, "Unable to check link");
      setUrlMessage("Link submitted. Waiting for security analysis...");

      let completed = false;
      for (let attempt = 0; attempt < 30; attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 2000));
        const statusResponse = await fetch(
          `${API_BASE_URL}/api/scan/${encodeURIComponent(submitted.analysisId)}`
        );
        const statusData = await readApiResponse(statusResponse, "Unable to get link scan status");

        if (statusData.status === "completed") {
          const stats = statusData.result?.attributes?.stats || {};
          const malicious = Number(stats.malicious || 0);
          const suspicious = Number(stats.suspicious || 0);
          const engines = Object.entries(statusData.result?.attributes?.results || {}).map(([engine_name, details]) => ({ engine_name, ...details }));
          const completedResult = {
            malicious,
            suspicious,
            harmless: Number(stats.harmless || 0),
            undetected: Number(stats.undetected || 0),
            engines,
            verdict: malicious > 0
              ? "Malicious link detected"
              : suspicious > 0
                ? "Suspicious link"
                : "No threats detected",
            dangerous: malicious > 0 || suspicious > 0,
            analysisId: submitted.analysisId,
          };
          setUrlResult(completedResult);
          try {
            const history = JSON.parse(localStorage.getItem("securescan_scan_history") || "[]");
            const entry = {
              id: submitted.analysisId,
              type: "URL",
              fileName: parsedUrl.href,
              url: parsedUrl.href,
              fileSize: 0,
              scannedAt: new Date().toISOString(),
              status: "Completed",
              progress: 100,
              result: { malicious, suspicious, harmless: Number(stats.harmless || 0), undetected: Number(stats.undetected || 0) },
              engines,
            };
            const existing = Array.isArray(history) ? history : [];
            const index = existing.findIndex((item) => item.id === entry.id);
            if (index >= 0) existing[index] = { ...existing[index], ...entry };
            else existing.unshift(entry);
            localStorage.setItem("securescan_scan_history", JSON.stringify(existing.slice(0, 100)));
            window.dispatchEvent(new Event("securescan-history-updated"));
          } catch (storageError) {
            console.error("Unable to save URL scan history:", storageError);
          }
          setUrlMessage("");
          completed = true;
          break;
        }
        setUrlMessage(
          statusData.status === "queued"
            ? "Your link is in the VirusTotal queue..."
            : "VirusTotal is analysing your link..."
        );
      }

      if (!completed) {
        setUrlMessage("Analysis is taking longer than expected. Please try checking again in a moment.");
      }
    } catch (error) {
      setUrlError(
        error.message === "Failed to fetch"
          ? "Unable to connect to SecureScan. Make sure the backend server is running."
          : error.message || "Link check failed. Please try again."
      );
      setUrlMessage("");
    } finally {
      setUrlLoading(false);
    }
  };

  return (
    <div className="individual-page">
<<<<<<< HEAD
      <h2>Scan Files & Checks Links</h2>
      <p>
        
        
      </p>

      <form
        onSubmit={checkUrl}
        style={{
          border: "1px solid #d9dee8",
          borderRadius: "10px",
          padding: "16px",
          marginBottom: "20px",
          background: "#fff",
        }}
      >
        <label
          htmlFor="securescan-url-input"
          style={{ display: "block", fontWeight: 600, marginBottom: "10px" }}
        >
          Check a suspicious link
        </label>
        <div style={{ display: "flex", gap: "10px", alignItems: "stretch" }}>
          <input
            id="securescan-url-input"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="Paste URL here (https://example.com)"
            disabled={urlLoading}
            required
            style={{
              flex: 1,
              minWidth: 0,
              height: "44px",
              boxSizing: "border-box",
              border: "1px solid #cfd5df",
              borderRadius: "7px",
              padding: "0 12px",
              font: "inherit",
              outlineOffset: "2px",
            }}
          />
          <button
            type="submit"
            disabled={urlLoading || !url.trim()}
            style={{
              minWidth: "112px",
              padding: "0 18px",
              border: 0,
              borderRadius: "7px",
              background: urlLoading ? "#8b95a5" : "#2457d6",
              color: "#fff",
              fontWeight: 600,
              cursor: urlLoading ? "wait" : "pointer",
            }}
          >
            {urlLoading ? "Checking..." : "Check Link"}
          </button>
        </div>

        {urlMessage && (
          <p role="status" style={{ margin: "10px 0 0", color: "#526078", fontSize: "13px" }}>
            {urlMessage}
          </p>
        )}
        {urlError && (
          <p role="alert" style={{ margin: "10px 0 0", color: "#c62828", fontSize: "13px" }}>
            {urlError}
          </p>
        )}
        {urlResult && (
          <div
            style={{
              marginTop: "14px",
              padding: "12px",
              borderRadius: "7px",
              border: `1px solid ${urlResult.dangerous ? "#e6b5b5" : "#b8d9c2"}`,
              background: urlResult.dangerous ? "#fff6f6" : "#f4fbf6",
            }}
          >
            <strong style={{ display: "block", marginBottom: "8px", color: urlResult.dangerous ? "#b42318" : "#187443" }}>
              {urlResult.verdict}
            </strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", fontSize: "13px", color: "#344054" }}>
              <span>Malicious: <b>{urlResult.malicious}</b></span>
              <span>Suspicious: <b>{urlResult.suspicious}</b></span>
              <span>Harmless: <b>{urlResult.harmless}</b></span>
              <span>Undetected: <b>{urlResult.undetected}</b></span>
            </div>
            <p style={{ margin: "9px 0 0", color: "#667085", fontSize: "12px" }}>
              A clean result does not guarantee that a link is completely safe. Avoid opening links you do not trust.
=======
      <div style={{ marginBottom: "22px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "11px", marginBottom: "7px" }}>
          <div style={{ width: "42px", height: "42px", borderRadius: "12px", display: "grid", placeItems: "center", background: "#eaf0ff", color: "#2457d6", fontSize: "21px" }}>
            <span aria-hidden="true">⌁</span>
          </div>
          <div>
            <h2 style={{ margin: 0 }}>Scan Files</h2>
            <p style={{ margin: "4px 0 0", color: "#667085", fontSize: "14px" }}>
              Check files and links before they put your device at risk.
>>>>>>> 36072a01569f81da40d64912ab8655c3136f7720
            </p>
          </div>
        </div>
      </div>

      <section
        aria-labelledby="link-check-title"
        style={{
          position: "relative",
          overflow: "hidden",
          border: "1px solid #dbe4f2",
          borderRadius: "16px",
          padding: "20px",
          marginBottom: "22px",
          background: "linear-gradient(135deg, #f8faff 0%, #ffffff 58%, #f1f5ff 100%)",
          boxShadow: "0 8px 24px rgba(28, 56, 112, 0.06)",
        }}
      >
        <div aria-hidden="true" style={{ position: "absolute", width: "180px", height: "180px", borderRadius: "50%", background: "rgba(64, 111, 230, 0.06)", right: "-65px", top: "-95px", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "17px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
              <div style={{ width: "44px", height: "44px", flexShrink: 0, borderRadius: "13px", display: "grid", placeItems: "center", background: "#e8efff", color: "#2457d6", fontSize: "22px" }} aria-hidden="true">
                🛡
              </div>
              <div>
                <h3 id="link-check-title" style={{ margin: 0, color: "#172b4d", fontSize: "17px", fontWeight: 700 }}>
                  Suspicious Link Scanner
                </h3>
                <p style={{ margin: "4px 0 0", color: "#667085", fontSize: "13px" }}>
                  Scan a URL with the VirusTotal threat intelligence network.
                </p>
              </div>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", border: "1px solid #cfe7d8", borderRadius: "999px", padding: "6px 10px", background: "#f0faf4", color: "#187443", fontSize: "11px", fontWeight: 700, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#20a464" }} />
              THREAT CHECK
            </span>
          </div>

          <form onSubmit={checkUrl}>
            <label htmlFor="securescan-url-input" style={{ display: "block", marginBottom: "8px", color: "#344054", fontSize: "13px", fontWeight: 650 }}>
              Enter the website address
            </label>
            <div style={{ display: "flex", gap: "10px", alignItems: "stretch", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "9px", flex: "1 1 260px", minWidth: 0, height: "48px", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "0 13px", background: "#fff", boxShadow: "inset 0 1px 2px rgba(16, 24, 40, 0.03)" }}>
                <span aria-hidden="true" style={{ color: "#8290a5", fontSize: "17px" }}>↗</span>
                <input
                  id="securescan-url-input"
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://example.com"
                  disabled={urlLoading}
                  required
                  style={{ flex: 1, minWidth: 0, height: "100%", border: 0, outline: 0, background: "transparent", color: "#1d2939", font: "inherit", fontSize: "14px" }}
                />
              </div>
              <button
                type="submit"
                disabled={urlLoading || !url.trim()}
                style={{
                  minWidth: "142px",
                  height: "48px",
                  padding: "0 18px",
                  border: 0,
                  borderRadius: "10px",
                  background: urlLoading || !url.trim() ? "#91a2c7" : "linear-gradient(135deg, #315fda, #2449b8)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "13px",
                  letterSpacing: "0.01em",
                  cursor: urlLoading || !url.trim() ? "not-allowed" : "pointer",
                  boxShadow: urlLoading || !url.trim() ? "none" : "0 5px 12px rgba(36, 73, 184, 0.2)",
                  transition: "transform 160ms ease, box-shadow 160ms ease",
                }}
              >
                {urlLoading ? "Checking..." : "⌕  Scan Link"}
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "7px", marginTop: "10px", color: "#7a879b", fontSize: "12px" }}>
              <span aria-hidden="true">🔒</span>
              Only the URL is submitted for analysis. Do not enter passwords or private information.
            </div>

            {urlMessage && (
              <p role="status" style={{ margin: "13px 0 0", padding: "10px 12px", borderRadius: "8px", background: "#eef4ff", color: "#3157a5", fontSize: "13px" }}>
                <span aria-hidden="true">⏳ </span>{urlMessage}
              </p>
            )}
            {urlError && (
              <p role="alert" style={{ margin: "13px 0 0", padding: "10px 12px", borderRadius: "8px", background: "#fff1f1", color: "#b42318", fontSize: "13px" }}>
                {urlError}
              </p>
            )}
            {urlResult && (
              <div
                style={{
                  marginTop: "16px",
                  padding: "15px",
                  borderRadius: "11px",
                  border: `1px solid ${urlResult.dangerous ? "#f0c5c5" : "#b8dfc7"}`,
                  background: urlResult.dangerous ? "#fff7f6" : "#f4fbf6",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "9px", marginBottom: "12px" }}>
                  <span aria-hidden="true" style={{ fontSize: "20px" }}>{urlResult.dangerous ? "⚠️" : "✓"}</span>
                  <strong style={{ color: urlResult.dangerous ? "#b42318" : "#187443", fontSize: "14px" }}>
                    {urlResult.verdict}
                  </strong>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))", gap: "8px" }}>
                  {[
                    ["Malicious", urlResult.malicious, "#b42318"],
                    ["Suspicious", urlResult.suspicious, "#b54708"],
                    ["Harmless", urlResult.harmless, "#187443"],
                    ["Undetected", urlResult.undetected, "#475467"],
                  ].map(([label, count, color]) => (
                    <div key={label} style={{ padding: "10px", borderRadius: "8px", background: "#ffffff", border: "1px solid rgba(16, 24, 40, 0.07)" }}>
                      <div style={{ color: "#667085", fontSize: "11px", marginBottom: "4px" }}>{label}</div>
                      <strong style={{ color, fontSize: "19px", fontVariantNumeric: "tabular-nums" }}>{count}</strong>
                    </div>
                  ))}
                </div>
                <details style={{ marginTop: "12px", padding: "10px 12px", border: "1px solid #e5eaf2", borderRadius: "9px", background: "#fff" }}>
                  <summary style={{ cursor: "pointer", color: "#344054", fontWeight: 650, fontSize: "12px" }}>Detailed engine results ({urlResult.engines?.length || 0})</summary>
                  <div style={{ maxHeight: "230px", overflow: "auto", marginTop: "8px" }}>
                    {(urlResult.engines || []).map((engine, index) => (
                      <div key={engine.engine_name || index} style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "7px 0", borderTop: "1px solid #eef2f7", fontSize: "12px" }}>
                        <strong style={{ color: "#344054" }}>{engine.engine_name || "Security vendor"}</strong>
                        <span style={{ color: engine.category === "malicious" || engine.category === "suspicious" ? "#b42318" : "#667085" }}>{engine.result || engine.category || "No detection"}</span>
                      </div>
                    ))}
                    {!urlResult.engines?.length && <p style={{ color: "#667085", fontSize: "12px" }}>Vendor-level details were not returned.</p>}
                  </div>
                </details>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginTop: "11px" }}>
                  <p style={{ margin: 0, color: "#667085", fontSize: "12px", lineHeight: 1.5, flex: "1 1 260px" }}>
                    A clean result does not guarantee that a link is completely safe. Avoid opening links you do not trust.
                  </p>
                  <button type="button" onClick={() => downloadPdfReport({ fileName: url, result: urlResult, analysisId: urlResult.analysisId, generatedAt: new Date().toLocaleString(), engines: urlResult.engines, scanType: "URL" })} style={{ border: 0, borderRadius: "8px", padding: "9px 12px", background: "#244fbe", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "12px" }}>↓ Download PDF</button>
                </div>
              </div>
            )}
          </form>
        </div>
      </section>

      <UploadPanel onFileSelect={onFileSelect} />

      {selectedFile && (
        <ScanningPanel selectedFile={selectedFile} />
      )}

      <PhishingEmailAnalyzer />
    </div>
  );
}

export default ScanFiles;
