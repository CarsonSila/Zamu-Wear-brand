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
        background: "var(--background)",
        foreground: "var(--foreground)",
        zamu: {
          green: {
            950: "#03140E",
            900: "#06231B",
            800: "#0B382C",
            700: "#104E3D",
            600: "#1A6B54",
            500: "#26896C",
            100: "#E3F3EC",
            50: "#F0F8F4",
          },
          gold: {
            900: "#69510C",
            800: "#8C6D14",
            700: "#B08A1E",
            600: "#CCA32B",
            500: "#D4AF37",
            400: "#E2C45F",
            300: "#EED78C",
            200: "#F6EAB9",
            100: "#FAF4DC",
            50: "#FCF9EE",
          },
          charcoal: {
            900: "#121313",
            800: "#1E2020",
            700: "#2B2E2E",
          },
          ivory: "#FAF8F5",
          sand: "#F4EFE6",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 10px 30px -10px rgba(6, 35, 27, 0.3)",
        gold: "0 0 25px rgba(212, 175, 55, 0.25)",
        "gold-lg": "0 0 40px rgba(212, 175, 55, 0.4)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #ECC86B 0%, #D4AF37 50%, #A68020 100%)",
        "gold-shimmer": "linear-gradient(90deg, #D4AF37 0%, #FFF2B2 50%, #D4AF37 100%)",
        "emerald-gradient": "linear-gradient(180deg, #06231B 0%, #03140E 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
