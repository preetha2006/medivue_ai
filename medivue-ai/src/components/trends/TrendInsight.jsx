import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";

export default function TrendInsight({ insight }) {
  if (!insight) return null;
  const { summary, improving, worsening, stable } = insight;

  return (
    <div style={{
      background: "rgba(6,15,30,0.7)",
      border: "1px solid rgba(0,119,255,0.2)",
      borderRadius: "14px",
      padding: "18px 20px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ display: "flex", gap: "8px", marginBottom: "14px", alignItems: "center" }}>
        <Sparkles size={15} color="#0077ff" />
        <h4 style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600", fontFamily: "'Syne', sans-serif" }}>
          AI Trend Analysis
        </h4>
      </div>

      {summary && (
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px", lineHeight: "1.7", margin: "0 0 14px" }}>
          {summary}
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {improving?.length > 0 && (
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <TrendingDown size={14} color="#00d4aa" style={{ marginTop: "2px", flexShrink: 0 }} />
            <div>
              <span style={{ color: "#00d4aa", fontSize: "12px", fontWeight: "600" }}>Improving: </span>
              <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px" }}>{improving.join(", ")}</span>
            </div>
          </div>
        )}
        {worsening?.length > 0 && (
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <TrendingUp size={14} color="#ff6b6b" style={{ marginTop: "2px", flexShrink: 0 }} />
            <div>
              <span style={{ color: "#ff6b6b", fontSize: "12px", fontWeight: "600" }}>Needs Attention: </span>
              <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px" }}>{worsening.join(", ")}</span>
            </div>
          </div>
        )}
        {stable?.length > 0 && (
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <Minus size={14} color="rgba(255,255,255,0.4)" style={{ marginTop: "2px", flexShrink: 0 }} />
            <div>
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", fontWeight: "600" }}>Stable: </span>
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>{stable.join(", ")}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}