import { useState } from "react";
import { Shield, X, ChevronDown, ChevronUp } from "lucide-react";

export default function Disclaimer({ variant = "banner", dismissible = true }) {
  const [visible, setVisible] = useState(true);
  const [expanded, setExpanded] = useState(false);

  if (!visible) return null;

  const fullText = `Medivue AI is designed for educational and informational purposes only. 
It does not replace professional medical diagnosis, treatment, or consultation. 
The AI analysis provided is based on general medical knowledge and may not account 
for your specific medical history, current medications, or individual health conditions. 
Always consult a qualified healthcare professional before making any health decisions. 
Do not use this tool in medical emergencies — call your local emergency services immediately.`;

  if (variant === "inline") return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: "8px",
      padding: "10px 14px",
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: "10px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <Shield size={13} color="rgba(255,255,255,0.3)" style={{ marginTop: "1px", flexShrink: 0 }} />
      <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", lineHeight: "1.5", margin: 0 }}>
        For educational purposes only. Not a substitute for professional medical advice.
      </p>
    </div>
  );

  return (
    <div style={{
      background: "rgba(0,119,255,0.06)",
      border: "1px solid rgba(0,119,255,0.18)",
      borderRadius: "14px",
      padding: "14px 16px",
      fontFamily: "'DM Sans', sans-serif",
      animation: "disclaimerFade 0.4s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Shield size={15} color="#0077ff" />
          <span style={{ color: "#5ba4ff", fontSize: "13px", fontWeight: "600", fontFamily: "'Syne', sans-serif" }}>
            Medical Disclaimer
          </span>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center",
              padding: "2px",
            }}
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {dismissible && (
            <button
              onClick={() => setVisible(false)}
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center",
                padding: "2px", transition: "color 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.6)"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.25)"}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <p style={{
        color: "rgba(255,255,255,0.45)", fontSize: "12px",
        lineHeight: "1.6", margin: "8px 0 0",
      }}>
        {expanded ? fullText : "This tool is for educational purposes only and does not replace professional medical advice. Always consult a qualified doctor."}
      </p>

      <style>{`
        @keyframes disclaimerFade {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}