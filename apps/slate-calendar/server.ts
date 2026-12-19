import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// DECOMMISSIONED (2026-11-22, Slate AI localization plan Phase 2):
// The Google Gemini integration (gemini-2.5-flash via @google/genai and
// GEMINI_API_KEY) has been REMOVED from Slate. AI Quick Add event parsing now
// runs on Slate's own local model (Ollama · bonsai-2:latest) inside the Slate
// host as the tool package server/tools/calendar-quick-add/
// (tool id: calendar_parse_event).
//
// This dev server now keeps working for standalone `npm run dev` usage by
// PROXYING /api/parse-event to the Slate host. Run the Slate host
// (node server.js, default port 3002) alongside this dev server.

const SLATE_HOST = process.env.SLATE_HOST_URL || "http://127.0.0.1:3002";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxied to the Slate host's tool-backed endpoint (bonsai-2:latest, local).
  // Same request/response shape as before: { text, referenceDate } ->
  // { success: true, event } | { error }.
  app.post("/api/parse-event", async (req, res) => {
    try {
      const response = await fetch(`${SLATE_HOST}/api/parse-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: req.body?.text, referenceDate: req.body?.referenceDate }),
        signal: AbortSignal.timeout(120000),
      });
      const payload = await response.json().catch(() => ({}));
      return res.status(response.status).json(payload);
    } catch (err: any) {
      console.error("[parse-event proxy] Slate host unreachable:", err.message);
      return res.status(502).json({ error: "Slate host unreachable — start the Slate host (node server.js); AI parsing moved there." });
    }
  });

  // Health check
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, () => {
    console.log(`Calendar dev server (Gemini-free proxy mode) running at http://localhost:${PORT}`);
    console.log(`AI parsing proxied to Slate host: ${SLATE_HOST}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
