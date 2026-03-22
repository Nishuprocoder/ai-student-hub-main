/**
 * AI Student Hub - Backend Server
 * ATS Resume Generator using OpenRouter API (SECURE: key from server .env)
 */

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import notesRoutes from "./routes/notes.js";
import resumeRoutes from "./routes/resume.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

// OpenRouter: use GPT-3.5 Turbo everywhere (no Mistral)
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "openai/gpt-3.5-turbo";

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "AI Student Hub API is running 🚀",
    endpoint: "POST /generate-resume",
  });
});

// ✅ Legacy hackathon APIs used by existing frontend pages
app.use("/api/notes", notesRoutes);
app.use("/api/resume", resumeRoutes);

// ✅ ATS Resume Generator
app.post("/generate-resume", async (req, res) => {
  try {
    console.log("Incoming request:", req.body);

    const {
      name,
      phone,
      email,
      linkedin,
      github,
      leetcode,
      education,
      skills,
      projects,
      certifications,
      achievements,
      extracurricular,
      interests,
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, error: "Name is required" });
    }

    const key = process.env.OPENROUTER_API_KEY;
    if (!key) {
      return res.status(500).json({ success: false, error: "Server API key missing" });
    }

    // ✅ Format data
    const projectsText =
      Array.isArray(projects) && projects.length > 0
        ? projects
            .map(
              (p) =>
                `- ${p.name || "Project"} | Tech: ${
                  p.techStack || "N/A"
                }\n  ${p.description || "No description"}`
            )
            .join("\n")
        : "None provided";

    const skillsText = Array.isArray(skills)
      ? skills.join(", ")
      : skills || "";

    // ✅ Strict ATS prompt - plain text only, no markdown
    const prompt = `Generate a clean, professional ATS-friendly resume.

STRICT OUTPUT RULES (VERY IMPORTANT):

1. DO NOT use any markdown symbols:
   - No ** (bold markers)
   - No #
   - No *
   - Output must be plain text only

2. Header:
   - First line: Candidate Name (UPPERCASE, clean text, NO **)
   - Center aligned (visually structured, no markdown)
   - Second line: Phone • Email
   - Third line: LinkedIn • GitHub • LeetCode
   - Use " • " separator only

3. Section Headings:
   - EDUCATION, PROJECTS, TECHNICAL SKILLS, etc.
   - UPPERCASE
   - Clean text (NO **, NO markdown)
   - Add underline with dashes below each heading. Example:
     EDUCATION
     ----------

4. Bullet Points:
   - Use "•" only
   - No "-" or "*"
   - Proper indentation
   - Clean alignment

5. Projects Section:
   - Project title in ONE line: Project Name | Tech Stack
   - Example: Resume Screening Bot | FastAPI, React, NLP
   - Followed by bullet points:
     • Developed...
     • Implemented...
     • Built...

6. STRICTLY REMOVE:
   - Any introduction text
   - Any ending notes
   - Any explanation
   - Any "Here's your resume"
   - Any "ATS tips"

7. Data Rules:
   - Use ONLY provided user input
   - Do NOT assume or invent anything
   - If any skills are provided, you MUST include a TECHNICAL SKILLS section in this exact format:
     TECHNICAL SKILLS
     ----------
     • Languages: ...
     • Frameworks: ...
     • Tools: ...
   - Do NOT merge skills into any other section
   - Skip sections completely if they have no data (EXCEPT TECHNICAL SKILLS when skills are provided)

8. Spacing:
   - Proper spacing between sections
   - Clean, readable format like real resume

Generate a professional ATS-friendly resume using the following details. Output only the resume content, no intro or outro.

---
CANDIDATE DATA:
---
Name: ${name || ""}
Phone: ${phone || ""}
Email: ${email || ""}
LinkedIn: ${linkedin || ""}
GitHub: ${github || ""}
LeetCode: ${leetcode || ""}

Education: ${education || ""}

Skills: ${skillsText}

Projects:
${projectsText}

Certifications: ${certifications || ""}
Achievements: ${achievements || ""}
Extracurricular Activities: ${extracurricular || ""}
Interests: ${interests || ""}
`;

    // ✅ API CALL
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
      }),
    });

    const data = await response.json();
    console.log("OpenRouter response:", data);

    if (!response.ok) {
      console.error("OpenRouter resume error:", data);
      return res.status(response.status).json({
        success: false,
        error:
          data?.error?.message ||
          data?.error ||
          "OpenRouter API error",
      });
    }

    const generatedText =
      data?.choices?.[0]?.message?.content?.trim();

    if (!generatedText) {
      return res.status(500).json({
        success: false,
        error: "No resume content generated",
      });
    }

    return res.json({ success: true, data: { resume: generatedText } });
  } catch (error) {
    console.error("Resume generator error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Code Generator: POST /api/code/generate (also keep /generate-code for backward compat)
const codeGenerateHandler = async (req, res) => {
  try {
    const { prompt, language } = req.body;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ success: false, error: "Prompt is required" });
    }

    const key = process.env.OPENROUTER_API_KEY;
    if (!key) {
      return res.status(500).json({ success: false, error: "Server API key missing" });
    }

    const lang = language || "Python";
    const userPrompt = `You are an expert ${lang} programmer. Generate clean, optimized code for: ${prompt}. Include comments, explanation, time complexity, and example usage.`;

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter code error:", data);
      return res.status(response.status).json({
        success: false,
        error: data?.error?.message || data?.error || "OpenRouter API error",
      });
    }

    const generatedCode = data?.choices?.[0]?.message?.content?.trim();
    if (!generatedCode) {
      return res.status(500).json({ success: false, error: "No code generated" });
    }

    return res.json({ success: true, code: generatedCode });
  } catch (error) {
    console.error("Code generator error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
};

app.post("/api/code/generate", codeGenerateHandler);
app.post("/generate-code", codeGenerateHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Start server (use PORT in .env, e.g. 5001, to match frontend baseURL)
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});