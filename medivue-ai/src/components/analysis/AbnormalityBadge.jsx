export default function AbnormalityBadge({ status, size = "md" }) {
  const configs = {
    normal:   { color: "#00d4aa", bg: "rgba(0,212,170,0.12)",  border: "rgba(0,212,170,0.3)",   emoji: "✅", label: "Normal"   },
    high:     { color: "#ff9f43", bg: "rgba(255,159,67,0.12)", border: "rgba(255,159,67,0.3)",  emoji: "⬆️", label: "High"     },
    low:      { color: "#ff6b6b", bg: "rgba(255,107,107,0.12)",border: "rgba(255,107,107,0.3)", emoji: "⬇️", label: "Low"      },
    critical: { color: "#ff4757", bg: "rgba(255,71,87,0.15)",  border: "rgba(255,71,87,0.4)",   emoji: "🚨", label: "Critical" },
  };

  const cfg = configs[status?.toLowerCase()] || configs.normal;
  const padding = size === "sm" ? "2px 8px" : size === "lg" ? "6px 16px" : "4px 12px";
  const fontSize = size === "sm" ? "10px" : size === "lg" ? "14px" : "12px";

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      borderRadius: "20px",
      padding,
      fontSize,
      fontWeight: "600",
      color: cfg.color,
      fontFamily: "'Syne', sans-serif",
      letterSpacing: "0.3px",
    }}>
      <span style={{
        width: size === "sm" ? "5px" : "7px",
        height: size === "sm" ? "5px" : "7px",
        borderRadius: "50%",
        background: cfg.color,
        display: "inline-block",
        boxShadow: `0 0 6px ${cfg.color}`,
      }} />
      {cfg.label}
    </span>
  );
}