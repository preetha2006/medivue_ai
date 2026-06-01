import { useState } from "react";
import { Brain, ChevronDown, ChevronUp, Sparkles, AlertTriangle, CheckCircle, Info } from "lucide-react";

export default function AIExplanation({ explanation, language = "en" }) {
  const [expanded, setExpanded] = useState(true);

  if (!explanation) return null;

  const { summary, findings, recommendations, riskLevel } = explanation;

  const riskConfig = {
    low:      { color: "#00d4aa", bg: "rgba(0,212,170,0.08)",  border: "rgba(0,212,170,0.2)",  icon: <CheckCircle size={16} />,    label: "Low Risk"      },
    moderate: { color: "#ff9f43", bg: "rgba(255,159,67,0.08)", border: "rgba(255,159,67,0.2)", icon: <AlertTriangle size={16} />,  label: "Moderate Risk" },
    high:     { color: "#ff4757", bg: "rgba(255,71,87,0.08)",  border: "rgba(255,71,87,0.2)",  icon: <AlertTriangle size={16} />,  label: "High Risk"     },
  };

  const risk = riskConfig[riskLevel?.toLowerCase()] || riskConfig.low;

  return (
    <div style={{
      background: "rgba(6,15,30,0.7)",
      border: "1px solid rgba(0,212,170,0.2)",
      borderRadius: "16px",
      overflow: "hidden",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 20px",
          cursor: "pointer",
          background: "rgba(0,212,170,0.04)",
          borderBottom: expanded ? "1px solid rgba(0,212,170,0.1)" : "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, rgba(0,212,170,0.2), rgba(0,119,255,0.2))",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Brain size={16} color="#00d4aa" />
          </div>
          <div>
            <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600", fontFamily: "'Syne', sans-serif" }}>
              AI Clinical Interpretation
            </p>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "11px" }}>
              {language === "ta" ? "தமிழில் விளக்கம்" : "Plain English explanation of your results"}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{
            display: "flex", alignItems: "center", gap: "5px",
            background: risk.bg, border: `1px solid ${risk.border}`,
            borderRadius: "20px", padding: "4px 10px",
            fontSize: "11px", fontWeight: "600", color: risk.color,
          }}>
            {risk.icon} {risk.label}
          </span>
          {expanded ? <ChevronUp size={16} color="rgba(255,255,255,0.4)" /> : <ChevronDown size={16} color="rgba(255,255,255,0.4)" />}
        </div>
      </div>

      {expanded && (
        <div style={{ padding: "20px" }}>
          {/* Summary */}
          {summary && (
            <div style={{
              background: "rgba(0,119,255,0.06)",
              border: "1px solid rgba(0,119,255,0.15)",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "16px",
            }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <Sparkles size={14} color="#0077ff" style={{ marginTop: "2px", flexShrink: 0 }} />
                <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "14px", lineHeight: "1.7", margin: 0 }}>
                  {summary}
                </p>
              </div>
            </div>
          )}

          {/* Findings */}
          {findings && findings.length > 0 && (
            <div style={{ marginBottom: "16px" }}>
              <h4 style={{
                color: "rgba(255,255,255,0.5)", fontSize: "11px",
                fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase",
                margin: "0 0 10px", fontFamily: "'Syne', sans-serif",
              }}>
                Key Findings
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {findings.map((finding, i) => (
                  <div key={i} style={{
                    display: "flex", gap: "10px", alignItems: "flex-start",
                    padding: "10px 14px",
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: "10px",
                  }}>
                    <Info size={13} color="rgba(0,212,170,0.7)" style={{ marginTop: "2px", flexShrink: 0 }} />
                    <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>
                      {finding}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {recommendations && recommendations.length > 0 && (
            <div>
              <h4 style={{
                color: "rgba(255,255,255,0.5)", fontSize: "11px",
                fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase",
                margin: "0 0 10px", fontFamily: "'Syne', sans-serif",
              }}>
                Recommendations
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {recommendations.map((rec, i) => (
                  <div key={i} style={{
                    display: "flex", gap: "10px", alignItems: "flex-start",
                    padding: "8px 12px",
                    background: "rgba(0,212,170,0.04)",
                    borderRadius: "8px",
                  }}>
                    <span style={{ color: "#00d4aa", fontSize: "13px", flexShrink: 0 }}>→</span>
                    <p style={{ color: "rgba(255,255,255,0.65)", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>
                      {rec}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div style={{
            marginTop: "16px",
            padding: "10px 14px",
            background: "rgba(255,255,255,0.03)",
            borderRadius: "8px",
            fontSize: "11px",
            color: "rgba(255,255,255,0.3)",
            lineHeight: "1.5",
          }}>
            ⚕️ This analysis is for educational purposes only. Please consult a qualified healthcare professional for medical advice.
          </div>
        </div>
      )}
    </div>
  );
}