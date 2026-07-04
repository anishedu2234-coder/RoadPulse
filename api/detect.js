// api/detect.js — Vercel/Netlify function or Cloudflare Worker equivalent
export default async function handler(req, res) {
  // Set CORS headers for local/cross-origin testing if needed
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { image } = req.body; // base64-encoded image string from the browser
    if (!image) {
      res.status(400).json({ error: "Missing image in request body" });
      return;
    }

    const apiKey = process.env.ROBOFLOW_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: "Server misconfiguration: Roboflow API key missing" });
      return;
    }

    // Strip out data URL prefix if present (Vercel Node.js body parser retains it)
    let base64Image = image;
    if (base64Image.includes(",")) {
      base64Image = base64Image.split(",")[1];
    }

    // Call Roboflow hosted serverless inference API with a 30% confidence threshold filter
    const response = await fetch(
      `https://serverless.roboflow.com/indian-road-potholes/5?api_key=${apiKey}&confidence=0.3`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: base64Image,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({ error: `Roboflow API error: ${errorText}` });
      return;
    }

    const result = await response.json();
    res.status(200).json(result);
  } catch (err) {
    console.error("Inference proxy error:", err);
    res.status(500).json({ error: "Detection service unavailable" });
  }
}
