import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cockpit: {
          bg: "#0a0e1a",
          panel: "#0f1629",
          border: "#1e2d4a",
          green: "#00ff88",
          amber: "#ffb700",
          blue: "#1e90ff",
          red: "#ff4444",
          muted: "#4a5568",
        },
      },
      animation: {
        "pulse-red": "pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow-green": "glowGreen 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glowGreen: {
          "0%": { boxShadow: "0 0 5px #00ff88" },
          "100%": { boxShadow: "0 0 20px #00ff88, 0 0 40px #00ff8844" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
