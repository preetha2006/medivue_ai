import { NavLink } from "react-router-dom";
import { Home, Upload, TrendingUp, Mic, FileText, Settings, Shield } from "lucide-react";

const links = [
  { to: "/", icon: <Home size={18} />, label: "Home" },
  { to: "/dashboard", icon: <Upload size={18} />, label: "Analyze Report" },
  { to: "/trends", icon: <TrendingUp size={18} />, label: "Health Trends" },
  { to: "/voice", icon: <Mic size={18} />, label: "Voice Assistant" },
];

export default function Sidebar() {
  return (
    <aside style={{
      width: "220px",
      minHeight: "calc(100vh - 64px)",
      background: "rgba(6,15,30,0.7)",
      borderRight: "1px solid rgba(0,212,170,0.1)",
      padding: "24px 12px",
      display: "flex",
      flexDirection: "column",
      gap: "4px",
      fontFamily: "'Syne', sans-serif",
    }}>
      <p style={{
        color: "rgba(255,255,255,0.3)",
        fontSize: "10px",
        fontWeight: "700",
        letterSpacing: "2px",
        textTransform: "uppercase",
        padding: "0 12px",
        marginBottom: "8px",
      }}>
        Navigation
      </p>

      {links.map(link => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === "/"}
          style={({ isActive }) => ({
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 12px",
            borderRadius: "10px",
            textDecoration: "none",
            fontSize: "14px",
            fontWeight: isActive ? "600" : "400",
            color: isActive ? "#00d4aa" : "rgba(255,255,255,0.55)",
            background: isActive ? "rgba(0,212,170,0.08)" : "transparent",
            borderLeft: isActive ? "3px solid #00d4aa" : "3px solid transparent",
            transition: "all 0.2s",
          })}
        >
          {link.icon}
          {link.label}
        </NavLink>
      ))}

      <div style={{ flex: 1 }} />

      {/* Bottom section */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.06)",
        paddingTop: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          padding: "10px 12px",
          borderRadius: "10px",
          color: "rgba(255,255,255,0.3)",
          fontSize: "12px",
          cursor: "pointer",
        }}>
          <Shield size={14} />
          Medical Disclaimer
        </div>
        <div style={{
          background: "rgba(0,212,170,0.06)",
          border: "1px solid rgba(0,212,170,0.15)",
          borderRadius: "10px",
          padding: "12px",
          fontSize: "11px",
          color: "rgba(255,255,255,0.4)",
          lineHeight: "1.5",
        }}>
          ⚕️ For educational use only. Always consult a qualified doctor.
        </div>
      </div>
    </aside>
  );
}