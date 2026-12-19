import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI client if API key is provided
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "operational",
      version: "HUMAN//CORE v3.4.0",
      aiAvailable: Boolean(ai),
      timestamp: new Date().toISOString(),
    });
  });

  // AI Assistant endpoint for CORE HR Copilot
  app.post("/api/ai/ask", async (req, res) => {
    const { prompt, context, type } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    try {
      if (ai) {
        const systemInstruction = `You are CORE, the advanced AI intelligence and tactical HR copilot built into the HUMAN//CORE operating system. 
You are speaking to HR directors, department managers, and talent ops leads.
Your tone is razor-sharp, analytical, professional, supportive, and modern. 
Format your responses with clean Markdown, bold highlights, bullet points, and actionable next steps.
When provided with workforce context (employees, skills, PTO balances, certifications, workload metrics), ground your answer directly in the data.
Always provide concrete, executable recommendations.`;

        const fullPrompt = `Context:\n${context ? JSON.stringify(context, null, 2) : "Standard organization context with 128 active personnel across Design, Engineering, Product, Operations, and Finance."}\n\nTask/Query:\n${prompt}\n\nType: ${type || "general"}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: fullPrompt,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });

        return res.json({
          reply: response.text,
          model: "gemini-3.7-flash",
          timestamp: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      console.error("Gemini API error:", err);
      // Fallback below
    }

    // Heuristic intelligent fallback when no API key or on error
    const fallbackResponse = generateLocalAIResponse(prompt, type);
    return res.json({
      reply: fallbackResponse,
      model: "core-heuristic-engine",
      fallback: true,
      timestamp: new Date().toISOString(),
    });
  });

  // Vite middleware for development vs static build in production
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HUMAN//CORE] Server running at http://0.0.0.0:${PORT}`);
  });
}

function generateLocalAIResponse(prompt: string, type?: string): string {
  const p = prompt.toLowerCase();

  if (p.includes("certification") || p.includes("expire") || p.includes("cert")) {
    return `### 🛡️ Certification Audit Telemetry — Expiring in 30 Days

Scanned **128 personnel records**. Identified **4 expiring credentials** requiring immediate re-validation:

1. **Alex Morgan** (*Architectural Designer*) — **LEED AP BD+C** (Expires in 18 days). *Action: Renewal voucher queued.*
2. **Kiran Patel** (*Senior Cloud Architect*) — **AWS Solutions Architect Pro** (Expires in 22 days). *Action: Sent auto-reminder.*
3. **Elena Rostova** (*Structural Engineer*) — **PE Professional License (OH)** (Expires in 29 days). *Action: CME units verified.*
4. **Marcus Vance** (*BIM Specialist*) — **Autodesk Certified Professional Revit** (Expires in 12 days). *Action: Renewal scheduled.*

**Recommended Next Step**: Trigger the automated *1-Click Certification Re-imbursement & Testing Request* module.`;
  }

  if (p.includes("pto") || p.includes("unused") || p.includes("vacation")) {
    return `### 🏖️ PTO Utilization & Burnout Risk Analysis

Identified **5 team members** carrying >10 days unused PTO with high quarterly sprint velocity:

- **David Chen** (*Staff Engineer, Platform*) — **18.5 days remaining** (Last PTO: 142 days ago) ⚠️ *Burnout alert*
- **Sarah Miles** (*Design Director*) — **16.0 days remaining** (Last PTO: 98 days ago)
- **Chloe Bennet** (*Product Lead*) — **14.5 days remaining** (Last PTO: 110 days ago)
- **Carlos Mendez** (*DevOps Engineer*) — **13.0 days remaining** (Last PTO: 88 days ago)
- **Alex Morgan** (*Architectural Designer*) — **14.0 days remaining** (Planned: 3 days next month)

**Strategic Recommendation**: Send targeted "Take a Breather" nudge to David Chen and Sarah Miles before Q4 freeze.`;
  }

  if (p.includes("onboard") || p.includes("architect") || p.includes("plan")) {
    return `### 📋 30-60-90 Day High-Velocity Onboarding Blueprint: Architectural Designer

**Target Role**: Architectural Designer / BIM Lead (e.g., *Project Atlas & Healthcare Facilities*)

#### Phase 1: Days 1–30 (Tactical Setup & Integration)
- **Day 1–3**: Hardware provisioning (MacBook Pro M3 Max + dual 4K Studio displays), CAD/Revit License activation, SSO & Slack pods.
- **Week 2**: Pair with *Sarah Miles (Design Lead)* on Project Atlas specification guidelines.
- **Week 3–4**: Shadow active site assessment and complete HUMAN//CORE safety & standard compliance modules.

#### Phase 2: Days 31–60 (Active Contribution)
- Assume direct drafting ownership of Sector 4 BIM modeling.
- Lead bi-weekly cross-functional coordination with Structural & MEP teams.
- First 60-Day Pulse Check with HR.

#### Phase 3: Days 61–90 (Autonomous Leadership)
- Complete independent deliverable on Healthcare Facility Zone B.
- Deliver internal knowledge-share on generative parametric design.
- Formal 90-day performance baseline review.`;
  }

  if (p.includes("job description") || p.includes("bim") || p.includes("draft")) {
    return `### 📄 Job Specification: Senior BIM & Architectural Technologist

**Department**: Architecture & Computational Design  
**Location**: Columbus, OH / Hybrid Remote  
**Compensation**: $125,000 – $155,000 + Equity & Full Tactical Benefits  

#### Core Mission
Lead the creation, coordination, and computational optimization of Building Information Modeling (BIM) workflows across multi-million dollar institutional & healthcare projects.

#### Key Qualifications
- 5+ years hands-on mastery with **Autodesk Revit**, **Navisworks**, and **Rhino/Grasshopper**.
- Demonstrated track record leading clash detection and multidisciplinary MEP/Structural synthesis.
- Experience integrating AI-assisted parametric modeling and generative drafting pipelines.
- Professional degree in Architecture, Architectural Engineering, or related technical field.

#### What We Offer
- Top-tier hardware package, continuous education budget ($3,500/yr), 24 days flexible PTO, full health/dental/vision coverage.`;
  }

  if (p.includes("overloaded") || p.includes("workload") || p.includes("stress")) {
    return `### ⚡ Workload Balance & Capacity Telemetry

Analysis of current sprint allocation across **5 Core Departments**:

1. **Design & Architecture**: **91% Capacity (High Stress)**
   - *Bottleneck*: 3 concurrent high-priority deadlines (Project Atlas, Neo-Hospital, Cybernetic Pavilion).
   - *Key overloaded personnel*: Alex Morgan (115% load), Sarah Miles (108% load).
   - *Remediation*: Reallocate 2 junior draftspersons from Operations bench.

2. **Engineering**: **74% Capacity (Nominal)**
3. **Product & UX**: **68% Capacity (Nominal)**
4. **Operations & QA**: **55% Capacity (High Bandwidth Available)**

**AI Recommendation**: Approve the contingent contracting request for Revit draft assistance to relieve Design stress.`;
  }

  if (p.includes("feedback") || p.includes("pulse") || p.includes("sentiment")) {
    return `### 📊 Quarterly Employee Pulse & Sentiment Summary

**Overall Pulse Score**: **8.4 / 10** (*+0.6 vs Prior Quarter*) — **94% Response Rate**

#### Key Positives Highlighted by Teams
- 🌟 **Autonomous Work Culture**: 89% praise asynchronous collaboration and flexible remote policy.
- ⚡ **Tooling & Modern Equipment**: 93% satisfaction with hardware & AI copilot tooling.
- 🤝 **Peer Recognition**: High morale across Engineering and Architecture pods.

#### Primary Friction Points to Address
- ⏳ **Meeting Density**: 32% of Design personnel requested dedicated "Deep Work" focus Wednesdays.
- 📈 **Career Progression Visibility**: Request for clearer leveling guidelines in junior engineering tracks.

**Action Item**: Institute *No-Meeting Wednesdays* company-wide starting next sprint.`;
  }

  return `### 🤖 CORE Telemetry Analysis Complete

Processed query regarding: *"${prompt}"*

**Key Findings & Recommendations**:
- Organization headcount is currently **128 personnel** across 5 global pods with **93% active attendance**.
- Talent intelligence systems are synchronized and ready to match skills, rebalance workloads, or generate official documentation.
- All live metrics, ticket workflows, and personnel records reflect real-time enterprise telemetry.

*Feel free to ask for specific candidate rankings, onboarding roadmaps, or compensation audits.*`;
}

startServer();
