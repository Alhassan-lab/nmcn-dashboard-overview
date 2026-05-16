import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,js,jsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1440px" },
    },
    extend: {
      colors: {
        canvas: {
          DEFAULT: "hsl(220 22% 98%)",
          dark: "hsl(220 18% 9%)",
        },
        surface: {
          DEFAULT: "hsl(0 0% 100%)",
          dark: "hsl(220 18% 12%)",
          muted: "hsl(220 18% 96%)",
          mutedDark: "hsl(220 14% 16%)",
        },
        border: {
          DEFAULT: "hsl(220 14% 91%)",
          dark: "hsl(220 14% 22%)",
        },
        ink: {
          DEFAULT: "hsl(220 24% 14%)",
          dark: "hsl(220 14% 96%)",
          muted: "hsl(220 10% 46%)",
          mutedDark: "hsl(220 10% 65%)",
        },
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
        },
        accent: {
          50: "#eff6ff",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
        },
        warn: { 500: "#f59e0b", 600: "#d97706" },
        danger: { 500: "#ef4444", 600: "#dc2626" },
        ok: { 500: "#10b981", 600: "#059669" },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        card: "0 1px 0 hsl(220 14% 91%), 0 1px 2px rgba(15, 23, 42, 0.04)",
        cardDark: "0 1px 0 hsl(220 14% 22%), 0 1px 2px rgba(0,0,0,0.4)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
    },
  },
  plugins: [],
};

export default config;
