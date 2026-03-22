/**
 * API service - Axios setup for backend communication
 */

import axios from "axios";

// Backend URL — must match server PORT (default 5001 in server/.env)
const api = axios.create({
  baseURL: "http://localhost:5001",
  headers: {
    "Content-Type": "application/json",
  },
});

/** ATS Resume Generator - returns { success, data: { resume } } */
export async function generateATSResume(data) {
  try {
    const res = await api.post("/generate-resume", data);
    const out = res.data;
    if (out && !out.success && out.error) throw new Error(out.error);
    return out;
  } catch (error) {
    console.error("Resume API error:", error);
    if (error.response?.data?.error) throw new Error(error.response.data.error);
    if (error.request) throw new Error("No response from server");
    throw error;
  }
}

/** (Optional) Legacy Resume */
export async function generateResume(data) {
  try {
    const res = await api.post("/api/resume/generate", data);
    return res.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

/** Notes Generator - supports topic + PDF; returns { success, data: { notes } } */
export async function generateNotes(data) {
  try {
    const formData = new FormData();
    if (data.topic) formData.append("topic", data.topic);
    if (data.sourceText) formData.append("sourceText", data.sourceText);
    if (data.file) formData.append("file", data.file);

    const res = await api.post("/api/notes/generate", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const out = res.data;
    if (out && !out.success && out.error) throw new Error(out.error);
    return out;
  } catch (error) {
    console.error("Notes API error:", error);
    if (error.response?.data?.error) throw new Error(error.response.data.error);
    if (error.request) throw new Error("No response from server");
    throw error;
  }
}

/** Code Generator - POST /api/code/generate; returns { success, code } */
export async function generateCode(data) {
  try {
    const res = await api.post("/api/code/generate", data);
    const out = res.data;
    if (out && !out.success && out.error) throw new Error(out.error);
    return out;
  } catch (error) {
    console.error("Code API error:", error);
    if (error.response?.data?.error) throw new Error(error.response.data.error);
    if (error.request) throw new Error("No response from server");
    throw error;
  }
}