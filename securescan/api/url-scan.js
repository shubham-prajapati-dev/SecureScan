import axios from "axios";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey) return res.status(500).json({ success: false, message: "VirusTotal API key is not configured on Vercel." });

  const submittedUrl = typeof req.body?.url === "string" ? req.body.url.trim() : "";
  let parsedUrl;
  try { parsedUrl = new URL(submittedUrl); }
  catch { return res.status(400).json({ success: false, message: "Please provide a valid website URL." }); }
  if (!["http:", "https:"].includes(parsedUrl.protocol) || !parsedUrl.hostname || parsedUrl.username || parsedUrl.password) {
    return res.status(400).json({ success: false, message: "Only valid HTTP and HTTPS URLs are supported." });
  }

  try {
    const params = new URLSearchParams({ url: parsedUrl.href });
    const response = await axios.post("https://www.virustotal.com/api/v3/urls", params.toString(), {
      headers: { "content-type": "application/x-www-form-urlencoded", "x-apikey": apiKey },
      timeout: 30000,
    });
    return res.status(200).json({ success: true, message: "URL submitted successfully.", analysisId: response.data.data.id });
  } catch (error) {
    const status = error.response?.status || 500;
    const message = error.response?.data?.error?.message || error.response?.data?.error?.code || error.message || "Link scanning failed.";
    console.error("VirusTotal URL submission error:", message);
    return res.status(status >= 400 && status < 600 ? status : 500).json({ success: false, message: `Link scanning failed: ${message}` });
  }
}
