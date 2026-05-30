import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Let's parse large payloads since the client sends base64 image data
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Initialize GoogleGenAI
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route for voice command / math parsing
  app.post("/api/gemini/speech-to-math", async (req, res) => {
    try {
      const { transcript } = req.body;
      if (!transcript) {
        return res.status(400).json({ error: "Transcript is required" });
      }

      console.log("Processing speech math prompt through backend...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [{ 
          parts: [{ 
            text: `Resolva o seguinte problema matemático dito por voz: "${transcript}". Retorne apenas o resultado numérico final. Se não for um problema matemático, retorne "Erro".` 
          }] 
        }]
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Server API speech error:", err);
      res.status(500).json({ error: err.message || "Failed to process speech math" });
    }
  });

  // API Route for visual expression analysis
  app.post("/api/gemini/analyze-vision", async (req, res) => {
    try {
      const { base64Data } = req.body;
      if (!base64Data) {
        return res.status(400).json({ error: "Base64 image data is required" });
      }

      console.log("Analyzing image expression through backend...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              { text: "Detect the mathematical expression or calculation in this image. Solve it and return ONLY the final numerical result. If none found, return 'No math detected'." },
              { inlineData: { mimeType: "image/jpeg", data: base64Data } }
            ]
          }
        ]
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Server API vision error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze image" });
    }
  });

  // API root health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
