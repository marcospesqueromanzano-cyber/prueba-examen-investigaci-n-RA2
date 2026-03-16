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
        gaming: {
          bg:        "#0A0A0F",
          surface:   "#12121A",
          card:      "#1A1A2E",
          border:    "#2A2A3E",
          primary:   "#00F0FF",
          secondary: "#A855F7",
          accent:    "#FFD700",
          success:   "#10B981",
          danger:    "#EF4444",
          text:      "#E2E8F0",
          muted:     "#64748B",
        },
      },
      fontFamily: {
        gaming: ["Orbitron", "sans-serif"],
        body:   ["Exo 2", "sans-serif"],
      },
      boxShadow: {
        "glow-primary":   "0 0 20px rgba(0, 240, 255, 0.3)",
        "glow-secondary": "0 0 20px rgba(168, 85, 247, 0.3)",
        "glow-accent":    "0 0 20px rgba(255, 215, 0, 0.3)",
        "glow-success":   "0 0 20px rgba(16, 185, 129, 0.3)",
        "glow-danger":    "0 0 20px rgba(239, 68, 68, 0.3)",
      },
      backgroundImage: {
        "gaming-gradient": "linear-gradient(135deg, #0A0A0F 0%, #12121A 100%)",
        "xp-gradient":     "linear-gradient(90deg, #00F0FF 0%, #A855F7 100%)",
        "card-gradient":   "linear-gradient(135deg, rgba(26,26,46,0.8) 0%, rgba(18,18,26,0.9) 100%)",
      },
      animation: {
        "glow-pulse":    "glow-pulse 2s ease-in-out infinite",
        "shimmer":       "shimmer 2.5s infinite",
        "float":         "float 3s ease-in-out infinite",
        "level-up":      "level-up 0.6s ease-out",
        "xp-gain":       "xp-gain 0.8s ease-out",
        "streak-fire":   "streak-fire 1s ease-in-out infinite",
        "slide-up":      "slide-up 0.3s ease-out",
        "scale-in":      "scale-in 0.2s ease-out",
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0, 240, 255, 0.2)" },
          "50%":      { boxShadow: "0 0 30px rgba(0, 240, 255, 0.5)" },
        },
        "shimmer": {
          "0%":   { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(-6px)" },
        },
        "level-up": {
          "0%":   { transform: "scale(0.5)", opacity: "0" },
          "70%":  { transform: "scale(1.1)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "xp-gain": {
          "0%":   { transform: "translateY(0)", opacity: "1" },
          "100%": { transform: "translateY(-40px)", opacity: "0" },
        },
        "streak-fire": {
          "0%, 100%": { transform: "scale(1)" },
          "50%":      { transform: "scale(1.15)" },
        },
        "slide-up": {
          "0%":   { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "scale-in": {
          "0%":   { transform: "scale(0.9)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      clipPath: {
        "sci-fi": "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
      },
    },
  },
  plugins: [],
};

export default config;
