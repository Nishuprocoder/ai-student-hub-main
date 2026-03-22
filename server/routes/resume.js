/**
 * Resume Generator API
 * Accepts user details and returns a formatted resume (simulated generation)
 */

import express from "express";

const router = express.Router();

// POST /api/resume/generate
// Body: { name, skills, education } (email, experience optional)
router.post("/generate", (req, res) => {
  try {
    const { name, email, skills, experience, education } = req.body;

    // Basic validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: "Name is required",
      });
    }

    // Build a simple formatted resume (in a real app you might use a template or AI)
    const resume = {
      name: name.trim(),
      email: (email || '').trim(),
      skills: Array.isArray(skills)
        ? skills
        : (skills || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
      experience: experience || "No experience provided.",
      education: education || "No education provided.",
      generatedAt: new Date().toISOString(),
    };

    // Format as readable text for display
    const formatted = [
      resume.name,
      resume.email ? resume.email : null,
      "---",
      "SKILLS",
      resume.skills.length ? resume.skills.join(", ") : "None listed",
      "---",
      "EDUCATION",
      resume.education,
    ]
      .filter(Boolean)
      .join('\n');

    res.json({
      success: true,
      resume: formatted,
      data: resume,
    });
  } catch (err) {
    console.error("Resume generation error:", err);
    res.status(500).json({ success: false, error: "Failed to generate resume" });
  }
});

export default router;
