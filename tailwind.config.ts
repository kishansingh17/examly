import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: {
        "2xl": "1080px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        "surface-elevated": "var(--surface-elevated)",
        foreground: "var(--foreground)",
        "muted-foreground": "var(--muted-foreground)",
        border: "var(--border)",
        "border-subtle": "var(--border-subtle)",
        accent: {
          DEFAULT: "#0071E3",
          hover: "#0077ED",
          active: "#0062C4",
          foreground: "#FFFFFF",
          tint: "var(--accent-tint)",
        },
        card: {
          DEFAULT: "var(--surface-elevated)",
          foreground: "var(--foreground)",
        },
        popover: {
          DEFAULT: "var(--surface-elevated)",
          foreground: "var(--foreground)",
        },
        primary: {
          DEFAULT: "#0071E3",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "var(--surface)",
          foreground: "var(--foreground)",
        },
        muted: {
          DEFAULT: "var(--surface)",
          foreground: "var(--muted-foreground)",
        },
        input: "var(--border)",
        ring: "#0071E3",
      },
      borderRadius: {
        card: "12px",
        control: "8px",
        pill: "9999px",
      },
      maxWidth: {
        content: "1080px",
        reading: "720px",
      },
      transitionTimingFunction: {
        calm: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        "fade-in": "fade-in 200ms cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
