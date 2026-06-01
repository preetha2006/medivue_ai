import { useEffect, useState } from "react";
import { Brain, Scan, FlaskConical, FileSearch, Sparkles } from "lucide-react";

const steps = [
  { icon: <Scan size={16} />, label: "Reading report...", duration: 1200 },
  { icon: <FileSearch size={16} />, label: "Extracting medical data...", duration: 1500 },
  { icon: <FlaskConical size={16} />, label: "Identifying biomarkers...", duration: 1500 },
  { icon: <Brain size={16} />, label: "AI analyzing values...", duration: 2000 },
  { icon: <Sparkles size={16} />, label: "Generating insights...", duration: 1000 },
];

export default function UploadProgress({ isVisible }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isVisible) { setCurrentStep(0); setProgress(0); return; }
    let stepIndex = 0;
    let prog = 0;
    const interval = setInterval(() => {
      prog += 2;
      setProgress(Math.min(prog, 95));
      if (prog % 20 === 0 && stepIndex < steps.length - 1) {
        stepIndex++;
        setCurrentStep(stepIndex);
      }
      if (prog >= 95) clearInterval(interval);
    }, 80);
    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div style={{
      background: "rgba(6,15,30,0.8)",
      border: "1px solid rgba(0,212,170,0.2)",
      borderRadius: "16px",
      padding: "24px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* Progress bar */}
      <div style={{
        height: "4px",
        background: "rgba(255,255,255,0.08)",
        borderRadius: "4px",
        overflow: "hidden",
        marginBottom: "20px",
      }}>
        <div style={{
          height: "100%",
          width: `${progress}%`,
          background: "linear-gradient(90deg, #00d4aa, #0077ff)",
          borderRadius: "4px",
          transition: "width 0.3s ease",
          boxShadow: "0 0 12px rgba(0,212,170,0.5)",
        }} />
      </div>

      {/* Steps */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {steps.map((step, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: "12px",
            opacity: i <= currentStep ? 1 : 0.25,
            transition: "opacity 0.4s",
          }}>
            <div style={{
              width: "28px", height: "28px",
              borderRadius: "8px",
              background: i < currentStep
                ? "rgba(0,212,170,0.2)"
                : i === currentStep
                  ? "rgba(0,119,255,0.2)"
                  : "rgba(255,255,255,0.04)",
              border: `1px solid ${i < currentStep ? "rgba(0,212,170,0.4)" : i === currentStep ? "rgba(0,119,255,0.4)" : "rgba(255,255,255,0.08)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: i < currentStep ? "#00d4aa" : i === currentStep ? "#0077ff" : "rgba(255,255,255,0.3)",
              flexShrink: 0,
            }}>
              {step.icon}
            </div>
            <span style={{
              fontSize: "13px",
              color: i === currentStep ? "#fff" : i < currentStep ? "rgba(0,212,170,0.8)" : "rgba(255,255,255,0.3)",
              fontWeight: i === currentStep ? "500" : "400",
            }}>
              {step.label}
            </span>
            {i === currentStep && (
              <div style={{ display: "flex", gap: "3px", marginLeft: "auto" }}>
                {[0,1,2].map(dot => (
                  <div key={dot} style={{
                    width: "4px", height: "4px",
                    borderRadius: "50%",
                    background: "#0077ff",
                    animation: `pulse 1.2s ease-in-out ${dot * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <p style={{
        color: "rgba(255,255,255,0.3)",
        fontSize: "11px",
        textAlign: "center",
        marginTop: "16px",
        marginBottom: 0,
      }}>
        Powered by Gemini AI Vision
      </p>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}