import { useState } from "react";
import { AlertTriangle, X, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

export default function ErrorAlert({ error, onRetry, onDismiss, details }) {
  const [showDetails, setShowDetails] = useState(false);

  if (!error) return null;

  const errorMessages = {
    "API_KEY_INVALID":     { title: "Invalid API Key",       hint: "Check your Gemini API key at aistudio.google.com" },
    "PERMISSION_DENIED":   { title: "Permission Denied",     hint: "Enable Gemini API in your Google Cloud project" },
    "QUOTA_EXCEEDED":      { title: "API Quota Exceeded",    hint: "You've hit the free tier limit. Try again later or upgrade." },
    "network":             { title: "Network Error",         hint: "Check your internet connection and try again." },
    "parse":               { title: "Could Not Read Report", hint: "Try a clearer image or higher resolution scan." },
  };

  const matchedKey = Object.keys(errorMessages).find(k => error.toLowerCase().includes(k.toLowerCase()));
  const { title, hint } = errorMessages[matchedKey] || { title: "Something went wrong", hint: error };

  return (
    <div style={{
      background: "rgba(255,71,87,0.07)",
      border: "1px solid rgba(255,71,87,0.25)",
      borderRadius: "14px",
      padding: "16px 18px",
      fontFamily: "'DM Sans', sans-serif",
      animation: "errorSlideIn 0.3s ease",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <div style={{
          width: "34px", height: "34px", flexShrink: 0,
          background: "rgba(255,71,87,0.15)",
          border: "1px solid rgba(255,71,87,0.25)",
          borderRadius: "10px",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <AlertTriangle size={16} color="#ff4757" />
        </div>

        <div style={{ flex: 1 }}>
          <p style={{ color: "#ff6b7a", fontSize: "14px", fontWeight: "600", margin: "0 0 4px", fontFamily: "'Syne', sans-serif" }}>
            {title}
          </p>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: 0, lineHeight: "1.5" }}>
            {hint}
          </p>

          {details && (
            <div style={{ marginTop: "10px" }}>
              <button
                onClick={() => setShowDetails(!showDetails)}
                style={{
                  display: "flex", alignItems: "center", gap: "4px",
                  background: "none", border: "none", cursor: "pointer",
                  color: "rgba(255,255,255,0.3)", fontSize: "11px",
                  padding: 0, fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {showDetails ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                {showDetails ? "Hide" : "Show"} details
              </button>
              {showDetails && (
                <pre style={{
                  marginTop: "8px", padding: "10px 12px",
                  background: "rgba(0,0,0,0.3)", borderRadius: "8px",
                  color: "rgba(255,255,255,0.4)", fontSize: "11px",
                  overflowX: "auto", lineHeight: "1.5",
                  fontFamily: "monospace",
                }}>
                  {details}
                </pre>
              )}
            </div>
          )}

          {onRetry && (
            <button
              onClick={onRetry}
              style={{
                marginTop: "12px",
                display: "inline-flex", alignItems: "center", gap: "6px",
                background: "rgba(255,71,87,0.12)",
                border: "1px solid rgba(255,71,87,0.25)",
                borderRadius: "8px", padding: "7px 14px",
                color: "#ff6b7a", fontSize: "12px", fontWeight: "600",
                cursor: "pointer", fontFamily: "'Syne', sans-serif",
                transition: "background 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,71,87,0.2)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,71,87,0.12)"}
            >
              <RefreshCw size={12} /> Try Again
            </button>
          )}
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            style={{
              background: "none", border: "none",
              color: "rgba(255,255,255,0.3)", cursor: "pointer",
              padding: "2px", display: "flex", alignItems: "center",
              transition: "color 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#fff"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.3)"}
          >
            <X size={16} />
          </button>
        )}
      </div>

      <style>{`
        @keyframes errorSlideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}