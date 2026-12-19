import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Assistant Endpoints
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { type, data } = req.body;
      let prompt = "";

      if (type === "mission") {
        prompt = `Analyze this mission task and provide a short AI note (max 15 words) and a probability percentage (0-100) for successful completion.
        Task: ${JSON.stringify(data)}
        Return JSON format: { "note": string, "probability": number }`;
      } else if (type === "risk") {
        prompt = `Assess the risk for this project module. Provide a risk score (0-100) and a brief warning if higher than 50.
        Module: ${JSON.stringify(data)}
        Return JSON format: { "score": number, "warning": string }`;
      } else {
        prompt = `Analyze this data: ${JSON.stringify(data)}. Provide a quick insight. 
        Return JSON format: { "insight": string }`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Gemini Analyze Error:", error);
      res.status(500).json({ error: "Failed to analyze data" });
    }
  });

  app.post("/api/gemini/custom-analyze", async (req, res) => {
    try {
      const { model, prompt, data } = req.body;
      const targetModel = model || "gemini-3.5-flash";

      const response = await ai.models.generateContent({
        model: targetModel,
        contents: `Instruction and prompt template: ${prompt}\n\nTarget data record context: ${JSON.stringify(data)}\n\nRespond with direct and specific analysis. Keep it brief, suitable for a spreadsheet row (max 15 words).`,
      });

      res.json({ text: response.text || "" });
    } catch (error: any) {
      console.error("Gemini Custom Analyze Error:", error);
      res.status(500).json({ error: error?.message || "Failed to execute custom analysis" });
    }
  });

  app.post("/api/gemini/command", async (req, res) => {
    try {
      const { command, context, model } = req.body;
      const targetModel = model || "gemini-3.5-flash";
      const prompt = `You are the Slate Planning Brain. Execute this command: "${command}".
      Current Sheet Data: ${JSON.stringify(context.data)}
      Current Mode: ${context.mode}
      
      Suggest actions to reorganize, prioritize, or improve this sheet.
      Return JSON format: { "suggestions": string[], "newActions": string[] }`;

      const response = await ai.models.generateContent({
        model: targetModel,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Gemini Command Error:", error);
      res.status(500).json({ error: "Command execution failed" });
    }
  });

  app.post("/api/gemini/behavior-upgrades", async (req, res) => {
    try {
      const { telemetryLogs, currentSheetData, languageMode, currentSettings, model } = req.body;
      const targetModel = model || "gemini-3.5-flash";
      
      const prompt = `You are the Advanced Lattice AI Analytics Architect.
      Create an extremely high-fidelity, customized Recommendations & Upgrades Document as a structured text file (Markdown format).
      The analysis MUST be deeply personalized and based purely on the following variables:
      1. Human Telemetry Interaction Logs: ${JSON.stringify(telemetryLogs || [])}
      2. Active Sheets Data Snapshot: ${JSON.stringify(currentSheetData || [])}
      3. Language Mode selected by user: ${languageMode ? "Simple Plain English Mode" : "Deep Cybersecurity Cyber Mode"}
      4. System Settings: ${JSON.stringify(currentSettings || {})}

      Analyze these logs to evaluate the user's focus patterns, anxiety ticks (e.g., frequent undos, rapid risk changes), workload density (high importance items vs low), structural organization preference, and speed of calibration.

      Compose a beautifully formatted text report. Address the user directly as a highly valued operational leader. 
      Use the following exact headers:
      
      # LATTICE OPERATIONAL RECOMMENDATION DOSSIER
      
      ## 1. STRATEGIC COGNITIVE PROFILE
      Define a highly descriptive human focus archetype name (e.g. "Vigilant Calibration Sentinel" or "Dynamic Task Orchestrator") and explain its behavioral indicators observed in the logs.
      
      ## 2. RECENT BEHAVIOR ANALYSIS & INSIGHTS
      Critique their specific patterns: How often did they create, delete, undo, toggle modes, or toggle settings? Offer deep psychological insights with numbers if relevant.
      
      ## 3. TAILORED WORKPLACE UPGRADES (ACTIONABLE)
      Provide at least 3 concrete visual layout, data configuration, or process upgrades directly designed for their style of work to relieve administrative burden and prevent ADHD burnout.
      
      ## 4. HUMAN HABIT ACCELERATION MATRIX
      Provide clear recommended focus block intervals, micro-break triggers, and risk mitigation strategies custom to their spreadsheet's listed hazards.
      
      ## 5. SYSTEM TUNING OPTIMIZATIONS
      Briefly evaluate their Settings (Entropy index, FPS, Theme, Synchronizers) and explain what tweaks would boost their direct efficiency.
      
      Keep the tone fully professional, intelligent, and highly supportive. Do not output generic lists—make it feel like a real personal advisor actually reviewed their exact telemetry inputs. Let it be engaging and profound.`;

      const response = await ai.models.generateContent({
        model: targetModel,
        contents: prompt
      });

      res.json({ document: response.text || "Failed to generate dossier." });
    } catch (error: any) {
      console.error("Gemini Behavior Upgrades Error:", error);
      res.status(500).json({ error: error?.message || "Failed to compile behavior recommendations" });
    }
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
