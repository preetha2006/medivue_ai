import { useState, useRef, useEffect } from "react";
import LanguageToggle from "../components/voice/LanguageToggle";
import { askQuestion } from "../services/geminiService";
import { Mic, MicOff, Send, Trash2, Volume2, VolumeX, MessageCircle, User, Bot, Keyboard } from "lucide-react";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY || localStorage.getItem("groq_api_key") || "";

const SUGGESTED = {
  en: ["What is cholesterol?", "How does diabetes affect the body?", "What foods improve iron levels?", "What does high blood pressure mean?"],
  ta: ["கொலஸ்ட்ரால் என்றால் என்ன?", "நீரிழிவு நோய் உடலை எப்படி பாதிக்கிறது?", "இரும்புச்சத்து அதிகரிக்க என்ன சாப்பிடலாம்?", "உயர் ரத்த அழுத்தம் என்றால் என்ன?"],
};

// Keywords that suggest user is asking about their personal report
const REPORT_KEYWORDS = [
  "my report", "my result", "my blood test", "my value", "my level", "my score",
  "என் ரிப்போர்ட்", "என் முடிவு", "என் பரிசோதனை", "என் மதிப்பு",
  "my hemoglobin", "my glucose", "my cholesterol", "my tsh", "my creatinine",
  "what does my", "is my", "are my", "என் ", "எனது ",
];

function isReportQuestion(text) {
  const lower = text.toLowerCase();
  return REPORT_KEYWORDS.some(k => lower.includes(k.toLowerCase()));
}

const REDIRECT_MSG = {
  en: "I'm your general medical assistant. For questions about your personal report results, please go to the **Analysis page**, upload your report, and use the chat there — it has full context of your results! 🔬",
  ta: "நான் பொதுவான மருத்துவ உதவியாளர். உங்கள் தனிப்பட்ட அறிக்கை முடிவுகளைப் பற்றி கேட்க, **பகுப்பாய்வு பக்கத்திற்கு** சென்று உங்கள் அறிக்கையை பதிவேற்றவும் — அங்கே உங்கள் முடிவுகளின் முழு சூழலுடன் AI பதில் தரும்! 🔬",
};

// ── TTS with async voice loading ─────────────────────────────────────────────
function waitForVoices() {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) { resolve(voices); return; }
    window.speechSynthesis.onvoiceschanged = () => resolve(window.speechSynthesis.getVoices());
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 2000);
  });
}

async function speakText(text, langCode, onEnd) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter  = new SpeechSynthesisUtterance(text);
  utter.lang   = langCode === "ta" ? "ta-IN" : "en-IN";
  utter.rate   = langCode === "ta" ? 0.85 : 0.92;
  utter.pitch  = 1.0;
  const voices  = await waitForVoices();
  const matched = voices.find(v => v.lang.startsWith(langCode === "ta" ? "ta" : "en"));
  if (matched) utter.voice = matched;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export default function VoicePage() {
  const [lang, setLang]           = useState({ code: "en", label: "English", speechCode: "en-IN" });
  const [messages, setMessages]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [inputText, setInputText] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);
  const chatEndRef     = useRef(null);
  const inputRef       = useRef(null);

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }, []);

  useEffect(() => {
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [messages, loading]);

  // ── Send question ──────────────────────────────────────────────────────────
  const handleQuestion = async (question) => {
    if (!question.trim() || loading) return;
    setInputText("");
    setTranscript("");

    const userMsg = { role: "user", text: question, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    let answer;

    // Block personal report questions — redirect to analysis page
    if (isReportQuestion(question)) {
      answer = REDIRECT_MSG[lang.code] || REDIRECT_MSG.en;
    } else {
      // No report context passed — general medical questions only
      answer = await askQuestion(question, "", lang.code, API_KEY);
    }

    const botId  = Date.now() + 1;
    const botMsg = { role: "bot", text: answer, id: botId };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);

  };

  // ── Voice Recognition ──────────────────────────────────────────────────────
  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome or Edge."); return; }

    const recognition = new SR();
    recognition.lang            = lang.speechCode;
    recognition.continuous      = true;
    recognition.interimResults  = true;
    recognition.maxAlternatives = 3;

    let silenceTimer = null;

    recognition.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join("");
      setTranscript(t);
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (t.trim()) {
          recognition.stop();
          handleQuestion(t);
          setListening(false);
        }
      }, 1500);
    };

    recognition.onerror = (e) => {
      if (e.error === "no-speech") { setListening(false); return; }
      console.error("Recognition error:", e.error);
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
      setTranscript("");
    } catch (err) {
      console.error("Could not start recognition:", err);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const toggleSpeak = (msg) => {
    if (speakingId === msg.id) { window.speechSynthesis.cancel(); setSpeakingId(null); }
    else { setSpeakingId(msg.id); speakText(msg.text, lang.code, () => setSpeakingId(null)); }
  };

  return (
    <div style={{ height: "calc(100vh - 64px)", background: "#060f1e", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Top Bar ── */}
      <div style={{
        padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(6,15,30,0.9)", backdropFilter: "blur(10px)",
        flexWrap: "wrap", gap: "12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "40px", height: "40px",
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Bot size={20} color="#fff" />
          </div>
          <div>
            <p style={{ color: "#fff", fontSize: "14px", fontWeight: "600", margin: 0, fontFamily: "'Syne', sans-serif" }}>
              Medivue Voice Assistant
            </p>
            <p style={{ color: "#00d4aa", fontSize: "11px", margin: 0 }}>
              ● General medical questions only
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <LanguageToggle language={lang.code} onChange={setLang} />
          {messages.length > 0 && (
            <button onClick={() => { setMessages([]); window.speechSynthesis.cancel(); setSpeakingId(null); }} style={{
              background: "rgba(255,100,100,0.1)", border: "1px solid rgba(255,100,100,0.2)",
              borderRadius: "8px", padding: "6px 10px", color: "#ff6b6b",
              cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", fontSize: "12px",
            }}>
              <Trash2 size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Chat Area ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>

        {messages.length === 0 && (
          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <div style={{
              width: "64px", height: "64px", margin: "0 auto 16px",
              background: "linear-gradient(135deg, rgba(0,212,170,0.2), rgba(0,119,255,0.2))",
              border: "1px solid rgba(0,212,170,0.3)", borderRadius: "20px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <MessageCircle size={28} color="#00d4aa" />
            </div>
            <h3 style={{ color: "#fff", fontSize: "18px", fontWeight: "600", margin: "0 0 8px", fontFamily: "'Syne', sans-serif" }}>
              {lang.code === "ta" ? "மருத்துவ கேள்விகள் கேளுங்கள்" : "Ask General Medical Questions"}
            </h3>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", margin: "0 0 6px" }}>
              {lang.code === "ta"
                ? "உங்கள் தனிப்பட்ட அறிக்கை பற்றி கேட்க, பகுப்பாய்வு பக்கத்திற்கு செல்லவும்"
                : "For your personal report questions, use the Analysis page chat"}
            </p>
            <p style={{ color: "rgba(0,212,170,0.6)", fontSize: "12px", margin: "0 0 24px" }}>
              {lang.code === "ta" ? "பொதுவான மருத்துவ தகவல்கள் மட்டும்" : "General medical information only"}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", maxWidth: "560px", margin: "0 auto" }}>
              {SUGGESTED[lang.code].map((q, i) => (
                <button key={i} onClick={() => handleQuestion(q)} style={{
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "20px", padding: "8px 14px",
                  color: "rgba(255,255,255,0.6)", fontSize: "12px", cursor: "pointer",
                  transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,212,170,0.4)"; e.currentTarget.style.color = "#00d4aa"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
                >{q}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} style={{
            display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row",
            gap: "10px", alignItems: "flex-end",
          }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0,
              background: msg.role === "user" ? "rgba(0,119,255,0.2)" : "linear-gradient(135deg, #00d4aa, #0077ff)",
              display: "flex", alignItems: "center", justifyContent: "center", color: "#fff",
            }}>
              {msg.role === "user" ? <User size={15} /> : <Bot size={15} />}
            </div>

            <div style={{ maxWidth: "72%", display: "flex", flexDirection: "column", gap: "4px", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                background: msg.role === "user" ? "linear-gradient(135deg, #0077ff, #0055cc)" : "rgba(255,255,255,0.07)",
                border: msg.role === "user" ? "none" : "1px solid rgba(255,255,255,0.1)",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                padding: "12px 16px",
              }}>
                <p style={{ color: "#fff", fontSize: "14px", lineHeight: "1.65", margin: 0 }}>{msg.text}</p>
              </div>

              {msg.role === "bot" && (
                <button onClick={() => toggleSpeak(msg)} style={{
                  display: "flex", alignItems: "center", gap: "5px",
                  background: speakingId === msg.id ? "rgba(0,212,170,0.15)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${speakingId === msg.id ? "rgba(0,212,170,0.3)" : "rgba(255,255,255,0.1)"}`,
                  borderRadius: "12px", padding: "4px 10px",
                  color: speakingId === msg.id ? "#00d4aa" : "rgba(255,255,255,0.4)",
                  fontSize: "11px", cursor: "pointer", transition: "all 0.2s",
                }}>
                  {speakingId === msg.id ? <><VolumeX size={12} /> Stop</> : <><Volume2 size={12} /> Play</>}
                  {speakingId === msg.id && (
                    <span style={{ display: "flex", gap: "2px", alignItems: "center" }}>
                      {[1,2,3].map(i => (
                        <span key={i} style={{
                          width: "2px", height: "8px", background: "#00d4aa", borderRadius: "2px",
                          animation: `wave 0.8s ease-in-out ${i*0.15}s infinite alternate`,
                          display: "inline-block",
                        }} />
                      ))}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #00d4aa, #0077ff)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={15} color="#fff" />
            </div>
            <div style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "18px 18px 18px 4px", padding: "14px 18px", display: "flex", gap: "5px" }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#00d4aa", animation: `bounce 1s ease-in-out ${i*0.18}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {listening && transcript && (
          <div style={{ textAlign: "right", color: "rgba(255,255,255,0.4)", fontSize: "13px", fontStyle: "italic" }}>
            🎙️ "{transcript}"
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* ── Input Bar ── */}
      <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.07)", background: "rgba(6,15,30,0.95)", backdropFilter: "blur(10px)" }}>
        {listening && (
          <div style={{
            textAlign: "center", marginBottom: "10px", color: "#ff4757", fontSize: "13px", fontWeight: "500",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
          }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ff4757", display: "inline-block", animation: "pulse 1s ease-in-out infinite" }} />
            {lang.code === "ta" ? "கேட்கிறோம்... பேசுங்கள்" : "Listening... speak now"}
          </div>
        )}

        <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
          {!voiceMode && (
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleQuestion(inputText); } }}
              placeholder={lang.code === "ta" ? "மருத்துவ கேள்வி கேளுங்கள்..." : "Ask a general medical question..."}
              style={{
                flex: 1, background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.12)", borderRadius: "24px",
                padding: "12px 20px", color: "#fff", fontSize: "14px",
                outline: "none", fontFamily: "'DM Sans', sans-serif",
              }}
            />
          )}

          {voiceMode && (
            <div style={{
              flex: 1, background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: "24px",
              padding: "12px 20px", color: "rgba(255,255,255,0.4)", fontSize: "14px", textAlign: "center",
            }}>
              {listening
                ? (lang.code === "ta" ? "கேட்கிறோம்..." : "Listening...")
                : (lang.code === "ta" ? "மைக்கை அழுத்தவும்" : "Press mic to speak")}
            </div>
          )}

          <button
            onClick={() => { setVoiceMode(!voiceMode); if (listening) stopListening(); }}
            title={voiceMode ? "Switch to keyboard" : "Switch to voice"}
            style={{
              width: "46px", height: "46px", borderRadius: "50%", border: "none",
              background: voiceMode ? "rgba(0,212,170,0.15)" : "rgba(255,255,255,0.07)",
              color: voiceMode ? "#00d4aa" : "rgba(255,255,255,0.5)",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
            }}
          >
            {voiceMode ? <Keyboard size={18} /> : <Mic size={18} />}
          </button>

          {!voiceMode ? (
            <button
              onClick={() => handleQuestion(inputText)}
              disabled={!inputText.trim() || loading}
              style={{
                width: "46px", height: "46px", borderRadius: "50%", border: "none",
                background: inputText.trim() && !loading ? "linear-gradient(135deg, #00d4aa, #0077ff)" : "rgba(255,255,255,0.08)",
                color: "#fff", cursor: inputText.trim() && !loading ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s", flexShrink: 0,
                boxShadow: inputText.trim() ? "0 4px 14px rgba(0,212,170,0.3)" : "none",
              }}
            >
              <Send size={18} />
            </button>
          ) : (
            <button
              onClick={listening ? stopListening : startListening}
              style={{
                width: "46px", height: "46px", borderRadius: "50%", border: "none",
                background: listening ? "linear-gradient(135deg, #ff4757, #ff6b81)" : "linear-gradient(135deg, #00d4aa, #0077ff)",
                color: "#fff", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s", flexShrink: 0,
                boxShadow: listening ? "0 0 20px rgba(255,71,87,0.5)" : "0 4px 14px rgba(0,212,170,0.3)",
                transform: listening ? "scale(1.12)" : "scale(1)",
              }}
            >
              {listening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes wave   { from{transform:scaleY(0.4)} to{transform:scaleY(1.6)} }
        @keyframes pulse  { 0%,100%{opacity:0.4;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.2)} }
      `}</style>
    </div>
  );
}