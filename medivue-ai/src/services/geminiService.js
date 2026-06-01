import { extractionPrompt } from "../prompts/extractionPrompt";
import { tamilPrompt, englishPrompt } from "../prompts/tamilPrompt";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL   = "llama-3.3-70b-versatile";

// ── Get API key from env OR localStorage OR hardcoded fallback ──────────────
function getKey(passedKey) {
  return (
    passedKey ||
    localStorage.getItem("groq_api_key") ||
    import.meta.env.VITE_GROQ_API_KEY ||
    ""
  );
}

async function callGroq(apiKey, systemPrompt, userMessage) {
  const key = getKey(apiKey);
  if (!key) throw new Error("No API key found. Please add VITE_GROQ_API_KEY to your .env file.");

  const res = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${key}`,
    },
    body: JSON.stringify({
      model:       GROQ_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user",   content: userMessage  },
      ],
      temperature: 0.2,
      max_tokens:  4096,
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || "Groq API error");
  return data.choices?.[0]?.message?.content || "";
}

export async function analyzeReport(base64Data, mimeType, apiKey) {
  const userMessage = `
${extractionPrompt}

The user has uploaded a medical report. Analyze it and return a structured JSON response.
Return ONLY valid JSON, no extra text or markdown.
`;
  const raw = await callGroq(apiKey, "You are a medical AI. Return only valid JSON.", userMessage);
  return parseJSON(raw);
}

export async function analyzeReportText(reportText, apiKey) {
  const userMessage = `
${extractionPrompt}

Here is the medical report text to analyze:
${reportText}

Return ONLY valid JSON, no extra text or markdown.
`;
  const raw = await callGroq(apiKey, "You are a medical AI. Return only valid JSON.", userMessage);
  return parseJSON(raw);
}

export async function askQuestion(question, reportContext, language = "en", apiKey) {
  const systemPrompt = language === "ta" ? tamilPrompt : englishPrompt;
  const context      = reportContext ? `Report Context: ${reportContext}\n\n` : "";
  try {
    return await callGroq(apiKey, systemPrompt, `${context}Question: ${question}`);
  } catch (err) {
    return `Error: ${err.message}`;
  }
}

function parseJSON(raw) {
  try {
    const match = raw.match(/```json\n?([\s\S]*?)\n?```/) || raw.match(/(\{[\s\S]*\})/);
    return JSON.parse(match ? match[1] : raw);
  } catch {
    return parseFallback(raw);
  }
}

function parseFallback(raw) {
  return {
    biomarkers: [],
    explanation: {
      summary:         raw || "Could not parse report. Please try again.",
      findings:        [],
      recommendations: [],
      riskLevel:       "low",
    },
    riskSummary: {
      overallRisk:     "low",
      totalMarkers:    0,
      abnormalCount:   0,
      normalCount:     0,
      criticalMarkers: [],
      healthScore:     75,
    },
  };
}