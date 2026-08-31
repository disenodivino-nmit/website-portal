/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Primary (Turquoise)
        "primary": "#5ff3e8",
        "on-primary": "#003734",
        "primary-container": "#39d6cc",
        "on-primary-container": "#005954",
        "primary-fixed": "#66f8ee",
        "primary-fixed-dim": "#41dcd1",
        "on-primary-fixed": "#00201e",
        "on-primary-fixed-variant": "#00504c",
        "inverse-primary": "#006a65",
        // Secondary (Purple)
        "secondary": "#d2bbff",
        "on-secondary": "#3f008e",
        "secondary-container": "#6001d1",
        "on-secondary-container": "#c9aeff",
        "secondary-fixed": "#eaddff",
        "secondary-fixed-dim": "#d2bbff",
        "on-secondary-fixed": "#25005a",
        "on-secondary-fixed-variant": "#5a00c6",
        // Tertiary (Orange/Amber)
        "tertiary": "#ffd6ad",
        "on-tertiary": "#482900",
        "tertiary-container": "#ffb156",
        "on-tertiary-container": "#734400",
        "tertiary-fixed": "#ffdcbb",
        "tertiary-fixed-dim": "#ffb869",
        "on-tertiary-fixed": "#2b1700",
        "on-tertiary-fixed-variant": "#673d00",
        // Surface
        "surface": "#0e1514",
        "surface-dim": "#0e1514",
        "surface-bright": "#343b3a",
        "surface-container-lowest": "#090f0f",
        "surface-container-low": "#161d1c",
        "surface-container": "#1a2120",
        "surface-container-high": "#242b2a",
        "surface-container-highest": "#2f3635",
        "surface-variant": "#2f3635",
        "surface-tint": "#41dcd1",
        "on-surface": "#dde4e2",
        "on-surface-variant": "#bbcac7",
        "inverse-surface": "#dde4e2",
        "inverse-on-surface": "#2b3231",
        // Background
        "background": "#0e1514",
        "on-background": "#dde4e2",
        // Outline
        "outline": "#859491",
        "outline-variant": "#3c4948",
        // Error
        "error": "#ffb4ab",
        "on-error": "#690005",
        "error-container": "#93000a",
        "on-error-container": "#ffdad6",
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "full": "9999px",
      },
      spacing: {
        "margin-mobile": "20px",
        "container-max": "1280px",
        "margin-desktop": "64px",
        "gutter": "24px",
        "unit": "8px",
      },
      fontFamily: {
        "display": ["Bricolage Grotesque", "sans-serif"],
        "headline": ["Bricolage Grotesque", "sans-serif"],
        "body": ["Geist", "sans-serif"],
        "label": ["Geist", "sans-serif"],
        "sans": ["Geist", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["84px", { lineHeight: "90%", letterSpacing: "-0.04em", fontWeight: "800" }],
        "display-lg": ["64px", { lineHeight: "100%", letterSpacing: "-0.02em", fontWeight: "800" }],
        "headline-md": ["32px", { lineHeight: "120%", fontWeight: "700" }],
        "body-lg": ["18px", { lineHeight: "160%", fontWeight: "400" }],
        "body-md": ["16px", { lineHeight: "160%", fontWeight: "400" }],
        "label-caps": ["12px", { lineHeight: "100%", letterSpacing: "0.1em", fontWeight: "700" }],
      },
      backgroundImage: {
        "glow-turquoise": "radial-gradient(ellipse at center, rgba(95,243,232,0.15) 0%, transparent 70%)",
        "glow-purple": "radial-gradient(ellipse at center, rgba(124,58,237,0.15) 0%, transparent 70%)",
      },
      boxShadow: {
        "glow-primary": "0 0 40px rgba(95,243,232,0.3)",
        "glow-secondary": "0 0 40px rgba(210,187,255,0.3)",
        "glow-sm": "0 0 20px rgba(95,243,232,0.2)",
        "card": "0 8px 32px rgba(0,0,0,0.4)",
      },
      backdropBlur: {
        "xs": "4px",
        "glass": "20px",
        "glass-lg": "24px",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3s ease-in-out infinite",
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
}
