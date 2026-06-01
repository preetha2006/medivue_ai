import { Activity, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{
      background: "rgba(6,15,30,0.95)",
      borderTop: "1px solid rgba(0,212,170,0.1)",
      padding: "24px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Activity size={16} color="#00d4aa" />
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px" }}>
            Medivue AI © 2025 — Not a substitute for medical advice
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "rgba(255,255,255,0.3)", fontSize: "12px" }}>
          Built with <Heart size={12} color="#ff6b6b" fill="#ff6b6b" /> for better health literacy
        </div>
      </div>
    </footer>
  );
}