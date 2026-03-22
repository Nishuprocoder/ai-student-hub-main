/**
 * POST /generate-resume
 * ATS Resume Generator: accepts full form data, calls Google Gemini, returns { resume }
 */
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'placeholder-key';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Exact ATS prompt structure (as specified in requirements)
const ATS_SYSTEM_PROMPT = `You are an expert ATS (Applicant Tracking System) resume writer for Computer Science students. Output plain text only, no markdown.`;

const ATS_USER_PROMPT_INSTRUCTIONS = `Generate a clean, professional, ATS-friendly resume for a Computer Science student.

Follow this exact structure:

1. Name and Contact Information - Format EXACTLY like this:
   <h2 style="margin-bottom: 5px;">Full Name</h2>
   <p>+91 98765 43210 | email@example.com</p>
   <p>
     <a href="https://linkedin.com/in/username" target="_blank">LinkedIn</a> | 
     <a href="https://github.com/username" target="_blank">GitHub</a> | 
     <a href="https://leetcode.com/username" target="_blank">LeetCode</a>
   </p>
   
2. EDUCATION
3. PROJECTS (include tech stack + bullet points)
4. TECHNICAL SKILLS (categorized)
5. CERTIFICATIONS
6. ACHIEVEMENTS
7. EXTRACURRICULAR ACTIVITIES
8. INTERESTS

CONTACT SECTION RULES:
- Use <a href="URL" target="_blank">Display Text</a> format ONLY
- Do NOT use markdown like [text](link)
- Do NOT show raw URLs
- Phone and Email are plain text separated by |
- Links are on separate line
- All links must open in new tab (target="_blank")

Other Instructions:
- Use bullet points, not paragraphs
- Use strong action verbs (Developed, Built, Implemented)
- Keep it concise and professional
- Mention technologies used in projects
- Format output cleanly with proper spacing
- Make it ATS-friendly`;

/**
 * Build the user message with all form data for the AI
 */
function buildUserMessage(body) {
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
  } = body;

  const projectsText = Array.isArray(projects) && projects.length > 0
    ? projects
        .map(
          (p) =>
            `- ${p.name || 'Project'} | Tech: ${p.techStack || 'N/A'}\n  ${p.description || 'No description'}`
        )
        .join('\n')
    : 'None provided';

  return `${ATS_USER_PROMPT_INSTRUCTIONS}

---
CANDIDATE INFORMATION (use only this data):
---
Name: ${name || 'Not provided'}
Phone: ${phone || 'Not provided'}
Email: ${email || 'Not provided'}
LinkedIn: ${linkedin || 'Not provided'}
GitHub: ${github || 'Not provided'}
LeetCode: ${leetcode || 'Not provided'}

Education: ${education || 'Not provided'}

Skills: ${Array.isArray(skills) ? skills.join(', ') : skills || 'Not provided'}

Projects:
${projectsText}

Certifications: ${certifications || 'Not provided'}

Achievements: ${achievements || 'Not provided'}

Extracurricular Activities: ${extracurricular || 'Not provided'}

Interests: ${interests || 'Not provided'}`;
}

function convertLinksToHTML(text) {
  // Convert plain text LinkedIn, GitHub, LeetCode URLs to HTML links
  let html = text;
  
  // Replace LinkedIn URLs
  html = html.replace(
    /(https?:\/\/[^\s]*linkedin\.com\/[^\s]+)/gi,
    '<a href="$1" target="_blank">LinkedIn</a>'
  );
  
  // Replace GitHub URLs  
  html = html.replace(
    /(https?:\/\/[^\s]*github\.com\/[^\s]+)/gi,
    '<a href="$1" target="_blank">GitHub</a>'
  );
  
  // Replace LeetCode URLs
  html = html.replace(
    /(https?:\/\/[^\s]*leetcode\.com\/[^\s]+)/gi,
    '<a href="$1" target="_blank">LeetCode</a>'
  );
  
  return html;
}

router.post('/', async (req, res) => {
  try {
    const body = req.body;

    if (!body.name || !String(body.name).trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const userMessage = buildUserMessage(body);

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `${ATS_SYSTEM_PROMPT}

${userMessage}`;

    const result = await model.generateContent(prompt);
    let generatedText = result.response.text()?.trim();

    if (!generatedText) {
      return res.status(500).json({ error: 'No resume content generated' });
    }

    // Convert plain text URLs to HTML links
    generatedText = convertLinksToHTML(generatedText);

    return res.json({ resume: generatedText });
  } catch (err) {
    if (err.status === 401 || err.message?.includes('API key')) {
      return res.status(401).json({
        error: 'Invalid Gemini API key. Set GEMINI_API_KEY in your environment.',
      });
    }
    console.error('generate-resume error:', err);
    return res.status(500).json({
      error: err.message || 'Failed to generate resume',
    });
  }
});

module.exports = router;
