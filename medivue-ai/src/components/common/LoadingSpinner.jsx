export default function LoadingSpinner({ size = "md", text = "", fullScreen = false }) {
  const sizes = {
    sm: { ring: 24, stroke: 3 },
    md: { ring: 40, stroke: 4 },
    lg: { ring: 64, stroke: 5 },
  };
  const { ring, stroke } = sizes[size] || sizes.md;

  const spinner = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
      <div style={{ position: "relative", width: ring, height: ring }}>
        {/* Outer glow ring */}
        <svg
          width={ring} height={ring}
          style={{ position: "absolute", top: 0, left: 0, animation: "spinnerRotate 1.4s linear infinite" }}
        >
          <circle
            cx={ring / 2} cy={ring / 2} r={ring / 2 - stroke}
            fill="none"
            stroke="url(#spinnerGrad)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${(ring - stroke * 2) * Math.PI * 0.75} ${(ring - stroke * 2) * Math.PI * 0.25}`}
          />
          <defs>
            <linearGradient id="spinnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d4aa" />
              <stop offset="100%" stopColor="#0077ff" />
            </linearGradient>
          </defs>
        </svg>
        {/* Track ring */}
        <svg width={ring} height={ring} style={{ position: "absolute", top: 0, left: 0 }}>
          <circle
            cx={ring / 2} cy={ring / 2} r={ring / 2 - stroke}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
          />
        </svg>
      </div>
      {text && (
        <p style={{
          color: "rgba(255,255,255,0.45)",
          fontSize: size === "sm" ? "11px" : "13px",
          fontFamily: "'DM Sans', sans-serif",
          margin: 0,
          animation: "spinnerFade 1.4s ease-in-out infinite",
        }}>
          {text}
        </p>
      )}
      <style>{`
        @keyframes spinnerRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spinnerFade { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.9; } }
      `}</style>
    </div>
  );

  if (fullScreen) return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(6,15,30,0.85)",
      backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 999,
    }}>
      {spinner}
    </div>
  );

  return spinner;
}