import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        base:    "#0a0a0f",
        surface: "#111118",
        border:  "#1e1e2e",
        muted:   "#64748b",
        indigo:  "#6366f1",
        violet:  "#818cf8",
        emerald: "#10b981",
        amber:   "#f59e0b",
        danger:  "#ef4444",
        cyan:    "#06b6d4",
      },
    },
  },
  plugins: [],
};
export default config;