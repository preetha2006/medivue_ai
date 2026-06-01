import { useState, useCallback } from "react";
import { analyzeReport, analyzeReportText } from "../services/geminiService";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY || localStorage.getItem("groq_api_key") || "";

export function useGeminiAnalysis() {
  const [result, setResult]           = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError]             = useState(null);

  const analyze = useCallback(async (base64Data, mimeType, passedKey, ocrText = "") => {
    const key = passedKey || API_KEY;
    setIsAnalyzing(true); setError(null); setResult(null);
    try {
      // If OCR text available — use text analysis (more accurate)
      const parsed = ocrText?.length > 30
        ? await analyzeReportText(ocrText, key)
        : await analyzeReport(base64Data, mimeType, key, "");

      const ctx = (parsed.biomarkers || []).slice(0,12)
        .map(b => `${b.name}: ${b.value} ${b.unit} (${b.status})`).join(", ");
      localStorage.setItem("last_report_context", ctx);
      setResult(parsed);
      return parsed;
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null); setError(null); setIsAnalyzing(false);
  }, []);

  return { analyze, result, isAnalyzing, error, reset };
}