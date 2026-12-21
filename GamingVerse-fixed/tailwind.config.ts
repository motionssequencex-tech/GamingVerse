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
        charcoal: {
          DEFAULT: "#171717",
          secondary: "#222222",
          card: "#292929",
          border: "#363636",
        },
        yellow: {
          primary: "#FFC928",
          secondary: "#F4B91B",
        },
        cream: {
          DEFAULT: "#FFF2D8",
          dark: "#F5E3C3",
        },
        text: {
          primary: "#FFFFFF",
          secondary: "#A8A8A8",
          dark: "#191919",
        },
        status: {
          success: "#35C98A",
          danger: "#FF5C5C",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 8px 24px rgba(0, 0, 0, 0.35)",
        yellow: "0 4px 16px rgba(255, 201, 40, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
