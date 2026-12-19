import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { registerShopifyRoutes } from "./server/shopify/ShopifyRoutes";

dotenv.config(); // local .env if present
// Also load the Slate root .env (contains SHOPIFY_* vars set by the host)
dotenv.config({ path: path.resolve(process.cwd(), "..", "..", ".env"), override: false });


const PORT = Number(process.env.PORT) || 3000;
const APP_ORIGIN = (process.env.APP_ORIGIN || `http://127.0.0.1:${PORT}`).replace(/\/$/, "");

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "Slate OS Core & Workspace Bridge",
    });
  });

  // Register Shopify Routes
  registerShopifyRoutes(app);

  // ==========================================
  // Google auth and API ownership lives in the root Slate 3002 server.
  // This process only serves Workspace UI and forwards compatibility requests.
  const slateApi = 'http://127.0.0.1:3002';

  app.use('/api/google', async (req, res) => {
    try {
      const target = new URL(`${slateApi}${req.originalUrl}`);
      // Forward headers but drop hop-by-hop framing headers: the body is
      // re-framed by fetch below (forwarding content-length/connection made
      // downstream see an empty body on POSTs — registry/mutation routes
      // failed with "name is required").
      const HOP_BY_HOP = new Set(['host', 'connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'content-length']);
      const headers: Record<string, string> = {};
      for (const [key, value] of Object.entries(req.headers)) {
        if (HOP_BY_HOP.has(key.toLowerCase()) || typeof value !== 'string') continue;
        headers[key] = value;
      }
      // Route the body to the upstream. express.json() (mounted globally) has
      // already consumed the raw stream when the content type matched, so a
      // plain stream read yields an empty body on JSON POSTs — re-serialize
      // the parsed body in that case; otherwise stream the raw body untouched.
      const isJson = (req.headers['content-type'] || '').includes('application/json');
      let bodyInit: Buffer | string | undefined;
      if (req.readableEnded) {
        bodyInit = JSON.stringify(req.body ?? {});
      } else {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        bodyInit = chunks.length > 0 ? Buffer.concat(chunks) : undefined;
      }
      if (bodyInit !== undefined && isJson && !headers['content-type']) {
        headers['content-type'] = 'application/json';
      }
      const response = await fetch(target, {
        method: req.method,
        headers,
        body: bodyInit,
      });
      const contentType = response.headers.get('content-type') || 'application/json';
      res.status(response.status).type(contentType.includes('json') ? 'json' : contentType);
      res.send(await response.text());
    } catch (error: any) {
      res.status(502).json({ ok: false, error: 'SLATE_AUTHORITY_UNAVAILABLE', message: error?.message || 'Root Slate server unavailable.' });
    }
  });

  app.get('/api/auth/google', (_req, res) => res.redirect(307, `${slateApi}/api/google/auth/start`));
  app.get('/api/auth/google/callback', (_req, res) => res.redirect(307, `${slateApi}/api/google/auth/callback`));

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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Slate OS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});


