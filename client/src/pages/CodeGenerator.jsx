import { useState } from "react";
import { generateCode } from "../services/api";

const inputBase =
  "w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow";

function CodeGenerator() {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("Python");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Please describe the problem or code you want to generate.");
      return;
    }
    setLoading(true);
    setError("");
    setCode("");
    setCopied(false);
    try {
      const data = await generateCode({
        prompt: prompt.trim(),
        language,
      });
      if (!data?.code) {
        throw new Error("No code generated");
      }
      setCode(data.code);
    } catch (err) {
      setError(err.message || "Failed to generate code");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Copy failed");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Code Generator</h1>

      <form onSubmit={handleSubmit} className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Describe what you want to generate
          </label>
          <textarea
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              setError("");
            }}
            rows={4}
            className={`${inputBase} resize-none`}
            placeholder={`e.g. "binary search in C++", "simple login form in React", "stack implementation in Java"`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className={inputBase}
          >
            <option value="Python">Python</option>
            <option value="C++">C++</option>
            <option value="JavaScript">JavaScript</option>
            <option value="Java">Java</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span
                className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
                aria-hidden
              />
              Generating code...
            </>
          ) : (
            "Generate Code"
          )}
        </button>
      </form>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      {code && (
        <div className="mt-8">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Generated Code
            </h2>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded border border-slate-300 text-sm text-slate-700 bg-white hover:bg-slate-50"
            >
              {copied ? "Copied!" : "Copy Code"}
            </button>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
            <pre className="whitespace-pre-wrap text-xs sm:text-sm text-slate-100 font-mono p-4">
              {code}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default CodeGenerator;

