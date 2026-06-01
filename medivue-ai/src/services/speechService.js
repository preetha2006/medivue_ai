// ─── Speech Synthesis (Text → Speech) ───────────────────────────────────────

let currentUtterance = null;

/**
 * Waits until voices are loaded (they load async on first call).
 * Resolves with the voices array.
 */
function waitForVoices() {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }
    // Voices not ready yet — wait for the event
    window.speechSynthesis.onvoiceschanged = () => {
      resolve(window.speechSynthesis.getVoices());
    };
    // Safety timeout: resolve with whatever is available after 2s
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 2000);
  });
}

/**
 * Speaks the given text using the browser's Speech Synthesis API.
 * @param {string}   text     - Text to speak
 * @param {string}   lang     - BCP-47 language code e.g. "en-IN" | "ta-IN"
 * @param {Function} onStart  - Called when speech starts
 * @param {Function} onEnd    - Called when speech ends
 * @param {Function} onError  - Called on error
 */
export async function speak(text, lang = "en-IN", { onStart, onEnd, onError } = {}) {
  if (!isSynthesisSupported()) {
    onError?.("Speech synthesis not supported in this browser.");
    return;
  }
  if (!text?.trim()) return;

  // Cancel any ongoing speech first
  stopSpeaking();

  const utter = new SpeechSynthesisUtterance(text.trim());
  utter.lang   = lang;
  utter.rate   = lang.startsWith("ta") ? 0.85 : 0.92;
  utter.pitch  = 1.0;
  utter.volume = 1.0;

  // Wait for voices to load, THEN pick the best one
  const voices = await waitForVoices();
  const voice = getBestVoiceFromList(voices, lang);
  if (voice) utter.voice = voice;

  utter.onstart = () => onStart?.();
  utter.onend   = () => { currentUtterance = null; onEnd?.(); };
  utter.onerror = (e) => { currentUtterance = null; onError?.(e.error); };

  currentUtterance = utter;
  window.speechSynthesis.speak(utter);
}

/**
 * Pauses ongoing speech.
 */
export function pauseSpeaking() {
  if (window.speechSynthesis?.speaking) {
    window.speechSynthesis.pause();
  }
}

/**
 * Resumes paused speech.
 */
export function resumeSpeaking() {
  if (window.speechSynthesis?.paused) {
    window.speechSynthesis.resume();
  }
}

/**
 * Stops and cancels all ongoing speech.
 */
export function stopSpeaking() {
  window.speechSynthesis?.cancel();
  currentUtterance = null;
}

/**
 * Returns true if speech synthesis is currently active.
 */
export function isSpeaking() {
  return window.speechSynthesis?.speaking || false;
}

/**
 * Returns true if speech synthesis is paused.
 */
export function isPaused() {
  return window.speechSynthesis?.paused || false;
}

/**
 * Returns true if browser supports speech synthesis.
 */
export function isSynthesisSupported() {
  return "speechSynthesis" in window;
}

/**
 * Returns all available voices from the browser.
 */
export function getAvailableVoices() {
  return window.speechSynthesis?.getVoices() || [];
}

/**
 * Returns voices filtered by language prefix.
 * e.g. getLangVoices("en") returns all English voices
 */
export function getLangVoices(langPrefix) {
  return getAvailableVoices().filter(v => v.lang.startsWith(langPrefix));
}

/**
 * Internal: picks best voice from an already-loaded voices array.
 */
function getBestVoiceFromList(voices, lang) {
  if (!voices.length) return null;

  // 1. Exact match  e.g. "ta-IN"
  const exact = voices.find(v => v.lang === lang);
  if (exact) return exact;

  // 2. Prefix match  e.g. "ta"
  const prefix = lang.split("-")[0];
  const prefixMatch = voices.find(v => v.lang.startsWith(prefix));
  if (prefixMatch) return prefixMatch;

  // 3. Fallback: any English voice (only for non-Tamil)
  if (!lang.startsWith("ta")) {
    return voices.find(v => v.lang.startsWith("en")) || null;
  }

  // For Tamil: return null rather than speaking in wrong language
  return null;
}

/**
 * Finds the best available voice for a given BCP-47 language code.
 * Prefers exact match, falls back to language prefix match.
 */
export function getBestVoice(lang) {
  const voices = getAvailableVoices();
  return getBestVoiceFromList(voices, lang);
}

// ─── Speech Recognition (Speech → Text) ─────────────────────────────────────

/**
 * Returns true if browser supports Speech Recognition.
 */
export function isRecognitionSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Creates and returns a SpeechRecognition instance configured for the given language.
 * @param {string}   lang         - BCP-47 language code e.g. "en-IN" | "ta-IN"
 * @param {Function} onResult     - Called with (finalTranscript, interimTranscript)
 * @param {Function} onEnd        - Called when recognition ends
 * @param {Function} onError      - Called with error string
 */
export function createRecognition(lang = "en-IN", { onResult, onEnd, onError } = {}) {
  if (!isRecognitionSupported()) {
    onError?.("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
    return null;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SR();

  recognition.lang            = lang;
  recognition.continuous      = false;
  recognition.interimResults  = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let interim = "";
    let final   = "";
    for (const result of event.results) {
      if (result.isFinal) final   += result[0].transcript;
      else                interim += result[0].transcript;
    }
    onResult?.(final, interim);
  };

  recognition.onend   = () => onEnd?.();
  recognition.onerror = (e) => {
    const messages = {
      "no-speech":           "No speech detected. Please try again.",
      "audio-capture":       "Microphone not accessible. Check browser permissions.",
      "not-allowed":         "Microphone permission denied. Please allow microphone access.",
      "network":             "Network error during speech recognition.",
      "aborted":             "Speech recognition was stopped.",
      "service-not-allowed": "Speech service not available in this browser.",
    };
    onError?.(messages[e.error] || `Speech error: ${e.error}`);
  };

  return recognition;
}

// ─── Utility ─────────────────────────────────────────────────────────────────

/**
 * Returns a formatted list of supported languages for the UI.
 */
export function getSupportedLanguages() {
  return [
    { code: "en", bcp47: "en-IN", label: "English", flag: "🇬🇧" },
    { code: "ta", bcp47: "ta-IN", label: "தமிழ்",   flag: "🇮🇳" },
  ];
}