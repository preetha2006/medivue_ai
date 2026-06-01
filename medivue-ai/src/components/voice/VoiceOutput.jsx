import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Pause, Play } from "lucide-react";

// ── Wait for voices to load async (fixes Tamil voice not found) ───────────────
function waitForVoices() {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) { resolve(voices); return; }
    window.speechSynthesis.onvoiceschanged = () => resolve(window.speechSynthesis.getVoices());
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 2000);
  });
}

export default function VoiceOutput({ text, language = "en-IN", autoPlay = false }) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused]     = useState(false);
  const [supported]             = useState("speechSynthesis" in window);
  const utteranceRef            = useRef(null);

  useEffect(() => {
    if (autoPlay && text) speak();
    return () => window.speechSynthesis?.cancel();
  }, [text]);

  const speak = async () => {
    if (!supported || !text) return;
    window.speechSynthesis.cancel();

    const utter   = new SpeechSynthesisUtterance(text);
    utter.lang    = language;
    utter.rate    = language.startsWith("ta") ? 0.85 : 0.92;
    utter.pitch   = 1.0;
    utter.volume  = 1.0;

    // ✅ Wait for voices to load before picking — fixes Tamil silence bug
    const voices  = await waitForVoices();
    const prefix  = language.split("-")[0];
    const matched = voices.find(v => v.lang.startsWith(prefix));
    if (matched) utter.voice = matched;
    // No else-return — always speak even if no exact voice found

    utter.onstart = () => { setSpeaking(true);  setPaused(false); };
    utter.onend   = () => { setSpeaking(false); setPaused(false); };
    utter.onerror = (e) => {
      console.error("VoiceOutput error:", e.error);
      setSpeaking(false);
    };

    utteranceRef.current = utter;
    window.speechSynthesis.speak(utter);
  };

  const togglePause = () => {
    if (paused) { window.speechSynthesis.resume(); setPaused(false); }
    else        { window.speechSynthesis.pause();  setPaused(true);  }
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  if (!supported || !text) return null;

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "10px",
      padding: "10px 14px",
      background: speaking ? "rgba(0,212,170,0.08)" : "rgba(255,255,255,0.04)",
      border: `1px solid ${speaking ? "rgba(0,212,170,0.25)" : "rgba(255,255,255,0.08)"}`,
      borderRadius: "12px",
      transition: "all 0.3s",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <button
        onClick={speaking ? stop : speak}
        style={{
          background: speaking ? "rgba(255,71,87,0.15)" : "rgba(0,212,170,0.15)",
          border: `1px solid ${speaking ? "rgba(255,71,87,0.3)" : "rgba(0,212,170,0.3)"}`,
          borderRadius: "8px", padding: "6px",
          cursor: "pointer", color: speaking ? "#ff4757" : "#00d4aa",
          display: "flex", alignItems: "center",
        }}
      >
        {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
      </button>

      {speaking && (
        <button
          onClick={togglePause}
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "8px", padding: "6px",
            cursor: "pointer", color: "rgba(255,255,255,0.6)",
            display: "flex", alignItems: "center",
          }}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      )}

      {/* Sound wave animation */}
      <div style={{ display: "flex", gap: "2px", alignItems: "center" }}>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} style={{
            width: "3px",
            height: speaking && !paused ? `${8 + i * 4}px` : "4px",
            background: speaking ? "#00d4aa" : "rgba(255,255,255,0.2)",
            borderRadius: "2px",
            transition: "height 0.2s",
            animation: speaking && !paused ? `wave 0.8s ease-in-out ${i * 0.1}s infinite alternate` : "none",
          }} />
        ))}
      </div>

      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", flex: 1 }}>
        {speaking ? (paused ? "Paused" : "Speaking...") : "Click to hear response"}
      </span>

      <style>{`
        @keyframes wave {
          from { transform: scaleY(0.5); }
          to   { transform: scaleY(1.5); }
        }
      `}</style>
    </div>
  );
}