import { useState } from "react";
import { Key, Eye, EyeOff, CheckCircle, ExternalLink, Trash2 } from "lucide-react";

export default function APIKeyInput({ onSave, onClear, compact = false }) {
  const savedKey = localStorage.getItem("gemini_api_key") || "";
  const [key, setKey] = useState(savedKey);
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(!!savedKey);

  const handleSave = () => {
    if (!key.trim()) return;
    localStorage.setItem("gemini_api_key", key.trim());
    setSaved(true);
    onSave && onSave(key.trim());
  };

  const handleClear = () => {
    localStorage.removeItem("gemini_api_key");
    setKey("");
    setSaved(false);
    onClear && onClear();
  };

  const maskedKey = key ? key.slice(0, 6) + "••••••••••••" + key.slice(-4) : "";

  if (compact && saved) return (
    <div style={{
      display: "flex", alignItems: "center", gap: "8px",
      padding: "8px 12px",
      background: "rgba(0,212,170,0.08)",
      border: "1px solid rgba(0,212,170,0.2)",
      borderRadius: "10px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <CheckCircle size={13} color="#00d4aa" />
      <span style={{ color: "#00d4aa", fontSize: "12px", fontWeight: "500", flex: 1 }}>
        API Key saved
      </span>
      <button
        onClick={handleClear}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: "rgba(255,100,100,0.5)", display: "flex", alignItems: "center",
          transition: "color 0.2s",
        }}
        onMouseEnter={e => e.currentTarget.style.color = "#ff6b6b"}
        onMouseLeave={e => e.currentTarget.style.color = "rgba(255,100,100,0.5)"}
      >
        <Trash2 size={12} />
      </button>
    </div>
  );

  return (
    <div style={{
      background: "rgba(0,119,255,0.06)",
      border: "1px solid rgba(0,119,255,0.18)",
      borderRadius: "14px",
      padding: "18px 20px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
        <div style={{
          width: "30px", height: "30px",
          background: "rgba(0,119,255,0.15)",
          border: "1px solid rgba(0,119,255,0.25)",
          borderRadius: "8px",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Key size={14} color="#0077ff" />
        </div>
        <div>
          <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600", fontFamily: "'Syne', sans-serif" }}>
            Gemini API Key
          </p>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "11px" }}>
            Required to analyze reports
          </p>
        </div>
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noreferrer"
          style={{
            marginLeft: "auto",
            display: "flex", alignItems: "center", gap: "4px",
            color: "#0077ff", fontSize: "11px", fontWeight: "500",
            textDecoration: "none",
          }}
        >
          Get free key <ExternalLink size={10} />
        </a>
      </div>

      {saved ? (
        <div style={{
          display: "flex", alignItems: "center", gap: "10px",
          padding: "12px 14px",
          background: "rgba(0,212,170,0.08)",
          border: "1px solid rgba(0,212,170,0.2)",
          borderRadius: "10px",
        }}>
          <CheckCircle size={16} color="#00d4aa" />
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, color: "#00d4aa", fontSize: "12px", fontWeight: "600" }}>Key saved successfully</p>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.35)", fontSize: "11px", fontFamily: "monospace" }}>{maskedKey}</p>
          </div>
          <button
            onClick={handleClear}
            style={{
              display: "flex", alignItems: "center", gap: "5px",
              background: "rgba(255,100,100,0.1)",
              border: "1px solid rgba(255,100,100,0.2)",
              borderRadius: "7px", padding: "5px 10px",
              color: "#ff6b6b", fontSize: "11px", fontWeight: "500",
              cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            }}
          >
            <Trash2 size={11} /> Remove
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type={show ? "text" : "password"}
                value={key}
                onChange={e => { setKey(e.target.value); setSaved(false); }}
                placeholder="AIzaSy..."
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "10px",
                  padding: "10px 40px 10px 14px",
                  color: "#fff", fontSize: "13px",
                  outline: "none",
                  fontFamily: "monospace",
                  boxSizing: "border-box",
                }}
                onKeyDown={e => e.key === "Enter" && handleSave()}
              />
              <button
                onClick={() => setShow(!show)}
                style={{
                  position: "absolute", right: "10px", top: "50%",
                  transform: "translateY(-50%)",
                  background: "none", border: "none",
                  color: "rgba(255,255,255,0.3)", cursor: "pointer",
                  display: "flex", alignItems: "center",
                }}
              >
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <button
              onClick={handleSave}
              disabled={!key.trim()}
              style={{
                background: key.trim()
                  ? "linear-gradient(135deg, #00d4aa, #0077ff)"
                  : "rgba(255,255,255,0.08)",
                border: "none", borderRadius: "10px",
                padding: "10px 18px",
                color: "#fff", fontSize: "13px", fontWeight: "600",
                cursor: key.trim() ? "pointer" : "not-allowed",
                opacity: key.trim() ? 1 : 0.5,
                fontFamily: "'Syne', sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              Save Key
            </button>
          </div>
          <p style={{ color: "rgba(255,255,255,0.25)", fontSize: "11px", margin: 0, lineHeight: "1.5" }}>
            🔒 Your key is stored locally in your browser and never sent to our servers.
          </p>
        </>
      )}
    </div>
  );
}