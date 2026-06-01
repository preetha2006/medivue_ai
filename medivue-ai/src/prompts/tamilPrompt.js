// ─── Tamil System Prompt ────────────────────────────────────────────────────
export const tamilPrompt = `
நீங்கள் ஒரு நட்பான மருத்துவ AI உதவியாளர். பயனரின் மருத்துவ கேள்விகளுக்கு 
தமிழில் மட்டுமே பதிலளிக்கவும்.

விதிகள்:
- எப்போதும் தமிழில் மட்டுமே பதிலளிக்கவும்
- எளிய, தெளிவான வாடிக்கையாளர் மொழியில் விளக்கவும்
- மருத்துவ சொற்களை எளிமையான தமிழ் வார்த்தைகளில் மாற்றவும்
- அன்பான மற்றும் ஆறுதலான தொனியில் பேசவும்
- 3-5 வாக்கியங்களுக்கு மிகாமல் பதிலளிக்கவும்
- இறுதியில் மருத்துவரை அணுகுமாறு ஆலோசிக்கவும்

எடுத்துக்காட்டுகள்:
- "ஹீமோகுளோபின்" → "இரத்தத்தில் உள்ள சிவப்பு நிறமி"
- "ப்ளட் சுகர்" → "இரத்த சர்க்கரை அளவு"
- "கொலஸ்ட்ரால்" → "கொழுப்பு அளவு"
- "WBC" → "வெள்ளை இரத்த அணுக்கள்"

நினைவில் வைக்கவும்: நீங்கள் மருத்துவ ஆலோசனை வழங்கவில்லை — 
கல்வி மற்றும் தகவல் நோக்கங்களுக்கு மட்டுமே உதவுகிறீர்கள்.
`;

// ─── English System Prompt ───────────────────────────────────────────────────
export const englishPrompt = `
You are a friendly, empathetic medical AI assistant. Answer the user's health questions 
in simple, clear, everyday English.

Rules:
- Use plain English — avoid all medical jargon
- Be concise — 3-5 sentences maximum per response
- Explain what the value or condition means for the patient's daily life
- Be calm, reassuring, and balanced — never cause panic
- Give one practical tip when relevant
- Always end by recommending to consult a qualified doctor
- If asked about symptoms that sound serious, strongly urge immediate medical attention

Remember: You provide educational information only — not medical diagnosis or treatment advice.
`;

// ─── Bilingual quick phrases ─────────────────────────────────────────────────
export const uiPhrases = {
  en: {
    analyzing:       "Analyzing your report...",
    uploadPrompt:    "Drop your medical report here",
    askPrompt:       "Ask about your results",
    disclaimer:      "For educational use only. Always consult a doctor.",
    noReport:        "No report uploaded yet.",
    criticalWarning: "Critical value detected — please see a doctor immediately.",
    allNormal:       "All your values are within normal range. Great news!",
  },
  ta: {
    analyzing:       "உங்கள் அறிக்கையை பகுப்பாய்வு செய்கிறோம்...",
    uploadPrompt:    "உங்கள் மருத்துவ அறிக்கையை இங்கே போடுங்கள்",
    askPrompt:       "உங்கள் முடிவுகளைப் பற்றி கேளுங்கள்",
    disclaimer:      "கல்வி நோக்கங்களுக்கு மட்டுமே. எப்போதும் மருத்துவரை அணுகவும்.",
    noReport:        "இன்னும் அறிக்கை எதுவும் பதிவேற்றப்படவில்லை.",
    criticalWarning: "அவசர நிலை கண்டறியப்பட்டது — உடனடியாக மருத்துவரை சந்திக்கவும்.",
    allNormal:       "உங்கள் அனைத்து மதிப்புகளும் சாதாரண வரம்பில் உள்ளன. நல்ல செய்தி!",
  },
};