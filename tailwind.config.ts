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
            // Renamed semantically but kept as "green" so all existing class references still resolve.
            // Now maps to a rich maroon/burgundy palette.
            950: "#1A0505",   // deepest maroon — page background
            900: "#2D0A0A",   // dark maroon — card/surface backgrounds
            800: "#4A1010",   // mid-dark maroon — hover surfaces
            700: "#6B1818",   // mid maroon — borders on hover
            600: "#8B1A1A",   // base maroon — primary brand accent
            500: "#B22222",   // firebrick — active states
            100: "#F5E6E6",   // light blush — rarely used
            50:  "#FBF2F2",   // near-white blush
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
            50:  "#FCF9EE",
          },
          charcoal: {
            900: "#121010",
            800: "#1E1818",
            700: "#2B2020",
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
        luxury: "0 10px 30px -10px rgba(45, 10, 10, 0.4)",
        gold: "0 0 25px rgba(212, 175, 55, 0.25)",
        "gold-lg": "0 0 40px rgba(212, 175, 55, 0.4)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #ECC86B 0%, #D4AF37 50%, #A68020 100%)",
        "gold-shimmer": "linear-gradient(90deg, #D4AF37 0%, #FFF2B2 50%, #D4AF37 100%)",
        "emerald-gradient": "linear-gradient(180deg, #2D0A0A 0%, #1A0505 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
