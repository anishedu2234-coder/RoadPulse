import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      {
        name: 'api-detect-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url?.startsWith('/api/detect') && req.method === 'POST') {
              try {
                let body = '';
                req.on('data', chunk => { body += chunk; });
                req.on('end', async () => {
                  try {
                    if (!body) {
                      res.statusCode = 400;
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify({ error: "Missing body" }));
                      return;
                    }
                    const parsed = JSON.parse(body);
                    const image = parsed.image;
                    let base64Image = image;
                    if (base64Image.includes(",")) {
                      base64Image = base64Image.split(",")[1];
                    }
                    const apiKey = env.ROBOFLOW_API_KEY || 'Vin20UqP0gytm8RUeMxv';
                    
                    const response = await fetch(
                      `https://serverless.roboflow.com/indian-road-potholes/5?api_key=${apiKey}&confidence=0.3`,
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: base64Image,
                      }
                    );
                    
                    if (!response.ok) {
                      const errText = await response.text();
                      res.statusCode = response.status;
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify({ error: `Roboflow error: ${errText}` }));
                      return;
                    }

                    const result = await response.json();
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify(result));
                  } catch (err) {
                    console.error("Local proxy error:", err);
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: "Detection service unavailable" }));
                  }
                });
              } catch (err) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: "Error parsing body" }));
              }
            } else {
              next();
            }
          });
        }
      }
    ]
  }
})

