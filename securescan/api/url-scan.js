import axios from "axios";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: "VirusTotal API key is not configured on Vercel.",
    });
  }

  const submittedUrl = String(req.body?.url || "").trim();
  if (!submittedUrl || submittedUrl.length > 2048) {
    return res.status(400).json({ success: false, message: "Please provide a valid URL." });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(submittedUrl);
  } catch {
    return res.status(400).json({ success: false, message: "Please provide a valid URL." });
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password) {
    return res.status(400).json({
      success: false,
      message: "Only HTTP and HTTPS links without embedded credentials are allowed.",
    });
  }

  try {
    const response = await axios.post(
      "https://www.virustotal.com/api/v3/urls",
      new URLSearchParams({ url: parsedUrl.href }).toString(),
      {
        headers: {
          "x-apikey": apiKey,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        timeout: 30000,
      }
    );

    return res.status(200).json({
      success: true,
      message: "URL submitted successfully.",
      analysisId: response.data.data.id,
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.error?.code ||
      error.message ||
      "Unable to scan this URL.";

    console.error("VirusTotal URL scan error:", message);
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      success: false,
      message: `URL scanning failed: ${message}`,
    });
  }
}
