import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Afconomy brand — flat-face enterprise coral & platinum aesthetic
        brand: {
          50: "#ffe4e1",    // Misty Rose — soft active tint
          100: "#ffd1cc",
          200: "#ffb3ad",
          300: "#ff968f",
          400: "#ff7f7f",   // Coral Salmon — logo highlight
          500: "#f08080",   // Light Coral — primary logo accent
          600: "#c94a4a",   // Deep Coral — WCAG AA text/button contrast
          700: "#a83838",
          800: "#872b2b",
          900: "#6b2121",
        },
        finance: {
          up: "#10b981",     // stock up / positive
          down: "#dc2626",   // stock down / negative
          neutral: "#6b7280",
          gold: "#d4a017",   // commodities / premium
        },
        surface: {
          0: "#ffffff",
          50: "#f0f8ff",     // Alice Blue — enterprise canvas
          100: "#f6f8fa",
          200: "#e5e4e2",    // Platinum — crisp 1px hairline borders
          300: "#d4d3d0",
        },
        ink: {
          900: "#0f1419",
          800: "#1a1f2e",
          700: "#2d3748",
          600: "#4a5568",
          500: "#718096",
          400: "#a0aec0",
          300: "#cbd5e0",
        },
        breaking: "#dc2626",
        live: "#ef4444",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        ticker: ["0.6875rem", { lineHeight: "1rem" }],
        caption: ["0.75rem", { lineHeight: "1rem" }],
      },
      animation: {
        "ticker-scroll": "ticker-scroll 60s linear infinite",
        "pulse-live": "pulse-live 2s ease-in-out infinite",
        "slide-in": "slide-in 0.3s ease-out",
        "fade-in": "fade-in 0.2s ease-out",
      },
      keyframes: {
        "ticker-scroll": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-live": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "slide-in": {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
