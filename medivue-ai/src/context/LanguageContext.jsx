import { createContext, useContext, useState, useCallback } from "react";

const LanguageContext = createContext(null);

export const LANGUAGES = {
  en: {
    code: "en",
    label: "English",
    flag: "🇬🇧",
    speechCode: "en-IN",
    nativeName: "English",
    ui: {
      analyzeBtn:      "Analyze with AI",
      uploadTitle:     "Drop your medical report here",
      uploadSubtitle:  "Supports PDF, PNG, JPG — Blood tests, lab reports",
      voicePrompt:     "Tap to ask a question",
      voiceListening:  "Listening... speak now",
      resultsTitle:    "Analysis Results",
      normalLabel:     "Normal",
      highLabel:       "High",
      lowLabel:        "Low",
      criticalLabel:   "Critical",
      newReport:       "New Report",
      disclaimer:      "For educational purposes only. Always consult a doctor.",
      askPlaceholder:  "Or type your question here...",
      askBtn:          "Ask",
    },
  },
  ta: {
    code: "ta",
    label: "தமிழ்",
    flag: "🇮🇳",
    speechCode: "ta-IN",
    nativeName: "தமிழ்",
    ui: {
      analyzeBtn:      "AI மூலம் பகுப்பாய்வு செய்",
      uploadTitle:     "உங்கள் மருத்துவ அறிக்கையை இங்கே போடுங்கள்",
      uploadSubtitle:  "PDF, PNG, JPG ஆதரிக்கிறது — இரத்த பரிசோதனை, ஆய்வக அறிக்கைகள்",
      voicePrompt:     "கேள்வி கேட்க தொடவும்",
      voiceListening:  "கேட்கிறோம்... பேசுங்கள்",
      resultsTitle:    "பகுப்பாய்வு முடிவுகள்",
      normalLabel:     "சாதாரண",
      highLabel:       "அதிகம்",
      lowLabel:        "குறைவு",
      criticalLabel:   "அவசரநிலை",
      newReport:       "புதிய அறிக்கை",
      disclaimer:      "கல்வி நோக்கங்களுக்கு மட்டுமே. எப்போதும் மருத்துவரை அணுகவும்.",
      askPlaceholder:  "கேள்வி கேளுங்கள்...",
      askBtn:          "கேளுங்கள்",
    },
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem("medivue_language");
    return LANGUAGES[saved] ? saved : "en";
  });

  const setLanguage = useCallback((langCode) => {
    if (LANGUAGES[langCode]) {
      localStorage.setItem("medivue_language", langCode);
      setLanguageState(langCode);
    }
  }, []);

  const t = useCallback((key) => {
    return LANGUAGES[language]?.ui?.[key] || LANGUAGES.en.ui[key] || key;
  }, [language]);

  const currentLang = LANGUAGES[language];

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      currentLang,
      t,
      isEnglish: language === "en",
      isTamil: language === "ta",
      speechCode: currentLang.speechCode,
      availableLanguages: Object.values(LANGUAGES),
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}