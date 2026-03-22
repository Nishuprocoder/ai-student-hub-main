import { useState, useRef } from "react";
import { generateATSResume } from "../services/api";

const defaultProject = { name: "", techStack: "", description: "" };

function ensureUrl(url) {
  if (!url || !url.trim()) return "";
  const u = url.trim();
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

// Reusable input styles for consistency and focus
const inputBase =
  "w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow";
const labelBase = "block text-sm font-medium text-slate-700 mb-1.5";
const sectionTitle = "text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4";

function ResumeGenerator() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    linkedin: "",
    github: "",
    leetcode: "",
    education: "",
    skills: "",
    projects: [{ ...defaultProject }],
    certifications: "",
    achievements: "",
    extracurricular: "",
    interests: "",
  });

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const resumeRef = useRef(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const updateProject = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.projects];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, projects: updated };
    });
  };

  const addProject = () => {
    setForm((prev) => ({
      ...prev,
      projects: [...prev.projects, { ...defaultProject }],
    }));
  };

  const removeProject = (index) => {
    if (form.projects.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  const buildPayload = () => {
    const skillsArray = form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const projectsFiltered = form.projects
      .filter((p) => p.name?.trim() || p.techStack?.trim() || p.description?.trim())
      .map((p) => ({
        name: (p.name || "").trim(),
        techStack: (p.techStack || "").trim(),
        description: (p.description || "").trim(),
      }));

    return {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      linkedin: form.linkedin.trim(),
      github: form.github.trim(),
      leetcode: form.leetcode.trim(),
      education: form.education.trim(),
      skills: skillsArray,
      projects: projectsFiltered,
      certifications: form.certifications.trim(),
      achievements: form.achievements.trim(),
      extracurricular: form.extracurricular.trim(),
      interests: form.interests.trim(),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResume(null);
    try {
      const data = await generateATSResume(buildPayload());
      const resumeText = data?.data?.resume ?? data?.resume;
      if (!resumeText) throw new Error("No resume generated");
      setResume(resumeText);
      setTimeout(() => resumeRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resume);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Copy failed");
    }
  };

  const handlePrintPDF = () => {
    // Format resume for PDF with proper styling and clickable header links
    const formatResumeForPDF = (text, formData) => {
      const lines = text.split("\n");
      let html = "";
      let isHeader = true;
      let headerLines = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const nextLine = i < lines.length - 1 ? lines[i + 1]?.trim() : "";

        // Skip underline dashes
        if (line.match(/^-+$/)) continue;

        // Detect section headings
        const isSectionHeading =
          line.length > 0 &&
          line.length < 50 &&
          line === line.toUpperCase() &&
          !line.includes("•") &&
          nextLine.match(/^-+$/);

        // Header section (first 3 lines, centered) — use form data for clickable links
        if (isHeader && line && !isSectionHeading) {
          headerLines.push(line);
          if (headerLines.length === 3 || (i < lines.length - 1 && lines[i + 1]?.trim().match(/^-+$/))) {
            const name = headerLines[0] || (formData && formData.name) || "";
            const phone = formData?.phone?.trim() || "";
            const email = formData?.email?.trim() || "";
            const linkedin = formData?.linkedin?.trim() ? ensureUrl(formData.linkedin) : "";
            const github = formData?.github?.trim() ? ensureUrl(formData.github) : "";
            const leetcode = formData?.leetcode?.trim() ? ensureUrl(formData.leetcode) : "";
            let line2 = "";
            if (phone && email) line2 = `<a href="tel:${phone}" style="color: #334155;">${phone}</a> • <a href="mailto:${email}" style="color: #334155;">${email}</a>`;
            else if (phone) line2 = `<a href="tel:${phone}" style="color: #334155;">${phone}</a>`;
            else if (email) line2 = `<a href="mailto:${email}" style="color: #334155;">${email}</a>`;
            const linkParts = [];
            if (linkedin) linkParts.push(`<a href="${linkedin}" target="_blank" style="color: #4f46e5;">LinkedIn</a>`);
            if (github) linkParts.push(`<a href="${github}" target="_blank" style="color: #4f46e5;">GitHub</a>`);
            if (leetcode) linkParts.push(`<a href="${leetcode}" target="_blank" style="color: #4f46e5;">LeetCode</a>`);
            const line3 = linkParts.join(" • ");
            html += `<div style="text-align: center; margin-bottom: 1.5em;">
              <div style="font-size: 18pt; font-weight: bold; margin-bottom: 0.3em;">${name}</div>
              ${line2 ? `<div style="font-size: 10pt; margin-bottom: 0.2em;">${line2}</div>` : ""}
              ${line3 ? `<div style="font-size: 10pt;">${line3}</div>` : ""}
            </div>`;
            headerLines = [];
            isHeader = false;
          }
          continue;
        }

        // Section headings
        if (isSectionHeading) {
          html += `<div style="font-weight: bold; text-transform: uppercase; margin-top: 1.2em; margin-bottom: 0.4em; border-bottom: 1px solid #ccc; padding-bottom: 0.2em;">${line}</div>`;
          continue;
        }

        // Bullet points
        if (line.startsWith("•") || line.startsWith("-")) {
          const bulletText = line.replace(/^[•-]\s*/, "");
          html += `<div style="margin-left: 1.5em; margin-bottom: 0.3em;">• ${bulletText}</div>`;
          continue;
        }

        // Regular text
        if (line) {
          if (line.includes("|") && !line.startsWith("•") && !line.startsWith("-")) {
            html += `<div style="font-weight: 600; margin-top: 0.5em; margin-bottom: 0.3em;">${line}</div>`;
          } else {
            html += `<div style="margin-bottom: 0.3em;">${line}</div>`;
          }
        } else {
          html += `<br/>`;
        }
      }

      return html;
    };

    const win = window.open("", "_blank");
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Resume</title>
          <style>
            body {
              font-family: Georgia, 'Times New Roman', serif;
              padding: 40px;
              max-width: 800px;
              margin: auto;
              color: #111;
              font-size: 11pt;
              line-height: 1.5;
            }
          </style>
        </head>
        <body>${formatResumeForPDF(resume, form)}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            ATS Resume Generator
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Fill in your details for a clean, ATS-friendly resume.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Contact */}
          <section>
            <h2 className={sectionTitle}>Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelBase}>Name *</label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                  className={inputBase}
                />
              </div>
              <div>
                <label className={labelBase}>Phone</label>
                <input
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className={inputBase}
                />
              </div>
            </div>
            <div className="mt-4">
              <label className={labelBase}>Email *</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                required
                className={inputBase}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label className={labelBase}>LinkedIn</label>
                <input
                  type="url"
                  placeholder="linkedin.com/in/username"
                  value={form.linkedin}
                  onChange={(e) => updateField("linkedin", e.target.value)}
                  className={inputBase}
                />
              </div>
              <div>
                <label className={labelBase}>GitHub</label>
                <input
                  type="text"
                  placeholder="github.com/username"
                  value={form.github}
                  onChange={(e) => updateField("github", e.target.value)}
                  className={inputBase}
                />
              </div>
              <div>
                <label className={labelBase}>LeetCode</label>
                <input
                  type="text"
                  placeholder="leetcode.com/username"
                  value={form.leetcode}
                  onChange={(e) => updateField("leetcode", e.target.value)}
                  className={inputBase}
                />
              </div>
            </div>
          </section>

          {/* Education */}
          <section>
            <h2 className={sectionTitle}>Education</h2>
            <label className={labelBase}>Degree, institution, year</label>
            <textarea
              placeholder="e.g. B.S. Computer Science, University Name, 2024"
              value={form.education}
              onChange={(e) => updateField("education", e.target.value)}
              rows={3}
              className={`${inputBase} resize-none`}
            />
          </section>

          {/* Skills */}
          <section>
            <h2 className={sectionTitle}>Skills</h2>
            <label className={labelBase}>Comma-separated</label>
            <input
              type="text"
              placeholder="JavaScript, React, Python, SQL, ..."
              value={form.skills}
              onChange={(e) => updateField("skills", e.target.value)}
              className={inputBase}
            />
          </section>

          {/* Projects */}
          <section>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className={sectionTitle}>Projects</h2>
              <button
                type="button"
                onClick={addProject}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
              >
                + Add Project
              </button>
            </div>
            <div className="space-y-4">
              {form.projects.map((proj, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg border border-slate-200 bg-white space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-500">Project {i + 1}</span>
                    {form.projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProject(i)}
                        className="text-xs text-red-600 hover:text-red-700 font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 mb-0.5 block">Project Name</label>
                    <input
                      type="text"
                      placeholder="Project name"
                      value={proj.name}
                      onChange={(e) => updateProject(i, "name", e.target.value)}
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 mb-0.5 block">Tech Stack</label>
                    <input
                      type="text"
                      placeholder="e.g. React, Node.js"
                      value={proj.techStack}
                      onChange={(e) => updateProject(i, "techStack", e.target.value)}
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 mb-0.5 block">Description</label>
                    <textarea
                      placeholder="Brief description or bullet points"
                      value={proj.description}
                      onChange={(e) => updateProject(i, "description", e.target.value)}
                      rows={2}
                      className={`${inputBase} resize-none`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Certifications, Achievements, Extracurricular, Interests */}
          <section>
            <h2 className={sectionTitle}>Certifications &amp; More</h2>
            <div className="space-y-4">
              <div>
                <label className={labelBase}>Certifications</label>
                <textarea
                  placeholder="e.g. AWS Certified, Google Cloud"
                  value={form.certifications}
                  onChange={(e) => updateField("certifications", e.target.value)}
                  rows={2}
                  className={`${inputBase} resize-none`}
                />
              </div>
              <div>
                <label className={labelBase}>Achievements</label>
                <textarea
                  placeholder="Hackathons, awards, publications"
                  value={form.achievements}
                  onChange={(e) => updateField("achievements", e.target.value)}
                  rows={2}
                  className={`${inputBase} resize-none`}
                />
              </div>
              <div>
                <label className={labelBase}>Extracurricular Activities</label>
                <textarea
                  placeholder="Clubs, volunteer, leadership"
                  value={form.extracurricular}
                  onChange={(e) => updateField("extracurricular", e.target.value)}
                  rows={2}
                  className={`${inputBase} resize-none`}
                />
              </div>
              <div>
                <label className={labelBase}>Interests</label>
                <input
                  type="text"
                  placeholder="e.g. Open source, competitive programming"
                  value={form.interests}
                  onChange={(e) => updateField("interests", e.target.value)}
                  className={inputBase}
                />
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span
                    className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
                    aria-hidden
                  />
                  Generating…
                </>
              ) : (
                "Generate ATS Resume"
              )}
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm text-center"
          >
            {error}
          </div>
        )}

        {resume && (
          <div className="mt-12" ref={resumeRef}>
            <div className="flex flex-wrap gap-3 mb-6 print:hidden">
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {copied ? "Copied!" : "Copy to Clipboard"}
              </button>
              <button
                type="button"
                onClick={handlePrintPDF}
                className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Download as PDF
              </button>
            </div>

            <div className="bg-white text-slate-900 shadow-sm border border-slate-200 rounded-lg overflow-hidden max-w-[210mm] mx-auto">
              <div className="p-8 sm:p-10 font-serif text-sm leading-relaxed">
                {(() => {
                  const lines = resume.split("\n");
                  const elements = [];
                  let isHeader = true;
                  let headerLines = [];

                  for (let i = 0; i < lines.length; i++) {
                    const line = lines[i];
                    const trimmed = line.trim();
                    const nextLine = i < lines.length - 1 ? lines[i + 1]?.trim() : "";

                    // Detect section headings (UPPERCASE + underline dashes)
                    const isSectionHeading =
                      trimmed.length > 0 &&
                      trimmed.length < 50 &&
                      trimmed === trimmed.toUpperCase() &&
                      !trimmed.includes("•") &&
                      nextLine.match(/^-+$/);

                    // Detect underline dashes (skip these)
                    if (trimmed.match(/^-+$/) && i > 0) {
                      continue;
                    }

                    // Header section (first 3 lines, centered) — render with clickable links from form
                    if (isHeader && trimmed && !isSectionHeading) {
                      headerLines.push(trimmed);
                      if (headerLines.length === 3 || (i < lines.length - 1 && lines[i + 1]?.trim().match(/^-+$/))) {
                        const name = headerLines[0] || form.name;
                        const hasPhone = !!form.phone?.trim();
                        const hasEmail = !!form.email?.trim();
                        const hasLinkedIn = !!form.linkedin?.trim();
                        const hasGitHub = !!form.github?.trim();
                        const hasLeetCode = !!form.leetcode?.trim();
                        elements.push(
                          <div key={`header-${i}`} className="text-center mb-6">
                            <div className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
                              {name}
                            </div>
                            {(hasPhone || hasEmail) && (
                              <div className="text-sm text-slate-600 mb-0.5">
                                {hasPhone && (
                                  <a href={`tel:${form.phone.trim()}`} className="text-slate-700 hover:text-indigo-600 hover:underline focus:outline-none focus:underline">
                                    {form.phone.trim()}
                                  </a>
                                )}
                                {hasPhone && hasEmail && <span className="mx-1.5 text-slate-500">•</span>}
                                {hasEmail && (
                                  <a href={`mailto:${form.email.trim()}`} className="text-slate-700 hover:text-indigo-600 hover:underline focus:outline-none focus:underline">
                                    {form.email.trim()}
                                  </a>
                                )}
                              </div>
                            )}
                            {(hasLinkedIn || hasGitHub || hasLeetCode) && (
                              <div className="text-sm text-slate-600 flex flex-wrap items-center justify-center gap-x-1">
                                {hasLinkedIn && (
                                  <a href={ensureUrl(form.linkedin)} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 hover:underline focus:outline-none focus:underline">
                                    LinkedIn
                                  </a>
                                )}
                                {hasLinkedIn && (hasGitHub || hasLeetCode) && <span className="text-slate-500">•</span>}
                                {hasGitHub && (
                                  <a href={ensureUrl(form.github)} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 hover:underline focus:outline-none focus:underline">
                                    GitHub
                                  </a>
                                )}
                                {hasGitHub && hasLeetCode && <span className="text-slate-500">•</span>}
                                {hasLeetCode && (
                                  <a href={ensureUrl(form.leetcode)} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 hover:underline focus:outline-none focus:underline">
                                    LeetCode
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        );
                        headerLines = [];
                        isHeader = false;
                      }
                      continue;
                    }

                    // Section headings (UPPERCASE, bold, with spacing)
                    if (isSectionHeading) {
                      elements.push(
                        <div
                          key={`heading-${i}`}
                          className="font-bold uppercase tracking-wide text-slate-800 mt-6 first:mt-0 mb-2 pb-1 border-b border-slate-300"
                        >
                          {trimmed}
                        </div>
                      );
                      continue;
                    }

                    // Bullet points (• or -)
                    if (trimmed.startsWith("•") || trimmed.startsWith("-")) {
                      const bulletText = trimmed.replace(/^[•-]\s*/, "");
                      elements.push(
                        <div key={`bullet-${i}`} className="ml-4 mb-1 flex items-start">
                          <span className="mr-2 text-slate-600">•</span>
                          <span>{bulletText}</span>
                        </div>
                      );
                      continue;
                    }

                    // Regular text (skip empty lines unless needed for spacing)
                    if (trimmed) {
                      // Check if it's a project name with tech stack (contains "|")
                      if (trimmed.includes("|") && !trimmed.startsWith("•") && !trimmed.startsWith("-")) {
                        elements.push(
                          <div key={`project-${i}`} className="font-semibold text-slate-800 mb-1 mt-2">
                            {trimmed}
                          </div>
                        );
                      } else {
                        elements.push(
                          <p key={`text-${i}`} className="mb-1 text-slate-700">
                            {trimmed}
                          </p>
                        );
                      }
                    } else if (i > 0 && lines[i - 1]?.trim()) {
                      // Add spacing after non-empty lines
                      elements.push(<br key={`br-${i}`} />);
                    }
                  }

                  return elements;
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResumeGenerator;
