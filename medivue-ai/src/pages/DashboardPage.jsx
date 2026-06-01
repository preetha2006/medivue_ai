import { useState } from "react";
import ReportUploader from "../components/upload/ReportUploader";
import UploadProgress from "../components/upload/UploadProgress";
import BiomarkerTable from "../components/analysis/BiomarkerTable";
import AIExplanation from "../components/analysis/AIExplanation";
import RiskSummary from "../components/analysis/RiskSummary";
import EducationCard from "../components/analysis/EducationCard";
import InlineChat from "../components/analysis/InlineChat";
import SecureBadge from "../components/common/SecureBadge";
import { useGeminiAnalysis } from "../hooks/useGeminiAnalysis";
import { analyzeReportText } from "../services/geminiService";
import { extractReportText } from "../services/ocrService";
import { Brain, RefreshCw, Globe } from "lucide-react";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY || localStorage.getItem("groq_api_key") || "";

export default function DashboardPage() {
  const [file, setFile]               = useState(null);
  const [base64, setBase64]           = useState(null);
  const [reportText, setReportText]   = useState("");
  const [inputMode, setInputMode]     = useState("file");
  const [lang, setLang]               = useState("en");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrRunning, setOcrRunning]   = useState(false);
  const [textResult, setTextResult]   = useState(null);
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError]     = useState(null);
  const { analyze, result, isAnalyzing, error, reset } = useGeminiAnalysis();

  const handleFileSelect = async (f, b64) => {
    setFile(f); setBase64(b64); reset(); setTextResult(null);
    // Auto-run OCR on file select
    setOcrRunning(true); setOcrProgress(0);
    try {
      const text = await extractReportText(f, setOcrProgress);
      if (text && text.length > 30) setReportText(text);
    } catch { /* silent fail */ }
    finally { setOcrRunning(false); }
  };

  const handleAnalyze = async () => {
    if (inputMode === "text" && reportText.trim()) {
      setTextLoading(true); setTextError(null); setTextResult(null);
      try {
        const res = await analyzeReportText(reportText, API_KEY);
        const ctx = (res.biomarkers || []).slice(0,12).map(b => `${b.name}: ${b.value} ${b.unit} (${b.status})`).join(", ");
        localStorage.setItem("last_report_context", ctx);
        setTextResult(res);
      } catch (e) { setTextError(e.message); }
      finally { setTextLoading(false); }
    } else if (base64) {
      await analyze(base64, file?.type, API_KEY, reportText);
    }
  };

  const finalResult  = textResult || result;
  const finalLoading = textLoading || isAnalyzing || ocrRunning;
  const finalError   = textError   || error;

  // Build report context string for chat
  const reportContext = finalResult
    ? (finalResult.biomarkers || []).slice(0,15).map(b => `${b.name}: ${b.value} ${b.unit} (${b.status})`).join(", ")
    : localStorage.getItem("last_report_context") || "";

  const handleReset = () => {
    reset(); setFile(null); setBase64(null);
    setReportText(""); setTextResult(null); setTextError(null); setOcrProgress(0);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#060f1e", padding: "32px 24px", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ color: "#fff", fontSize: "28px", fontWeight: "700", fontFamily: "'Syne', sans-serif", margin: "0 0 6px" }}>
              Analyze Report
            </h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px", margin: 0 }}>
              Upload or paste your medical report for instant AI insights
            </p>
          </div>
          {/* Language toggle */}
          <button
            onClick={() => setLang(l => l === "en" ? "ta" : "en")}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "10px", padding: "8px 14px", color: "#fff",
              fontSize: "13px", cursor: "pointer",
            }}
          >
            <Globe size={14} /> {lang === "en" ? "🇬🇧 English" : "🇮🇳 தமிழ்"}
          </button>
        </div>

        {/* Security badge */}
        <div style={{ marginBottom: "20px" }}><SecureBadge /></div>

        {/* Mode Toggle */}
        <div style={{
          display: "flex", gap: "8px", marginBottom: "20px",
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "12px", padding: "4px", width: "fit-content",
        }}>
          {[{ id: "file", label: "Upload File", icon: "📄" }, { id: "text", label: "Paste Values", icon: "✏️" }].map(m => (
            <button key={m.id} onClick={() => setInputMode(m.id)} style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "8px 16px", borderRadius: "8px", border: "none",
              background: inputMode === m.id ? "rgba(0,212,170,0.15)" : "transparent",
              color: inputMode === m.id ? "#00d4aa" : "rgba(255,255,255,0.45)",
              fontSize: "13px", fontWeight: inputMode === m.id ? "600" : "400",
              cursor: "pointer",
            }}>{m.icon} {m.label}</button>
          ))}
        </div>

        {/* Upload */}
        {inputMode === "file" && !finalResult && (
          <div style={{ marginBottom: "20px" }}>
            <ReportUploader onFileSelect={handleFileSelect} isAnalyzing={finalLoading} />
            {/* OCR progress */}
            {ocrRunning && (
              <div style={{ marginTop: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>🔍 Extracting text from report...</span>
                  <span style={{ color: "#00d4aa", fontSize: "12px" }}>{ocrProgress}%</span>
                </div>
                <div style={{ height: "3px", background: "rgba(255,255,255,0.08)", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${ocrProgress}%`, background: "linear-gradient(90deg, #00d4aa, #0077ff)", borderRadius: "3px", transition: "width 0.3s" }} />
                </div>
              </div>
            )}
            {/* Show extracted text preview */}
            {reportText && !ocrRunning && (
              <div style={{ marginTop: "12px", background: "rgba(0,212,170,0.05)", border: "1px solid rgba(0,212,170,0.15)", borderRadius: "10px", padding: "10px 14px" }}>
                <p style={{ color: "#00d4aa", fontSize: "11px", fontWeight: "600", margin: "0 0 4px" }}>✅ Text extracted from report ({reportText.length} characters)</p>
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "11px", margin: 0, fontFamily: "monospace" }}>
                  {reportText.slice(0, 120)}...
                </p>
              </div>
            )}
          </div>
        )}

        {/* Text paste */}
        {inputMode === "text" && !finalResult && (
          <div style={{ marginBottom: "20px" }}>
            <textarea
              value={reportText}
              onChange={e => setReportText(e.target.value)}
              placeholder={"Paste your report values here:\n\nHemoglobin: 9.2 g/dL (Normal: 13.5-17.5)\nWBC: 11500 /µL (Normal: 4000-11000)\nBlood Glucose: 95 mg/dL (Normal: 70-100)\nCholesterol: 210 mg/dL (Normal: <200)"}
              rows={9}
              style={{
                width: "100%", background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)", borderRadius: "14px",
                padding: "16px", color: "#fff", fontSize: "13px",
                lineHeight: "1.7", resize: "vertical", outline: "none",
                boxSizing: "border-box", fontFamily: "monospace",
              }}
            />
          </div>
        )}

        {/* Loading */}
        {finalLoading && !ocrRunning && <div style={{ marginBottom: "20px" }}><UploadProgress isVisible={finalLoading} /></div>}

        {/* Error */}
        {finalError && (
          <div style={{ background: "rgba(255,71,87,0.08)", border: "1px solid rgba(255,71,87,0.2)", borderRadius: "12px", padding: "14px 16px", marginBottom: "20px", color: "#ff6b7a", fontSize: "13px" }}>
            ⚠️ {finalError}
          </div>
        )}

        {/* Analyze Button */}
        {(file || reportText.trim()) && !finalLoading && !finalResult && (
          <button onClick={handleAnalyze} style={{
            display: "flex", alignItems: "center", gap: "8px",
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            border: "none", borderRadius: "12px", padding: "14px 28px",
            color: "#fff", fontSize: "15px", fontWeight: "600",
            cursor: "pointer", fontFamily: "'Syne', sans-serif",
            boxShadow: "0 8px 24px rgba(0,212,170,0.2)", marginBottom: "24px",
          }}>
            <Brain size={18} /> {lang === "ta" ? "AI பகுப்பாய்வு செய்" : "Analyze with AI"}
          </button>
        )}

        {/* ── RESULTS ── */}
        {finalResult && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Results header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ color: "#fff", fontSize: "18px", fontWeight: "600", fontFamily: "'Syne', sans-serif", margin: 0 }}>
                {lang === "ta" ? "பகுப்பாய்வு முடிவுகள்" : "Analysis Results"}
              </h2>
              <button onClick={handleReset} style={{
                display: "flex", alignItems: "center", gap: "6px",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px", padding: "8px 14px",
                color: "rgba(255,255,255,0.5)", fontSize: "13px", cursor: "pointer",
              }}>
                <RefreshCw size={13} /> {lang === "ta" ? "புதிய அறிக்கை" : "New Report"}
              </button>
            </div>

            {/* Patient info badge */}
            {finalResult.patientInfo?.name && (
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "10px 16px", display: "flex", gap: "20px", flexWrap: "wrap" }}>
                {finalResult.patientInfo.name && <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>👤 {finalResult.patientInfo.name}</span>}
                {finalResult.patientInfo.age  && <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>🎂 Age: {finalResult.patientInfo.age}</span>}
                {finalResult.patientInfo.date && <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>📅 {finalResult.patientInfo.date}</span>}
                {finalResult.patientInfo.reportType && <span style={{ color: "#00d4aa", fontSize: "12px" }}>🧪 {finalResult.patientInfo.reportType}</span>}
              </div>
            )}

            <RiskSummary    data={finalResult.riskSummary} />
            <AIExplanation  explanation={finalResult.explanation} />
            <BiomarkerTable biomarkers={finalResult.biomarkers} />

            {/* Educational content */}
            <EducationCard
              biomarkers={finalResult.biomarkers || []}
              conditions={finalResult.conditions  || []}
            />

            {/* ── Inline Chat for this report ── */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "11px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  Chat with AI about this report
                </span>
                <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
              </div>
              <InlineChat reportContext={reportContext} lang={lang} />
            </div>

          </div>
        )}
      </div>
    </div>
  );
}