import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App";

// ─── Speech Synthesis Voice Preload ─────────────────────────────────────────
// Browsers load voices asynchronously. Trigger early so voices are
// ready by the time the user opens the Voice page.
if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

// ─── Global Unhandled Promise Rejection Handler ──────────────────────────────
// Prevents raw Gemini fetch errors from spamming the console.
window.addEventListener("unhandledrejection", (event) => {
  if (
    event.reason?.message?.includes("fetch") ||
    event.reason?.message?.includes("NetworkError")
  ) {
    console.warn("[Medivue AI] Network request failed:", event.reason?.message);
    event.preventDefault();
  }
});

// ─── Mount ───────────────────────────────────────────────────────────────────
const container = document.getElementById("root");

if (!container) {
  throw new Error(
    "[Medivue AI] #root element not found in index.html. Check your public/index.html."
  );
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);