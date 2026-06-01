export default function LanguageToggle({ language, onChange }) {
  const langs = [
    { code: "en", label: "English", flag: "🇬🇧", speechCode: "en-IN" },
    { code: "ta", label: "தமிழ்", flag: "🇮🇳", speechCode: "ta-IN" },
  ];

  return (
    <div style={{
      display: "inline-flex",
      background: "rgba(255,255,255,0.05)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "12px",
      padding: "4px",
      gap: "4px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {langs.map(lang => (
        <button
          key={lang.code}
          onClick={() => onChange(lang)}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            padding: "8px 16px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: language === lang.code ? "600" : "400",
            color: language === lang.code ? "#00d4aa" : "rgba(255,255,255,0.5)",
            background: language === lang.code
              ? "rgba(0,212,170,0.12)"
              : "transparent",
            transition: "all 0.2s",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <span>{lang.flag}</span>
          <span>{lang.label}</span>
        </button>
      ))}
    </div>
  );
}