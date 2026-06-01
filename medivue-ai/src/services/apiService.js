// ── All API calls go through here ────────────────────────────────────────────
const BASE = "http://localhost:8000";

// ── Analyze uploaded file ─────────────────────────────────────────────────
export async function analyzeFile(file, language = "en") {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE}/api/analyze?language=${language}`, {
    method: "POST", body: form,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Analysis failed");
  }
  return res.json();
}

// ── Analyze pasted text ───────────────────────────────────────────────────
export async function analyzeText(text, language = "en") {
  const res = await fetch(`${BASE}/api/analyze-text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Analysis failed");
  }
  return res.json();
}

// ── Chat about a specific report ──────────────────────────────────────────
export async function chatWithReport(reportId, message, language = "en") {
  const res = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reportId, message, language }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Chat failed");
  }
  return res.json();
}

// ── Get all reports ───────────────────────────────────────────────────────
export async function getReports() {
  const res = await fetch(`${BASE}/api/reports`);
  if (!res.ok) throw new Error("Failed to fetch reports");
  return res.json();
}

// ── Delete report ─────────────────────────────────────────────────────────
export async function deleteReport(reportId) {
  const res = await fetch(`${BASE}/api/reports/${reportId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete report");
  return res.json();
}

// ── Health check ──────────────────────────────────────────────────────────
export async function checkBackend() {
  try {
    const res = await fetch(`${BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}