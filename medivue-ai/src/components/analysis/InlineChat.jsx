import { useState, useRef, useEffect } from "react";
import { askQuestion } from "../../services/geminiService";
import { Send, Mic, MicOff, Volume2, VolumeX, Bot, User, MessageCircle } from "lucide-react";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY || localStorage.getItem("groq_api_key") || "";

const SUGGESTED = {
  en: ["What does this mean for me?", "Which values are most concerning?", "What should I eat?", "Do I need to see a doctor urgently?"],
  ta: ["இது என்னைப் பொறுத்தவரை என்ன அர்த்தம்?", "எந்த மதிப்புகள் கவலைப்படுகின்றன?", "நான் என்ன சாப்பிட வேண்டும்?", "நான் உடனடியாக மருத்துவரிடம் செல்ல வேண்டுமா?"],
};

// ── TTS with async voice loading so Tamil voice is never missed ───────────────
function waitForVoices() {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) { resolve(voices); return; }
    window.speechSynthesis.onvoiceschanged = () => resolve(window.speechSynthesis.getVoices());
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 2000);
  });
}

async function speakText(text, langCode, onEnd) {
  if (!("speechSynthesis" in window) || !text?.trim()) return;
  window.speechSynthesis.cancel();
  const utter   = new SpeechSynthesisUtterance(text.trim());
  utter.lang    = langCode === "ta" ? "ta-IN" : "en-IN";
  utter.rate    = langCode === "ta" ? 0.85 : 0.92;
  utter.pitch   = 1.0;
  utter.volume  = 1.0;
  const voices  = await waitForVoices();
  const prefix  = langCode === "ta" ? "ta" : "en";
  const matched = voices.find(v => v.lang.startsWith(prefix));
  // ✅ Always speak — use matched voice if found, otherwise let browser use default
  if (matched) utter.voice = matched;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export default function InlineChat({ reportContext, lang: parentLang = "en" }) {
  const [lang, setLang]             = useState(parentLang);
  const [messages, setMessages]     = useState([]);
  const [input, setInput]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [listening, setListening]   = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);
  const bottomRef      = useRef(null);
  const inputRef       = useRef(null);

  // Sync language if parent changes
  useEffect(() => { setLang(parentLang); }, [parentLang]);

  // Preload voices
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }, []);

  // Auto-scroll
  useEffect(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [messages, loading]);

  // Stop recognition when language switches
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    setListening(false);
  }, [lang]);

  // ── Send message ────────────────────────────────────────────────────────────
  const handleSend = async (question) => {
    const q = (question || input).trim();
    if (!q || loading) return;
    setInput("");
    setTranscript("");
    const userMsg = { role: "user", text: q, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    const answer = await askQuestion(q, reportContext, lang, API_KEY);
    const botId  = Date.now() + 1;
    setMessages(prev => [...prev, { role: "bot", text: answer, id: botId }]);
    setLoading(false);

  };

  // ── Speech to text ──────────────────────────────────────────────────────────
  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome."); return; }

    const r           = new SR();
    r.lang            = lang === "ta" ? "ta-IN" : "en-IN";
    r.continuous      = true;
    r.interimResults  = true;
    r.maxAlternatives = 3;

    let silenceTimer = null;

    r.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join("");
      setInput(t);
      setTranscript(t);
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (t.trim()) { r.stop(); handleSend(t); setListening(false); }
      }, 1500);
    };

    r.onerror = (e) => {
      if (e.error === "no-speech") { setListening(false); return; }
      console.error("Recognition error:", e.error);
      setListening(false);
    };

    r.onend = () => setListening(false);

    recognitionRef.current = r;
    try { r.start(); setListening(true); setTranscript(""); }
    catch (err) { console.error("Could not start recognition:", err); }
  };

  const stopListening = () => { recognitionRef.current?.stop(); setListening(false); };

  // ── Toggle TTS ──────────────────────────────────────────────────────────────
  const toggleSpeak = (msg) => {
    if (speakingId === msg.id) { window.speechSynthesis.cancel(); setSpeakingId(null); }
    else { setSpeakingId(msg.id); speakText(msg.text, lang, () => setSpeakingId(null)); }
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "16px", overflow: "hidden",
      fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* ── Header with EN / Tamil toggle ── */}
      <div style={{
        padding: "14px 18px",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(0,212,170,0.05)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "34px", height: "34px", borderRadius: "50%",
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <MessageCircle size={16} color="#fff" />
          </div>
          <div>
            <p style={{ color: "#fff", fontSize: "13px", fontWeight: "600", margin: 0, fontFamily: "'Syne', sans-serif" }}>
              {lang === "ta" ? "அறிக்கையைப் பற்றி கேளுங்கள்" : "Ask About This Report"}
            </p>
            <p style={{ color: "#00d4aa", fontSize: "11px", margin: 0 }}>
              ● {lang === "ta" ? "AI உதவியாளர் — உரை அல்லது குரல்" : "AI Assistant — text or voice"}
            </p>
          </div>
        </div>

        {/* Language toggle */}
        <div style={{ display: "flex", background: "rgba(255,255,255,0.06)", borderRadius: "20px", padding: "3px" }}>
          {["en", "ta"].map(l => (
            <button key={l} onClick={() => setLang(l)} style={{
              padding: "4px 12px", borderRadius: "16px", border: "none", cursor: "pointer",
              fontSize: "11px", fontWeight: "600", transition: "all 0.2s",
              background: lang === l ? "linear-gradient(135deg, #00d4aa, #0077ff)" : "transparent",
              color: lang === l ? "#fff" : "rgba(255,255,255,0.4)",
            }}>
              {l === "en" ? "EN" : "தமிழ்"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Messages ── */}
      <div style={{ maxHeight: "320px", overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>

        {messages.length === 0 && (
          <div>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", textAlign: "center", margin: "0 0 12px" }}>
              {lang === "ta" ? "இந்த அறிக்கையைப் பற்றி கேளுங்கள்" : "Ask anything about your report results"}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {SUGGESTED[lang]?.map((q, i) => (
                <button key={i} onClick={() => handleSend(q)} style={{
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "16px", padding: "6px 12px",
                  color: "rgba(255,255,255,0.55)", fontSize: "11px", cursor: "pointer", transition: "all 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,212,170,0.4)"; e.currentTarget.style.color = "#00d4aa"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; }}
                >{q}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} style={{ display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row", gap: "8px", alignItems: "flex-end" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
              background: msg.role === "user" ? "rgba(0,119,255,0.25)" : "linear-gradient(135deg,#00d4aa,#0077ff)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {msg.role === "user" ? <User size={13} color="#fff" /> : <Bot size={13} color="#fff" />}
            </div>
            <div style={{ maxWidth: "78%", display: "flex", flexDirection: "column", gap: "4px", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                background: msg.role === "user" ? "linear-gradient(135deg,#0077ff,#0055cc)" : "rgba(255,255,255,0.07)",
                border: msg.role === "user" ? "none" : "1px solid rgba(255,255,255,0.1)",
                borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                padding: "10px 14px",
              }}>
                <p style={{ color: "#fff", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>{msg.text}</p>
              </div>
              {msg.role === "bot" && (
                <button onClick={() => toggleSpeak(msg)} style={{
                  display: "flex", alignItems: "center", gap: "4px",
                  background: speakingId === msg.id ? "rgba(0,212,170,0.12)" : "transparent",
                  border: "none", borderRadius: "10px", padding: "3px 8px",
                  color: speakingId === msg.id ? "#00d4aa" : "rgba(255,255,255,0.3)",
                  fontSize: "11px", cursor: "pointer",
                }}>
                  {speakingId === msg.id ? <><VolumeX size={11} /> Stop</> : <><Volume2 size={11} /> Play</>}
                  {speakingId === msg.id && [1,2,3].map(i => (
                    <span key={i} style={{
                      width: "2px", height: "7px", background: "#00d4aa", borderRadius: "1px",
                      animation: `wave 0.8s ease-in-out ${i*0.15}s infinite alternate`,
                      display: "inline-block", marginLeft: "1px",
                    }} />
                  ))}
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "linear-gradient(135deg,#00d4aa,#0077ff)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={13} color="#fff" />
            </div>
            <div style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px 16px 16px 4px", padding: "12px 16px", display: "flex", gap: "4px" }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00d4aa", animation: `bounce 1s ease-in-out ${i*0.18}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {listening && transcript && (
          <div style={{ textAlign: "right", color: "rgba(255,255,255,0.4)", fontSize: "12px", fontStyle: "italic" }}>
            🎙️ "{transcript}"
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ── */}
      <div style={{ padding: "12px 14px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: "8px", alignItems: "center", position: "relative" }}>

        {listening && (
          <div style={{
            position: "absolute", top: "-36px", left: "50%", transform: "translateX(-50%)",
            background: "rgba(255,71,87,0.9)", color: "#fff",
            padding: "5px 14px", borderRadius: "20px", fontSize: "12px", whiteSpace: "nowrap",
            display: "flex", alignItems: "center", gap: "6px",
          }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#fff", animation: "pulse 1s infinite", display: "inline-block" }} />
            {lang === "ta" ? "கேட்கிறோம்... பேசுங்கள்" : "Listening... speak now"}
          </div>
        )}

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") handleSend(); }}
          placeholder={lang === "ta" ? "கேள்வி கேளுங்கள்..." : "Ask about your report..."}
          style={{
            flex: 1, background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px",
            padding: "10px 16px", color: "#fff", fontSize: "13px",
            outline: "none", fontFamily: "'DM Sans', sans-serif",
          }}
        />

        <button
          onClick={listening ? stopListening : startListening}
          title={lang === "ta" ? "குரல் உள்ளீடு" : "Voice input"}
          style={{
            width: "38px", height: "38px", borderRadius: "50%", border: "none", flexShrink: 0,
            background: listening ? "linear-gradient(135deg,#ff4757,#ff6b81)" : "rgba(255,255,255,0.07)",
            color: listening ? "#fff" : "rgba(255,255,255,0.5)",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: listening ? "0 0 16px rgba(255,71,87,0.4)" : "none",
            transform: listening ? "scale(1.1)" : "scale(1)", transition: "all 0.2s",
          }}
        >
          {listening ? <MicOff size={15} /> : <Mic size={15} />}
        </button>

        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          style={{
            width: "38px", height: "38px", borderRadius: "50%", border: "none", flexShrink: 0,
            background: input.trim() && !loading ? "linear-gradient(135deg,#00d4aa,#0077ff)" : "rgba(255,255,255,0.07)",
            color: "#fff", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: input.trim() ? "0 4px 12px rgba(0,212,170,0.25)" : "none", transition: "all 0.2s",
          }}
        >
          <Send size={15} />
        </button>
      </div>

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes wave   { from{transform:scaleY(0.4)} to{transform:scaleY(1.6)} }
        @keyframes pulse  { 0%,100%{opacity:0.4;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.2)} }
      `}</style>
    </div>
  );
}