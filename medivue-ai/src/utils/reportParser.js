import {
  detectStatus,
  calculateHealthScore,
  getOverallRisk,
  getCriticalMarkers,
  getAbnormalMarkers,
} from "./abnormalityDetector";

// ─── Main Parser ─────────────────────────────────────────────────────────────

/**
 * Parses and normalizes the raw response from Gemini API into a
 * clean, consistent structure for the UI.
 *
 * @param {string|object} raw - Raw Gemini response text or already-parsed object
 * @returns {object} Normalized report result
 */
export function parseGeminiResponse(raw) {
  // If already an object (Gemini returned structured data), normalize directly
  if (typeof raw === "object" && raw !== null) {
    return normalizeResult(raw);
  }

  // Try to extract JSON from text response
  const data = extractJSON(raw);
  if (!data) return buildFallback(raw);

  return normalizeResult(data);
}

// ─── JSON Extraction ─────────────────────────────────────────────────────────

/**
 * Attempts to extract a JSON object from a raw string.
 * Handles markdown code blocks, raw JSON, partial JSON.
 */
export function extractJSON(text) {
  if (!text) return null;

  // 1. Try markdown code block: ```json ... ```
  const mdMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
  if (mdMatch) {
    try { return JSON.parse(mdMatch[1].trim()); } catch (_) {}
  }

  // 2. Try raw JSON object: { ... }
  const objMatch = text.match(/(\{[\s\S]*\})/);
  if (objMatch) {
    try { return JSON.parse(objMatch[1]); } catch (_) {}
  }

  // 3. Try the whole string
  try { return JSON.parse(text.trim()); } catch (_) {}

  return null;
}

// ─── Normalizer ──────────────────────────────────────────────────────────────

/**
 * Takes a parsed JSON object from Gemini and normalizes it into a
 * consistent shape with validated/enriched values.
 */
function normalizeResult(data) {
  // ── Biomarkers ──
  const biomarkers = normalizeBiomarkers(data.biomarkers || []);

  // ── Explanation ──
  const explanation = normalizeExplanation(data.explanation, biomarkers);

  // ── Risk Summary ──
  const riskSummary = normalizeRiskSummary(data.riskSummary, biomarkers);

  // ── Patient Info ──
  const patientInfo = data.patientInfo || {};

  // Save context for voice Q&A page
  try {
    const ctx = biomarkers.slice(0, 12).map(b => `${b.name}: ${b.value} ${b.unit} (${b.status})`).join(", ");
    localStorage.setItem("last_report_context", ctx);
  } catch (_) {}

  return { biomarkers, explanation, riskSummary, patientInfo };
}

// ─── Biomarker Normalization ─────────────────────────────────────────────────

function normalizeBiomarkers(raw) {
  if (!Array.isArray(raw)) return [];

  return raw.map(b => {
    const status = normalizeStatus(b.status) || detectStatus(b.name, b.value);
    return {
      name:           b.name           || "Unknown",
      value:          String(b.value   ?? "—"),
      unit:           b.unit           || "",
      referenceRange: b.referenceRange || b.reference_range || "—",
      status,
      explanation:    b.explanation    || b.description || generateDefaultExplanation(b.name, status),
    };
  });
}

function normalizeStatus(raw) {
  const s = raw?.toLowerCase?.()?.trim();
  if (["normal", "high", "low", "critical"].includes(s)) return s;
  if (s === "abnormal" || s === "elevated") return "high";
  if (s === "decreased" || s === "deficient") return "low";
  if (s === "danger" || s === "emergency") return "critical";
  return null;
}

function generateDefaultExplanation(name, status) {
  if (status === "normal") return `Your ${name} level is within the healthy reference range.`;
  if (status === "high")   return `Your ${name} is above the normal range. Please discuss this with your doctor.`;
  if (status === "low")    return `Your ${name} is below the normal range. Please discuss this with your doctor.`;
  if (status === "critical") return `Your ${name} is at a critical level. Please seek medical attention promptly.`;
  return `Your ${name} has been measured and recorded.`;
}

// ─── Explanation Normalization ───────────────────────────────────────────────

function normalizeExplanation(raw, biomarkers) {
  const abnormal  = getAbnormalMarkers(biomarkers);
  const riskLevel = getOverallRisk(biomarkers);

  return {
    summary:         raw?.summary         || buildAutoSummary(biomarkers, riskLevel),
    findings:        Array.isArray(raw?.findings)         ? raw.findings         : [],
    recommendations: Array.isArray(raw?.recommendations)  ? raw.recommendations  : buildDefaultRecs(riskLevel),
    riskLevel:       raw?.riskLevel        || riskLevel,
    urgency:         raw?.urgency          || "routine",
    urgencyNote:     raw?.urgencyNote      || "",
  };
}

function buildAutoSummary(biomarkers, riskLevel) {
  const total    = biomarkers.length;
  const abnormal = biomarkers.filter(b => b.status !== "normal").length;
  if (total === 0) return "Report analyzed. No biomarker data could be extracted — please try a clearer image.";
  if (abnormal === 0) return `All ${total} biomarkers are within normal range. Your results look healthy overall.`;
  return `Out of ${total} biomarkers analyzed, ${abnormal} value${abnormal > 1 ? "s are" : " is"} outside the normal range. Please review the highlighted markers and consult your doctor.`;
}

function buildDefaultRecs(riskLevel) {
  const base = ["Stay hydrated and maintain a balanced diet.", "Get adequate sleep — 7-8 hours per night."];
  if (riskLevel === "moderate") return [...base, "Schedule a follow-up with your doctor within 2 weeks."];
  if (riskLevel === "high")     return [...base, "Please consult your doctor as soon as possible for these results."];
  return [...base, "Keep up your healthy habits and schedule routine checkups."];
}

// ─── Risk Summary Normalization ──────────────────────────────────────────────

function normalizeRiskSummary(raw, biomarkers) {
  const overallRisk    = raw?.overallRisk    || getOverallRisk(biomarkers);
  const criticalMarkers = raw?.criticalMarkers || getCriticalMarkers(biomarkers);
  const abnormalCount   = biomarkers.filter(b => b.status !== "normal").length;
  const normalCount     = biomarkers.length - abnormalCount;

  return {
    overallRisk,
    totalMarkers:    biomarkers.length,
    abnormalCount,
    normalCount,
    criticalMarkers,
    healthScore:     raw?.healthScore ?? calculateHealthScore(biomarkers),
  };
}

// ─── Fallback ────────────────────────────────────────────────────────────────

/**
 * Builds a fallback result when parsing fails completely.
 */
export function buildFallback(rawText) {
  return {
    biomarkers: [],
    explanation: {
      summary:         rawText
        ? "The report was processed but could not be fully parsed. Please try with a clearer image."
        : "No data could be extracted from this report.",
      findings:        [],
      recommendations: ["Ensure the report image is clear, well-lit, and not blurry.", "Try uploading a digital PDF instead of a photo."],
      riskLevel:       "low",
      urgency:         "routine",
      urgencyNote:     "",
    },
    riskSummary: {
      overallRisk:      "low",
      totalMarkers:     0,
      abnormalCount:    0,
      normalCount:      0,
      criticalMarkers:  [],
      healthScore:      75,
    },
    patientInfo: {},
  };
}