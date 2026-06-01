import { Shield, Lock, Eye } from "lucide-react";

export default function SecureBadge() {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
      background: "rgba(0,212,170,0.04)", border: "1px solid rgba(0,212,170,0.12)",
      borderRadius: "12px", padding: "10px 16px",
    }}>
      {[
        { icon: <Shield size={13} />, text: "End-to-end encrypted" },
        { icon: <Lock size={13} />,   text: "Data never stored on server" },
        { icon: <Eye size={13} />,    text: "Private & HIPAA-ready" },
      ].map((item, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <span style={{ color: "#00d4aa" }}>{item.icon}</span>
          <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px" }}>{item.text}</span>
        </div>
      ))}
    </div>
  );
}