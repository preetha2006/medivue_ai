import { Shield, AlertTriangle, Activity, Heart, TrendingUp } from "lucide-react";

const riskColors = {
  low:      { primary: "#00d4aa", bg: "rgba(0,212,170,0.08)",  border: "rgba(0,212,170,0.2)",  label: "Low Risk",      icon: <Shield size={20} /> },
  moderate: { primary: "#ff9f43", bg: "rgba(255,159,67,0.08)", border: "rgba(255,159,67,0.2)", label: "Moderate Risk", icon: <AlertTriangle size={20} /> },
  high:     { primary: "#ff4757", bg: "rgba(255,71,87,0.1)",   border: "rgba(255,71,87,0.25)", label: "High Risk",     icon: <AlertTriangle size={20} /> },
};

export default function RiskSummary({ data }) {
  if (!data) return null;

  const {
    overallRisk = "low",
    totalMarkers = 0,
    abnormalCount = 0,
    normalCount = 0,
    criticalMarkers = [],
    healthScore = 85,
  } = data;

  const risk = riskColors[overallRisk.toLowerCase()] || riskColors.low;
  const scoreColor = healthScore >= 80 ? "#00d4aa" : healthScore >= 60 ? "#ff9f43" : "#ff4757";

  return (
    <div style={{
      background: `linear-gradient(135deg, ${risk.bg}, rgba(6,15,30,0.8))`,
      border: `1px solid ${risk.border}`,
      borderRadius: "16px",
      padding: "20px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
        {/* Risk Level */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "48px", height: "48px",
            background: risk.bg,
            border: `1px solid ${risk.border}`,
            borderRadius: "14px",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: risk.primary,
          }}>
            {risk.icon}
          </div>
          <div>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.5)", fontSize: "11px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase", fontFamily: "'Syne', sans-serif" }}>
              Overall Assessment
            </p>
            <p style={{ margin: 0, color: risk.primary, fontSize: "20px", fontWeight: "700", fontFamily: "'Syne', sans-serif" }}>
              {risk.label}
            </p>
          </div>
        </div>

        {/* Health Score */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "64px", height: "64px",
            borderRadius: "50%",
            background: `conic-gradient(${scoreColor} ${healthScore * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            position: "relative",
          }}>
            <div style={{
              width: "52px", height: "52px",
              borderRadius: "50%",
              background: "#060f1e",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ color: scoreColor, fontSize: "16px", fontWeight: "700", fontFamily: "'Syne', sans-serif" }}>
                {healthScore}
              </span>
            </div>
          </div>
          <p style={{ margin: "4px 0 0", color: "rgba(255,255,255,0.4)", fontSize: "10px", letterSpacing: "0.5px" }}>
            Health Score
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
        {[
          { label: "Total Markers", value: totalMarkers, icon: <Activity size={14} />, color: "rgba(255,255,255,0.6)" },
          { label: "Normal", value: normalCount, icon: <Heart size={14} />, color: "#00d4aa" },
          { label: "Abnormal", value: abnormalCount, icon: <AlertTriangle size={14} />, color: abnormalCount > 0 ? "#ff9f43" : "#00d4aa" },
        ].map((stat, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: "10px",
            padding: "12px",
            textAlign: "center",
          }}>
            <div style={{ color: stat.color, display: "flex", justifyContent: "center", marginBottom: "4px" }}>
              {stat.icon}
            </div>
            <p style={{ margin: 0, color: "#fff", fontSize: "20px", fontWeight: "700", fontFamily: "'Syne', sans-serif" }}>
              {stat.value}
            </p>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.35)", fontSize: "11px" }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Critical markers */}
      {criticalMarkers.length > 0 && (
        <div style={{
          marginTop: "14px",
          padding: "12px 14px",
          background: "rgba(255,71,87,0.08)",
          border: "1px solid rgba(255,71,87,0.2)",
          borderRadius: "10px",
        }}>
          <p style={{ margin: "0 0 6px", color: "#ff4757", fontSize: "12px", fontWeight: "600" }}>
            🚨 Requires Attention
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {criticalMarkers.map((m, i) => (
              <span key={i} style={{
                background: "rgba(255,71,87,0.1)",
                border: "1px solid rgba(255,71,87,0.25)",
                borderRadius: "6px",
                padding: "2px 10px",
                fontSize: "12px",
                color: "#ff6b7a",
              }}>
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}