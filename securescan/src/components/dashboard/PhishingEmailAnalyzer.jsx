import React, { useMemo, useState } from "react";

const cardStyle = { border: "1px solid #dbe4f2", borderRadius: "16px", padding: "20px", marginTop: "22px", background: "#fff", boxShadow: "0 8px 24px rgba(28,56,112,.05)" };
const inputStyle = { width: "100%", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "12px", font: "inherit", fontSize: "13px", color: "#1d2939", resize: "vertical" };

function analyzeEmail(content, headers) {
  const text = `${content}\n${headers}`;
  const checks = [];
  const add = (label, pattern, weight, explanation) => {
    if (pattern.test(text)) checks.push({ label, weight, explanation });
  };
  add("Urgent or threatening language", /\b(urgent|immediately|suspend(ed)?|expire[sd]?|act now|within 24 hours|final warning)\b/i, 18, "Pressure tactics are commonly used to rush recipients.");
  add("Credential or payment request", /\b(password|login|sign in|verify your account|bank details|credit card|payment details|otp|one[- ]time password)\b/i, 24, "Unexpected requests for credentials, OTPs or payment data are risky.");
  add("Prize or unexpected reward", /\b(you (have )?won|claim your prize|lottery|congratulations.*winner|free gift)\b/i, 14, "Unexpected prizes can be used as bait.");
  add("Suspicious attachment language", /\b(enable macros|open the attachment|attached invoice|download the attachment|run this file)\b/i, 14, "Unexpected attachments or instructions to run files deserve caution.");
  add("Sender authentication failure", /\b(spf|dkim|dmarc)=fail\b/i, 25, "An authentication failure can indicate sender spoofing.");
  add("Reply-to mismatch", /^From:.*\n.*Reply-To:/im, 8, "Check whether the reply-to address belongs to the claimed sender.");
  const urls = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
  const suspiciousUrls = urls.filter((url) => {
    try {
      const parsed = new URL(url);
      return /^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname) ||
        parsed.hostname.startsWith("xn--") ||
        parsed.hostname.split(".").length > 4 ||
        /\.(zip|mov|top|click|work|country|gq)$/i.test(parsed.hostname);
    } catch { return true; }
  });
  if (suspiciousUrls.length) checks.push({ label: "Unusual link destination", weight: 20, explanation: "One or more links use an unusual host or domain pattern." });
  if (/https?:\/\/[^\s]+/i.test(text) && /\b(click here|open link|continue to|verify here)\b/i.test(text)) {
    checks.push({ label: "Link-based call to action", weight: 10, explanation: "The message urges you to follow a link; inspect its real destination first." });
  }
  const score = Math.min(100, checks.reduce((sum, item) => sum + item.weight, 0));
  const level = score >= 50 ? "High risk" : score >= 25 ? "Potentially suspicious" : "Low indicators";
  return { score, level, checks, urls, suspiciousUrls };
}

export default function PhishingEmailAnalyzer() {
  const [email, setEmail] = useState("");
  const [headers, setHeaders] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const result = useMemo(() => submitted ? analyzeEmail(email, headers) : null, [submitted, email, headers]);

  return (
    <section style={cardStyle} aria-labelledby="phishing-email-title">
      <div style={{ display: "flex", alignItems: "center", gap: "11px", marginBottom: "8px" }}>
        <div style={{ width: "42px", height: "42px", borderRadius: "12px", display: "grid", placeItems: "center", background: "#fff3e8", color: "#c05621", fontSize: "21px" }} aria-hidden="true">✉</div>
        <div>
          <h3 id="phishing-email-title" style={{ margin: 0, color: "#172b4d", fontSize: "17px" }}>Phishing Email Analyzer</h3>
          <p style={{ margin: "4px 0 0", color: "#667085", fontSize: "13px" }}>Check suspicious email text and headers for common phishing signals.</p>
        </div>
      </div>
      <label htmlFor="securescan-email-content" style={{ display: "block", margin: "14px 0 7px", fontSize: "13px", fontWeight: 650, color: "#344054" }}>Email message</label>
      <textarea id="securescan-email-content" rows={5} value={email} onChange={(event) => { setEmail(event.target.value); setSubmitted(false); }} placeholder="Paste the email subject and message here..." style={inputStyle} />
      <label htmlFor="securescan-email-headers" style={{ display: "block", margin: "12px 0 7px", fontSize: "13px", fontWeight: 650, color: "#344054" }}>Email headers (optional)</label>
      <textarea id="securescan-email-headers" rows={3} value={headers} onChange={(event) => { setHeaders(event.target.value); setSubmitted(false); }} placeholder="Paste full email headers to check SPF, DKIM and DMARC results..." style={inputStyle} />
      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginTop: "12px" }}>
        <button type="button" disabled={!email.trim() && !headers.trim()} onClick={() => setSubmitted(true)} style={{ border: 0, borderRadius: "9px", padding: "11px 16px", background: "#244fbe", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Analyze Email</button>
        <span style={{ color: "#7a879b", fontSize: "12px" }}>Analysis runs locally in your browser. Email content is not uploaded.</span>
      </div>
      {result && (
        <div style={{ marginTop: "16px", border: `1px solid ${result.score >= 50 ? "#fecaca" : result.score >= 25 ? "#fde68a" : "#bbf7d0"}`, background: result.score >= 50 ? "#fff7f7" : result.score >= 25 ? "#fffbeb" : "#f4fbf6", borderRadius: "11px", padding: "15px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <strong style={{ color: result.score >= 50 ? "#b42318" : result.score >= 25 ? "#a16207" : "#187443" }}>{result.level}</strong>
            <strong style={{ color: "#344054" }}>Indicator score: {result.score}/100</strong>
          </div>
          <p style={{ color: "#667085", fontSize: "12px", lineHeight: 1.5 }}>This is a heuristic screening, not a definitive phishing verdict. Verify the sender through a trusted channel and do not open unexpected links or attachments.</p>
          {result.checks.length ? result.checks.map((check) => <div key={check.label} style={{ padding: "9px 0", borderTop: "1px solid rgba(16,24,40,.08)" }}><strong style={{ color: "#344054", fontSize: "13px" }}>{check.label}</strong><p style={{ margin: "3px 0 0", color: "#667085", fontSize: "12px" }}>{check.explanation}</p></div>) : <p style={{ color: "#187443", fontSize: "13px" }}>No common phishing indicators were found in the supplied content.</p>}
          {result.urls.length > 0 && <div style={{ marginTop: "10px", fontSize: "12px", color: "#475467" }}><strong>Links found:</strong><ul style={{ margin: "5px 0", paddingLeft: "20px" }}>{result.urls.map((url) => <li key={url} style={{ overflowWrap: "anywhere" }}>{url}{result.suspiciousUrls.includes(url) ? " — unusual pattern" : ""}</li>)}</ul></div>}
        </div>
      )}
    </section>
  );
}
