import { useState } from "react";
import TrendChart from "../components/trends/TrendChart";
import ReportHistory from "../components/trends/ReportHistory";
import TrendInsight from "../components/trends/TrendInsight";
import ReportUploader from "../components/upload/ReportUploader";
import { useGeminiAnalysis } from "../hooks/useGeminiAnalysis";
import { useReportHistory } from "../hooks/useReportHistory";
import { TrendingUp, Plus, X } from "lucide-react";

export default function TrendsPage() {
  const { reports, addReport, deleteReport } = useReportHistory();
  const { analyze, isAnalyzing } = useGeminiAnalysis();
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadBase64, setUploadBase64] = useState(null);
  const apiKey = import.meta.env.VITE_GROQ_API_KEY || localStorage.getItem("groq_api_key") || "";

  const handleAdd = async () => {
    if (!uploadBase64 || !apiKey) return;
    const result = await analyze(uploadBase64, uploadFile?.type, apiKey);
    if (result) {
      addReport({
        id: Date.now().toString(),
        name: uploadFile?.name || "Report",
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        biomarkers: result.biomarkers,
        abnormalCount: result.biomarkers?.filter(b => b.status?.toLowerCase() !== "normal").length || 0,
      });
    }
    setShowUpload(false);
    setUploadFile(null);
    setUploadBase64(null);
  };

  // Build chart data from reports
  const allMarkers = [...new Set(reports.flatMap(r => (r.biomarkers || []).map(b => b.name)))];
  const chartData = reports.map(r => {
    const point = { date: r.date };
    (r.biomarkers || []).forEach(b => { point[b.name] = parseFloat(b.value) || 0; });
    return point;
  });

  const trendInsight = reports.length >= 2 ? {
    summary: "Based on your uploaded reports, here is a trend overview of your key health markers.",
    improving: allMarkers.slice(0, 2),
    worsening: [],
    stable: allMarkers.slice(2, 4),
  } : null;

  return (
    <div style={{
      minHeight: "100vh", background: "#060f1e",
      padding: "32px 24px", fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px", flexWrap: "wrap", gap: "14px" }}>
          <div>
            <h1 style={{ color: "#fff", fontSize: "28px", fontWeight: "700", fontFamily: "'Syne', sans-serif", margin: "0 0 6px" }}>
              Health Trends
            </h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px", margin: 0 }}>
              Track how your biomarkers change across multiple reports
            </p>
          </div>
          <button
            onClick={() => setShowUpload(!showUpload)}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: showUpload ? "rgba(255,71,87,0.1)" : "linear-gradient(135deg, #00d4aa, #0077ff)",
              border: showUpload ? "1px solid rgba(255,71,87,0.3)" : "none",
              borderRadius: "10px", padding: "10px 18px",
              color: "#fff", fontSize: "13px", fontWeight: "600",
              cursor: "pointer", fontFamily: "'Syne', sans-serif",
            }}
          >
            {showUpload ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add Report</>}
          </button>
        </div>

        {/* Upload panel */}
        {showUpload && (
          <div style={{
            background: "rgba(0,212,170,0.05)",
            border: "1px solid rgba(0,212,170,0.15)",
            borderRadius: "16px", padding: "20px", marginBottom: "24px",
          }}>
            <ReportUploader
              onFileSelect={(f, b64) => { setUploadFile(f); setUploadBase64(b64); }}
              isAnalyzing={isAnalyzing}
            />
            {uploadFile && (
              <button
                onClick={handleAdd}
                disabled={isAnalyzing || !apiKey}
                style={{
                  marginTop: "14px",
                  display: "flex", alignItems: "center", gap: "8px",
                  background: "linear-gradient(135deg, #00d4aa, #0077ff)",
                  border: "none", borderRadius: "10px",
                  padding: "12px 22px", color: "#fff",
                  fontSize: "14px", fontWeight: "600",
                  cursor: isAnalyzing ? "wait" : "pointer",
                  fontFamily: "'Syne', sans-serif",
                  opacity: isAnalyzing ? 0.7 : 1,
                }}
              >
                <TrendingUp size={15} />
                {isAnalyzing ? "Analyzing..." : "Analyze & Add to Trends"}
              </button>
            )}
            {!apiKey && (
              <p style={{ color: "#ff9f43", fontSize: "12px", marginTop: "10px" }}>
                ⚠️ Please add VITE_GROQ_API_KEY to your .env file.
              </p>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "20px" }} className="trends-grid">
          {/* Chart area */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {reports.length >= 2 ? (
              <>
                {allMarkers.slice(0, 6).map((marker, i) => (
                  <TrendChart
                    key={marker}
                    data={chartData}
                    markers={[marker]}
                    title={marker}
                  />
                ))}
                {trendInsight && <TrendInsight insight={trendInsight} />}
              </>
            ) : (
              <div style={{
                padding: "60px 24px", textAlign: "center",
                background: "rgba(255,255,255,0.02)",
                border: "1px dashed rgba(255,255,255,0.08)",
                borderRadius: "16px",
              }}>
                <TrendingUp size={40} color="rgba(255,255,255,0.1)" style={{ marginBottom: "14px" }} />
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", margin: "0 0 6px" }}>
                  Upload at least 2 reports to see trends
                </p>
                <p style={{ color: "rgba(255,255,255,0.2)", fontSize: "12px", margin: 0 }}>
                  Click "Add Report" above to get started
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <h3 style={{
              color: "rgba(255,255,255,0.5)", fontSize: "11px",
              fontWeight: "700", letterSpacing: "1.5px",
              textTransform: "uppercase", margin: "0 0 12px",
              fontFamily: "'Syne', sans-serif",
            }}>
              Report History
            </h3>
            <ReportHistory
              reports={reports}
              onDelete={deleteReport}
            />
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .trends-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}