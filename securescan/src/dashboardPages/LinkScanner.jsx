import React, { useEffect, useRef, useState } from "react";
import "./LinkScanner.css";

const API_BASE_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? import.meta.env.VITE_API_URL || "http://localhost:5000"
    : "";

const HISTORY_KEY = "securescan_link_scan_history";

async function readResponse(response, fallback) {
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { /* keep fallback */ }
  if (!response.ok || !data.success) throw new Error(data.message || `${fallback} (${response.status})`);
  return data;
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(candidate);
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP and HTTPS links can be checked.");
  if (!parsed.hostname || !parsed.hostname.includes(".")) throw new Error("Please enter a valid website address.");
  if (parsed.username || parsed.password) throw new Error("Links containing embedded usernames or passwords are not accepted.");
  return parsed.href;
}

function getVerdict(stats) {
  const malicious = Number(stats?.malicious || 0);
  const suspicious = Number(stats?.suspicious || 0);
  if (malicious > 0) return { label: "Malicious link detected", tone: "danger", detail: "Security vendors have flagged this URL. Do not open it or enter personal information." };
  if (suspicious > 0) return { label: "Suspicious link", tone: "warning", detail: "Some security vendors consider this URL suspicious. Avoid opening it until you verify the source." };
  return { label: "No threats detected", tone: "safe", detail: "No malicious detections were reported by the engines that checked this URL. This does not guarantee the link is completely safe." };
}

export default function LinkScanner() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [scannedUrl, setScannedUrl] = useState("");
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]").slice(0, 5); }
    catch { return []; }
  });
  const pollTimer = useRef(null);

  useEffect(() => () => { if (pollTimer.current) window.clearTimeout(pollTimer.current); }, []);

  const saveHistory = (entry) => {
    const next = [entry, ...recent.filter((item) => item.url !== entry.url)].slice(0, 20);
    setRecent(next);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch { /* storage is optional */ }
  };

  const scanLink = async (event) => {
    event.preventDefault();
    let normalized;
    try { normalized = normalizeUrl(url); }
    catch (validationError) { setMessage(validationError.message); setStatus("error"); return; }

    setStatus("scanning");
    setMessage("Submitting URL to VirusTotal...");
    setResult(null);
    setScannedUrl(normalized);

    try {
      const submitResponse = await fetch(`${API_BASE_URL}/api/url-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      });
      const submitted = await readResponse(submitResponse, "Unable to submit this link");
      setMessage("URL submitted. Waiting for security engines to finish...");

      let attempts = 0;
      const poll = async () => {
        try {
          const response = await fetch(`${API_BASE_URL}/api/url-scan/${encodeURIComponent(submitted.analysisId)}`);
          const data = await readResponse(response, "Unable to get URL scan status");
          if (data.status === "completed") {
            const stats = data.result?.attributes?.stats || {};
            setResult(stats);
            setStatus("complete");
            setMessage("");
            saveHistory({ url: normalized, scannedAt: new Date().toISOString(), stats, verdict: getVerdict(stats).label });
            return;
          }
          attempts += 1;
          if (attempts >= 40) {
            setStatus("error");
            setMessage("The scan is taking longer than expected. Please try again in a moment.");
            return;
          }
          setMessage(data.status === "queued" ? "Your link is queued for analysis..." : "Security engines are checking this link...");
          pollTimer.current = window.setTimeout(poll, 2000);
        } catch (pollError) {
          setStatus("error");
          setMessage(pollError.message || "Unable to retrieve scan results.");
        }
      };
      poll();
    } catch (scanError) {
      setStatus("error");
      setMessage(scanError.message === "Failed to fetch" ? "Cannot connect to SecureScan. Check your API server and try again." : scanError.message);
    }
  };

  const verdict = result ? getVerdict(result) : null;
  const total = result ? Object.values(result).reduce((sum, value) => sum + Number(value || 0), 0) : 0;

  return (
    <section className="link-scanner-page">
      <div className="link-scanner-heading">
        <div className="link-scanner-icon">↗</div>
        <div>
          <h2>Link Scanner</h2>
          <p>Check suspicious URLs for phishing, malware, and other online threats.</p>
        </div>
      </div>

      <div className="link-scanner-card">
        <div className="link-scanner-card-title">
          <div><span className="link-eyebrow">URL SECURITY CHECK</span><h3>Is this link safe?</h3></div>
          <span className="link-shield">🛡️</span>
        </div>
        <p className="link-scanner-description">Paste a website link below. SecureScan will ask VirusTotal to analyse it using multiple security vendors.</p>
        <form className="link-scan-form" onSubmit={scanLink}>
          <label htmlFor="suspicious-url">Website URL</label>
          <div className="link-input-row">
            <span className="link-input-icon">🔗</span>
            <input id="suspicious-url" type="text" inputMode="url" autoComplete="url" placeholder="https://example.com" value={url} onChange={(event) => setUrl(event.target.value)} disabled={status === "scanning"} />
            <button type="submit" disabled={status === "scanning" || !url.trim()}>{status === "scanning" ? "Checking..." : "Scan Link"} <span>→</span></button>
          </div>
          <small>Only HTTP and HTTPS links are supported. Avoid opening suspicious links before checking them.</small>
        </form>

        {status === "scanning" && <div className="link-scan-progress"><span className="link-spinner" />{message}</div>}
        {status === "error" && <div className="link-scan-message link-error" role="alert">⚠ {message}</div>}

        {result && verdict && (
          <div className={`link-result-card ${verdict.tone}`}>
            <div className="link-result-header">
              <div><span className="link-eyebrow">SCAN RESULT</span><h3>{verdict.label}</h3></div>
              <span className="link-verdict-icon">{verdict.tone === "danger" ? "!" : verdict.tone === "warning" ? "⚠" : "✓"}</span>
            </div>
            <p className="link-result-url">{scannedUrl}</p>
            <p className="link-result-detail">{verdict.detail}</p>
            <div className="link-stats-grid">
              <div><strong>{Number(result.malicious || 0)}</strong><span>Malicious</span></div>
              <div><strong>{Number(result.suspicious || 0)}</strong><span>Suspicious</span></div>
              <div><strong>{Number(result.harmless || 0)}</strong><span>Harmless</span></div>
              <div><strong>{Number(result.undetected || 0)}</strong><span>Undetected</span></div>
            </div>
            <div className="link-result-footer">{total} security engine results received</div>
          </div>
        )}
      </div>

      <div className="link-safety-note"><strong>🔒 Your safety matters</strong><span>A clean result means no participating engine flagged the URL at scan time. New or targeted threats may not yet be detected, so always verify the sender and website address.</span></div>

      {recent.length > 0 && (
        <div className="link-recent-card">
          <div className="link-recent-heading"><h3>Recent link checks</h3><span>Stored on this device</span></div>
          {recent.map((item) => (
            <button className="link-recent-item" type="button" key={item.url + item.scannedAt} onClick={() => { setUrl(item.url); setScannedUrl(item.url); setResult(item.stats); setStatus("complete"); setMessage(""); }}>
              <span className="link-recent-symbol">↗</span>
              <span className="link-recent-url">{item.url}</span>
              <span className={`link-recent-verdict ${item.verdict === "Malicious link detected" ? "danger" : item.verdict === "Suspicious link" ? "warning" : "safe"}`}>{item.verdict}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
