import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          50: "#effcf9",
          100: "#c9f6ec",
          200: "#94ecda",
          300: "#57dbc4",
          400: "#27c2ab",
          500: "#0ea592",
          600: "#088577",
          700: "#0b6a60",
          800: "#0e554e",
          900: "#104741",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 16px rgba(16, 24, 40, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
