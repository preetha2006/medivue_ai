import { Link } from "react-router-dom";
import { Activity, Upload, Brain, Mic, TrendingUp, Shield, ChevronRight, Zap, Globe } from "lucide-react";

const features = [
  { icon: <Upload size={22} />, title: "Smart Report Upload", desc: "Upload any blood test or lab report in PDF or image format." },
  { icon: <Brain size={22} />, title: "AI Analysis", desc: "Gemini AI reads and interprets your medical data instantly." },
  { icon: <Zap size={22} />, title: "Abnormality Detection", desc: "Critical values are flagged automatically with color-coded alerts." },
  { icon: <Globe size={22} />, title: "Tamil & English", desc: "Ask questions and get explanations in your preferred language." },
  { icon: <Mic size={22} />, title: "Voice Interaction", desc: "Speak your questions, hear the answers — hands-free." },
  { icon: <TrendingUp size={22} />, title: "Health Trends", desc: "Track how your health indicators change over multiple reports." },
];

const stats = [
  { value: "100+", label: "Biomarkers Supported" },
  { value: "2", label: "Languages (EN + தமிழ்)" },
  { value: "95%", label: "Accuracy on Digital PDFs" },
  { value: "0s", label: "Training Data Needed" },
];

export default function HomePage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#060f1e",
      fontFamily: "'DM Sans', sans-serif",
      overflowX: "hidden",
    }}>
      {/* Hero */}
      <section style={{
        position: "relative",
        padding: "80px 24px 100px",
        textAlign: "center",
        overflow: "hidden",
      }}>
        {/* Background glow */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: "600px", height: "400px",
          background: "radial-gradient(ellipse, rgba(0,212,170,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", top: "30%", left: "20%",
          width: "300px", height: "300px",
          background: "radial-gradient(ellipse, rgba(0,119,255,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* Badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          background: "rgba(0,212,170,0.08)",
          border: "1px solid rgba(0,212,170,0.2)",
          borderRadius: "20px", padding: "6px 16px",
          fontSize: "12px", color: "#00d4aa",
          fontWeight: "600", letterSpacing: "0.5px",
          marginBottom: "28px",
          animation: "fadeInDown 0.6s ease",
        }}>
          <Activity size={12} />
          AI-POWERED MEDICAL REPORT ANALYZER
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: "clamp(36px, 6vw, 72px)",
          fontWeight: "800",
          fontFamily: "'Syne', sans-serif",
          color: "#fff",
          lineHeight: "1.1",
          margin: "0 auto 24px",
          maxWidth: "800px",
          animation: "fadeInUp 0.7s ease",
        }}>
          Understand Your{" "}
          <span style={{
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Medical Reports
          </span>
          <br />Like Never Before
        </h1>

        <p style={{
          fontSize: "18px",
          color: "rgba(255,255,255,0.5)",
          maxWidth: "560px",
          margin: "0 auto 40px",
          lineHeight: "1.7",
          animation: "fadeInUp 0.8s ease",
        }}>
          Upload your blood test or lab report. Our AI explains every value in plain English or Tamil — no medical degree required.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: "flex", gap: "14px", justifyContent: "center",
          flexWrap: "wrap",
          animation: "fadeInUp 0.9s ease",
        }}>
          <Link to="/dashboard" style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            color: "#fff", textDecoration: "none",
            padding: "14px 28px", borderRadius: "12px",
            fontSize: "15px", fontWeight: "600",
            fontFamily: "'Syne', sans-serif",
            boxShadow: "0 8px 32px rgba(0,212,170,0.25)",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,212,170,0.35)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,212,170,0.25)"; }}
          >
            <Upload size={16} /> Analyze My Report
          </Link>
          <Link to="/voice" style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.8)", textDecoration: "none",
            padding: "14px 28px", borderRadius: "12px",
            fontSize: "15px", fontWeight: "500",
            transition: "background 0.2s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
          >
            <Mic size={16} /> Try Voice Mode
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        padding: "0 24px 80px",
        maxWidth: "1000px",
        margin: "0 auto",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
        }}>
          {stats.map((stat, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "14px",
              padding: "24px 20px",
              textAlign: "center",
            }}>
              <p style={{
                margin: "0 0 4px",
                fontSize: "32px", fontWeight: "800",
                fontFamily: "'Syne', sans-serif",
                background: "linear-gradient(135deg, #00d4aa, #0077ff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                {stat.value}
              </p>
              <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: "0 24px 80px",
        maxWidth: "1000px",
        margin: "0 auto",
      }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h2 style={{
            color: "#fff", fontSize: "32px", fontWeight: "700",
            fontFamily: "'Syne', sans-serif", margin: "0 0 12px",
          }}>
            Everything you need
          </h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "15px", margin: 0 }}>
            Built for patients, not doctors
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "16px",
        }}>
          {features.map((f, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "14px",
              padding: "24px",
              transition: "border-color 0.2s, background 0.2s",
              cursor: "default",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,212,170,0.2)"; e.currentTarget.style.background = "rgba(0,212,170,0.04)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
            >
              <div style={{
                width: "44px", height: "44px",
                background: "linear-gradient(135deg, rgba(0,212,170,0.15), rgba(0,119,255,0.15))",
                border: "1px solid rgba(0,212,170,0.2)",
                borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#00d4aa", marginBottom: "14px",
              }}>
                {f.icon}
              </div>
              <h3 style={{
                color: "#fff", fontSize: "15px", fontWeight: "600",
                margin: "0 0 8px", fontFamily: "'Syne', sans-serif",
              }}>
                {f.title}
              </h3>
              <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ padding: "0 24px 80px", maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(0,212,170,0.1), rgba(0,119,255,0.1))",
          border: "1px solid rgba(0,212,170,0.2)",
          borderRadius: "20px",
          padding: "40px",
          textAlign: "center",
        }}>
          <Shield size={32} color="#00d4aa" style={{ marginBottom: "16px" }} />
          <h3 style={{
            color: "#fff", fontSize: "24px", fontWeight: "700",
            fontFamily: "'Syne', sans-serif", margin: "0 0 12px",
          }}>
            Your data stays private
          </h3>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px", margin: "0 0 24px", lineHeight: "1.6" }}>
            Reports are processed in real-time and never stored on our servers.<br />
            This tool is for educational purposes — always consult your doctor.
          </p>
          <Link to="/dashboard" style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "linear-gradient(135deg, #00d4aa, #0077ff)",
            color: "#fff", textDecoration: "none",
            padding: "12px 24px", borderRadius: "10px",
            fontSize: "14px", fontWeight: "600",
            fontFamily: "'Syne', sans-serif",
          }}>
            Get Started <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}