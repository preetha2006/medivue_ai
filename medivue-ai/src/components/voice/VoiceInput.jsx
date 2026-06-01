import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, Square } from "lucide-react";

export default function VoiceInput({ onTranscript, language = "en-IN", disabled = false }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [supported, setSupported] = useState(true);
  const [volume, setVolume] = useState(0);

  const recognitionRef = useRef(null);
  const animFrameRef   = useRef(null);
  const audioCtxRef    = useRef(null);
  const analyserRef    = useRef(null);
  const streamRef      = useRef(null);
  // Always keep latest onTranscript in a ref so the closure never goes stale
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => { onTranscriptRef.current = onTranscript; }, [onTranscript]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setSupported(false); return; }

    // Rebuild recognition every time language changes
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    const recognition = new SpeechRecognition();
    recognition.continuous      = false;
    recognition.interimResults  = true;
    recognition.lang            = language;

    recognition.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join("");
      setTranscript(t);
      if (e.results[e.results.length - 1].isFinal) {
        onTranscriptRef.current?.(t);   // ← use ref, never stale
        stopListening();
      }
    };

    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e.error);
      stopListening();
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [language]); // ← re-run when language changes so Tamil/English switch works

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
    cancelAnimationFrame(animFrameRef.current);
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    // Stop mic stream tracks so browser mic indicator turns off
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setVolume(0);
  }, []);

  const startListening = async () => {
    if (!supported || disabled) return;

    setTranscript("");

    // Get mic access and set up visualiser
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current  = stream;
      audioCtxRef.current = new AudioContext();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      const source = audioCtxRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setVolume(avg);
        animFrameRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (err) {
      console.error("Mic access denied:", err);
      alert("Microphone permission denied. Please allow mic access in your browser.");
      return;   // don't start recognition if mic is blocked
    }

    setListening(true);
    // Small delay so AudioContext is ready before recognition fires
    setTimeout(() => {
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Recognition start error:", err);
        stopListening();
      }
    }, 100);
  };

  const pulseScale = listening ? 1 + (volume / 255) * 0.4 : 1;

  if (!supported) return (
    <div style={{
      padding: "14px 18px", background: "rgba(255,71,87,0.08)",
      border: "1px solid rgba(255,71,87,0.2)", borderRadius: "12px",
      color: "#ff6b7a", fontSize: "13px", fontFamily: "'DM Sans', sans-serif",
    }}>
      ⚠️ Voice input not supported in this browser. Try Chrome or Edge.
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", fontFamily: "'DM Sans', sans-serif" }}>
      {/* Mic Button */}
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {listening && (
          <>
            {[1, 2, 3].map(i => (
              <div key={i} style={{
                position: "absolute",
                width: `${60 + i * 28}px`, height: `${60 + i * 28}px`,
                borderRadius: "50%",
                border: `1px solid rgba(0,212,170,${0.3 / i})`,
                animation: `ripple 1.5s ease-out ${i * 0.3}s infinite`,
                transform: `scale(${pulseScale})`,
                transition: "transform 0.05s",
              }} />
            ))}
          </>
        )}
        <button
          onClick={listening ? stopListening : startListening}
          disabled={disabled}
          style={{
            width: "64px", height: "64px",
            borderRadius: "50%",
            border: "none",
            cursor: disabled ? "not-allowed" : "pointer",
            background: listening
              ? "linear-gradient(135deg, #ff4757, #ff6b81)"
              : "linear-gradient(135deg, #00d4aa, #0077ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: listening
              ? "0 0 30px rgba(255,71,87,0.4)"
              : "0 0 20px rgba(0,212,170,0.3)",
            transition: "all 0.3s",
            position: "relative", zIndex: 1,
          }}
        >
          {listening
            ? <Square size={22} color="#fff" fill="#fff" />
            : <Mic size={24} color="#fff" />
          }
        </button>
      </div>

      {/* Status */}
      <div style={{ textAlign: "center" }}>
        <p style={{
          margin: 0, fontSize: "13px", fontWeight: "500",
          color: listening ? "#00d4aa" : "rgba(255,255,255,0.45)",
        }}>
          {listening
            ? `🎙️ Listening in ${language.startsWith("ta") ? "Tamil" : "English"}... speak now`
            : disabled ? "Waiting for report..." : "Tap to ask a question"}
        </p>
        {transcript && (
          <p style={{
            margin: "8px 0 0", fontSize: "13px",
            color: "rgba(255,255,255,0.7)",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "8px", padding: "8px 12px",
            maxWidth: "300px", textAlign: "center",
          }}>
            "{transcript}"
          </p>
        )}
      </div>

      <style>{`
        @keyframes ripple {
          0%   { opacity: 1; transform: scale(0.8); }
          100% { opacity: 0; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}