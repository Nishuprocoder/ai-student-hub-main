/**
 * Notes Generator API
 * Accepts a topic or raw text and returns structured notes (simulated generation)
 */

import express from "express";
import multer from "multer";
import pdf from "pdf-parse";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "openai/gpt-3.5-turbo";

// GPT-3.5 context limit ~16k tokens; each chunk stays under ~7k tokens so prompt + response fit
const CHUNK_CHARS = 24000;
const OVERLAP_CHARS = 800; // overlap between chunks to avoid cutting concepts

/** Split text into chunks by size, breaking at paragraph boundaries when possible. */
function chunkText(text) {
  if (!text || text.length <= CHUNK_CHARS) return [text].filter(Boolean);
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + CHUNK_CHARS, text.length);
    if (end < text.length) {
      const searchStart = Math.max(start, end - 1200);
      const paragraphBreak = text.lastIndexOf("\n\n", end);
      if (paragraphBreak > searchStart) end = paragraphBreak + 2;
      else {
        const lineBreak = text.lastIndexOf("\n", end);
        if (lineBreak > searchStart) end = lineBreak + 1;
      }
    }
    chunks.push(text.slice(start, end));
    start = end - (end < text.length ? OVERLAP_CHARS : 0);
    if (start >= text.length) break;
  }
  return chunks;
}

function buildNotesPrompt(topic, fileContent, partLabel = null) {
  const partInstruction = partLabel
    ? `\nThis is ${partLabel}. Generate notes for THIS section only. Use the same structure below. Do not add "Part X" in headings; just continue with Subject/Topic/Goal/Steps for this section's content.\n`
    : "";
  return `You are a top university professor and expert note-making assistant.

Your task is to read the content and generate HIGH-QUALITY STUDY NOTES in a premium, step-by-step format.
${partInstruction}

INPUT:
${topic ? `Topic: ${topic}` : ""}
${fileContent ? `PDF Content:\n${fileContent}` : ""}

INSTRUCTIONS:
1. Read the content carefully. Identify the subject (e.g. Computer Science), the main topic, and learning goals.
2. Structure notes as clear STEPS. Each step has a title and subsections (e.g. 2.1 Definition and Meaning).
3. Use **bold** for key terms and definitions. Use blockquotes (>) for quoted definitions from authors.
4. If topic is provided, focus on it but use the full PDF content.
5. DO NOT use generic placeholders, repeat content, or random bullets.

----------------------------------

OUTPUT FORMAT (STRICT MARKDOWN):

## Subject: <Subject Name>
(e.g. Computer Science)

## Topic: <Topic Name>
(e.g. Introduction to Machine Learning)

## Goal
- What the reader will learn (clear learning objectives, bullet points)

---

### Step 1: <Step Title>
(e.g. Restating the Problem)
- Numbered or bullet points for this step
- Key questions or areas to cover

### Step 2: <Step Title>
(e.g. Understanding the Concept)

#### 2.1 <Subsection Title>
- Definition and explanation
- Use **bold** for key terms (e.g. **experience (E)**, **task (T)**)
- Use blockquote for author definitions:
  > Arthur Samuel (1959): "Machine learning is..."

#### 2.2 <Next Subsection> (if needed)
- Same style

### Step 3: <Step Title>
- Continue in same format

(Add more steps as needed for the content.)

---

### Final Summary
- Short revision notes for the whole content

----------------------------------

STYLE: Clean, hierarchical, exam-focused, easy to revise. Generate the BEST possible notes.`;
}

// Now supports JSON body (topic/sourceText) OR PDF upload (file)
router.post("/generate", upload.single("file"), async (req, res) => {
  try {
    const topic = req.body.topic;
    const sourceText = req.body.sourceText;
    const file = req.file;

    if (!topic && !sourceText && !file) {
      return res.status(400).json({
        success: false,
        error: "Provide a topic or upload a PDF.",
      });
    }

    let extractedText = sourceText || "";

    // If PDF uploaded, extract text
    if (file && file.mimetype === "application/pdf") {
      try {
        const data = await pdf(file.buffer);
        extractedText = (extractedText + "\n" + (data.text || "")).trim();
      } catch (err) {
        console.error("PDF parse error:", err);
        // fallback: still continue with topic / existing text
      }
    }

    const key = process.env.OPENROUTER_API_KEY;
    if (!key) {
      return res.status(500).json({
        success: false,
        error: "Server API key missing (OPENROUTER_API_KEY)",
      });
    }

    let chunks = chunkText(extractedText);
    if (chunks.length === 0 && topic) {
      chunks = [""];
    }
    const allNotes = [];

    for (let i = 0; i < chunks.length; i++) {
      const partLabel =
        chunks.length > 1 ? `Part ${i + 1} of ${chunks.length} of the document` : null;
      const prompt = buildNotesPrompt(topic, chunks[i], partLabel);

      const response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 4096,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("OpenRouter notes error:", data);
        return res.status(response.status).json({
          success: false,
          error: data?.error?.message || data?.error || "Failed to generate notes",
        });
      }

      const notesText = data.choices?.[0]?.message?.content?.trim();
      if (!notesText) {
        return res.status(500).json({
          success: false,
          error: "No notes content generated",
        });
      }

      allNotes.push(notesText);
    }

    const combinedNotes =
      allNotes.length === 1
        ? allNotes[0]
        : allNotes
            .map((section, idx) =>
              idx === 0
                ? section
                : `\n\n---\n\n## Continued (Part ${idx + 1})\n\n${section}`
            )
            .join("");

    return res.json({ success: true, data: { notes: combinedNotes } });
  } catch (err) {
    console.error("Notes generation error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Notes generation failed",
    });
  }
});

export default router;
