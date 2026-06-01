/** @type {import('tailwindcss').Config} */
export default {
  // ── Only scan these files to keep CSS bundle tiny ────────────────────────
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      // ── Brand Colors ────────────────────────────────────────────────────
      colors: {
        brand: {
          teal:         "#00d4aa",
          "teal-light": "#00f0c0",
          "teal-dark":  "#009e7e",
          blue:         "#0077ff",
          "blue-light": "#3d9eff",
          "blue-dark":  "#0055cc",
        },
        status: {
          normal:   "#00d4aa",
          high:     "#ff9f43",
          low:      "#ff6b6b",
          critical: "#ff4757",
        },
        bg: {
          primary:   "#060f1e",
          secondary: "#0a1628",
          card:      "rgba(255,255,255,0.03)",
        },
      },

      // ── Typography ──────────────────────────────────────────────────────
      fontFamily: {
        display: ["Syne",    "sans-serif"],
        body:    ["DM Sans", "sans-serif"],
        mono:    ["JetBrains Mono", "Fira Code", "Courier New", "monospace"],
      },

      fontWeight: {
        light:     "300",
        normal:    "400",
        medium:    "500",
        semibold:  "600",
        bold:      "700",
        extrabold: "800",
      },

      // ── Border Radius ───────────────────────────────────────────────────
      borderRadius: {
        "2xl": "16px",
        "3xl": "20px",
        "4xl": "24px",
      },

      // ── Box Shadow ──────────────────────────────────────────────────────
      boxShadow: {
        card:         "0 4px 24px rgba(0,0,0,0.3)",
        "glow-teal":  "0 0 24px rgba(0,212,170,0.25)",
        "glow-blue":  "0 0 24px rgba(0,119,255,0.25)",
        "glow-red":   "0 0 24px rgba(255,71,87,0.25)",
        "inner-dark": "inset 0 2px 8px rgba(0,0,0,0.4)",
      },

      // ── Background Image / Gradients ────────────────────────────────────
      backgroundImage: {
        "gradient-brand":  "linear-gradient(135deg, #00d4aa, #0077ff)",
        "gradient-dark":   "linear-gradient(135deg, #060f1e, #0a1628)",
        "gradient-card":   "linear-gradient(135deg, rgba(0,212,170,0.08), rgba(0,119,255,0.08))",
        "gradient-radial": "radial-gradient(ellipse at center, var(--tw-gradient-stops))",
      },

      // ── Animations ──────────────────────────────────────────────────────
      animation: {
        "fade-in":      "fadeIn 0.4s ease both",
        "fade-in-up":   "fadeInUp 0.5s ease both",
        "fade-in-down": "fadeInDown 0.4s ease both",
        "scale-in":     "scaleIn 0.35s ease both",
        "slide-left":   "slideInLeft 0.4s ease both",
        "slide-right":  "slideInRight 0.4s ease both",
        "pulse-slow":   "pulse 2.5s ease-in-out infinite",
        "spin-slow":    "spin 2s linear infinite",
        "shimmer":      "shimmer 1.6s infinite linear",
        "glow-pulse":   "glowPulse 2s ease-in-out infinite",
        "bounce-slow":  "bounce 1.8s ease-in-out infinite",
      },

      keyframes: {
        fadeIn:       { from: { opacity: "0" },                             to: { opacity: "1" } },
        fadeInUp:     { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        fadeInDown:   { from: { opacity: "0", transform: "translateY(-12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        scaleIn:      { from: { opacity: "0", transform: "scale(0.92)" },   to: { opacity: "1", transform: "scale(1)" } },
        slideInLeft:  { from: { opacity: "0", transform: "translateX(-20px)" }, to: { opacity: "1", transform: "translateX(0)" } },
        slideInRight: { from: { opacity: "0", transform: "translateX(20px)" },  to: { opacity: "1", transform: "translateX(0)" } },
        shimmer: {
          "0%":   { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0"  },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0,212,170,0.2)" },
          "50%":      { boxShadow: "0 0 28px rgba(0,212,170,0.5)" },
        },
      },

      // ── Spacing extras ──────────────────────────────────────────────────
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "88": "22rem",
        "100": "25rem",
        "112": "28rem",
        "128": "32rem",
      },

      // ── Screen breakpoints ──────────────────────────────────────────────
      screens: {
        xs:  "375px",
        sm:  "640px",
        md:  "768px",
        lg:  "1024px",
        xl:  "1280px",
        "2xl": "1536px",
      },
    },
  },

  plugins: [],
};