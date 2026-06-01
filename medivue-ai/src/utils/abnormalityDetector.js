import { getRange } from "./referenceRanges";

// ─── Status Detection ────────────────────────────────────────────────────────

/**
 * Determines the status of a biomarker value against its reference range.
 * Returns: "normal" | "low" | "high" | "critical"
 *
 * @param {string} markerName - Name of the biomarker (e.g. "Hemoglobin")
 * @param {string|number} value - The measured value
 * @param {string} gender - "male" | "female" | "both"
 */
export function detectStatus(markerName, value, gender = "both") {
  const numValue = parseFloat(value);
  if (isNaN(numValue)) return "normal";

  const range = getRange(markerName, gender);
  if (!range) return "normal"; // Unknown marker — trust AI's judgment

  const { min, max } = range;
  const spread = max - min || 1;

  // Critical: extremely far from range (>40% below min or >50% above max)
  if (numValue < min * 0.60) return "critical";
  if (numValue > max * 1.50) return "critical";

  // Abnormal: outside reference range
  if (numValue < min) {
    const deviation = (min - numValue) / spread;
    return deviation > 0.4 ? "critical" : "low";
  }
  if (numValue > max) {
    const deviation = (numValue - max) / spread;
    return deviation > 0.5 ? "critical" : "high";
  }

  return "normal";
}

/**
 * Returns a human-readable label for a status.
 */
export function getStatusLabel(status, lang = "en") {
  const labels = {
    en: { normal: "Normal", high: "High", low: "Low", critical: "Critical" },
    ta: { normal: "சாதாரண", high: "அதிகம்", low: "குறைவு", critical: "அவசரநிலை" },
  };
  return labels[lang]?.[status] || labels.en[status] || "Unknown";
}

/**
 * Returns color config for a given status.
 */
export function getStatusColor(status) {
  const colors = {
    normal:   { text: "#00d4aa", bg: "rgba(0,212,170,0.10)",  border: "rgba(0,212,170,0.25)",  dot: "#00d4aa" },
    high:     { text: "#ff9f43", bg: "rgba(255,159,67,0.10)", border: "rgba(255,159,67,0.25)", dot: "#ff9f43" },
    low:      { text: "#ff6b6b", bg: "rgba(255,107,107,0.10)",border: "rgba(255,107,107,0.25)",dot: "#ff6b6b" },
    critical: { text: "#ff4757", bg: "rgba(255,71,87,0.15)",  border: "rgba(255,71,87,0.35)",  dot: "#ff4757" },
  };
  return colors[status] || colors.normal;
}

// ─── Health Score ────────────────────────────────────────────────────────────

/**
 * Calculates an overall health score (0-100) based on biomarker statuses.
 * 100 = all normal, lower = more abnormal values.
 */
export function calculateHealthScore(biomarkers) {
  if (!biomarkers || biomarkers.length === 0) return 85;

  const penalties = { normal: 0, low: 8, high: 8, critical: 22 };
  const totalPenalty = biomarkers.reduce((sum, b) => {
    return sum + (penalties[b.status?.toLowerCase()] ?? 0);
  }, 0);

  // Cap penalty so score doesn't go below 0
  const maxPenalty = biomarkers.length * 22;
  const normalizedPenalty = Math.min(totalPenalty, maxPenalty * 0.9);
  return Math.max(0, Math.round(100 - normalizedPenalty));
}

// ─── Risk Assessment ─────────────────────────────────────────────────────────

/**
 * Returns overall risk level: "low" | "moderate" | "high"
 */
export function getOverallRisk(biomarkers) {
  if (!biomarkers?.length) return "low";

  const criticalCount = biomarkers.filter(b => b.status?.toLowerCase() === "critical").length;
  const abnormalCount = biomarkers.filter(b => b.status?.toLowerCase() !== "normal").length;

  if (criticalCount >= 1 || abnormalCount >= 5) return "high";
  if (abnormalCount >= 2)                       return "moderate";
  return "low";
}

/**
 * Returns list of biomarker names that are in "critical" status.
 */
export function getCriticalMarkers(biomarkers) {
  return (biomarkers || [])
    .filter(b => b.status?.toLowerCase() === "critical")
    .map(b => b.name);
}

/**
 * Returns list of biomarker names that are abnormal (low, high, or critical).
 */
export function getAbnormalMarkers(biomarkers) {
  return (biomarkers || [])
    .filter(b => b.status?.toLowerCase() !== "normal")
    .map(b => b.name);
}

// ─── Trend Analysis ──────────────────────────────────────────────────────────

/**
 * Compares two numeric values and returns a trend direction.
 * Returns: "improving" | "worsening" | "stable"
 *
 * @param {number} oldVal - Earlier value
 * @param {number} newVal - More recent value
 * @param {string} markerName - Used to determine direction (higher = better or worse)
 */
export function getTrendDirection(oldVal, newVal, markerName = "") {
  const change = Math.abs(newVal - oldVal);
  const percentChange = change / (Math.abs(oldVal) || 1);

  // Less than 5% change = stable
  if (percentChange < 0.05) return "stable";

  const range = getRange(markerName);
  if (!range) return newVal > oldVal ? "stable" : "stable";

  const { min, max } = range;
  const midpoint = (min + max) / 2;

  // Moving closer to midpoint = improving
  const oldDistance = Math.abs(oldVal - midpoint);
  const newDistance = Math.abs(newVal - midpoint);

  return newDistance < oldDistance ? "improving" : "worsening";
}

/**
 * Summarizes trend directions across multiple reports for a single marker.
 * Returns: "improving" | "worsening" | "stable"
 */
export function getMarkerTrend(values) {
  if (!values || values.length < 2) return "stable";
  const first = parseFloat(values[0]);
  const last  = parseFloat(values[values.length - 1]);
  const change = Math.abs(last - first) / (Math.abs(first) || 1);
  if (change < 0.05) return "stable";
  // Simplified: lower value moving toward center = improving (works for most markers)
  return change > 0 ? "improving" : "worsening";
}