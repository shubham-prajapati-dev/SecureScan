import React, { useState } from "react";
import UploadPanel from "../components/dashboard/UploadPanel";
import ScanningPanel from "../components/dashboard/ScanningPanel";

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
          setUrlResult({
            malicious,
            suspicious,
            harmless: Number(stats.harmless || 0),
            undetected: Number(stats.undetected || 0),
            verdict: malicious > 0
              ? "Malicious link detected"
              : suspicious > 0
                ? "Suspicious link"
                : "No threats detected",
            dangerous: malicious > 0 || suspicious > 0,
          });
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
      <h2>Scan Files</h2>
      <p>
        Upload a file to scan for malicious
        code and security threats.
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
            </p>
          </div>
        )}
      </form>

      <UploadPanel onFileSelect={onFileSelect} />

      {selectedFile && (
        <ScanningPanel selectedFile={selectedFile} />
      )}
    </div>
  );
}

export default ScanFiles;
