import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-outfit)", "var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        atlas: {
          canvas: "#F6F7F9",
          mist: "#EAF2F8",
          ink: "#0F1E2E",
          sky: "#0284C7",
          deep: "#0369A1",
          terracotta: "#C2410C",
          emerald: "#059669",
        },
        sahara: {
          night: "#071220",
          teal: "#2DD4BF",
          amber: "#F59E0B",
          indigo: "#818CF8",
        },
      },
    },
  },
  plugins: [],
};

export default config;
