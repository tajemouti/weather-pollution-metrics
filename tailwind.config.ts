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
        alpine: {
          canvas: "#F4F8FB",
          mist: "#E8F2F9",
          ink: "#0F1E2E",
          sky: "#0284C7",
          deep: "#0369A1",
          maple: "#DC2626",
        },
        aurora: {
          night: "#06111E",
          teal: "#2DD4BF",
          violet: "#818CF8",
          ice: "#38BDF8",
        },
      },
    },
  },
  plugins: [],
};

export default config;
