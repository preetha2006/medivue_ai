import { useState } from "react";
import { Activity, Menu, X, Mic, TrendingUp, Upload, Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/", label: "Home", icon: <Home size={16} /> },
    { to: "/dashboard", label: "Analyze", icon: <Upload size={16} /> },
    { to: "/trends", label: "Trends", icon: <TrendingUp size={16} /> },
    { to: "/voice", label: "Voice", icon: <Mic size={16} /> },
  ];

  return (
    <nav style={{
      background: "rgba(6, 15, 30, 0.95)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(0, 212, 170, 0.15)",
      position: "sticky",
      top: 0,
      zIndex: 100,
      fontFamily: "'Syne', sans-serif",
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0 24px",
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "36px", height: "36px",
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Activity size={20} color="#fff" />
          </div>
          <span style={{ color: "#fff", fontSize: "20px", fontWeight: "700", letterSpacing: "-0.5px" }}>
            Medi<span style={{ color: "#00d4aa" }}>vue</span>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", fontWeight: "400", marginLeft: "4px" }}>AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }} className="desktop-nav">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                display: "flex", alignItems: "center", gap: "6px",
                padding: "8px 16px",
                borderRadius: "8px",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: "500",
                color: location.pathname === link.to ? "#00d4aa" : "rgba(255,255,255,0.6)",
                background: location.pathname === link.to ? "rgba(0,212,170,0.1)" : "transparent",
                border: location.pathname === link.to ? "1px solid rgba(0,212,170,0.2)" : "1px solid transparent",
                transition: "all 0.2s",
              }}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </div>

        {/* Badge */}
        <div style={{
          background: "linear-gradient(135deg, rgba(0,212,170,0.15), rgba(0,119,255,0.15))",
          border: "1px solid rgba(0,212,170,0.3)",
          borderRadius: "20px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#00d4aa",
          fontWeight: "600",
          letterSpacing: "0.5px",
        }}>
          BETA
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", display: "none" }}
          className="mobile-menu-btn"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          background: "rgba(6,15,30,0.98)",
          borderTop: "1px solid rgba(0,212,170,0.1)",
          padding: "16px 24px",
        }}>
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "12px 0",
                textDecoration: "none",
                color: location.pathname === link.to ? "#00d4aa" : "rgba(255,255,255,0.7)",
                fontSize: "16px",
                fontWeight: "500",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              {link.icon} {link.label}
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}