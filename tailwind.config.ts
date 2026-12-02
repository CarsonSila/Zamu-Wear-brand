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
            950: "#071A0F",   // deepest forest emerald silk
            900: "#0C2919",   // rich emerald — headings, primary buttons, footer
            800: "#143B25",   // mid-dark emerald — hover states
            700: "#1E5235",   // mid emerald
            600: "#296B46",   // emerald accent
            500: "#358257",   // lighter emerald highlight
            100: "#E8F0EB",   // soft sage tint
            50:  "#F4F8F5",   // near-white sage
          },
          gold: {
            900: "#4E370A",
            800: "#6B4D12",
            700: "#89641B",
            600: "#A98028",   // readable antique gold text on cream
            500: "#C89D3C",   // primary burnished champagne gold
            400: "#D8B256",   // bright satin gold
            300: "#E5C97B",   // light gold highlight
            200: "#F2E0A8",
            100: "#F9F0D3",
            50:  "#FCF8EB",
          },
          cream: {
            50:  "#FFFDF9",   // pure elevated card ivory
            100: "#FAF4E8",   // main warm parchment canvas
            200: "#F3EADA",   // secondary cream panel
            300: "#E7DAC3",   // subtle cream border/divider
          },
          charcoal: {
            900: "#131915",
            800: "#222B25",
            700: "#3B4740",
          },
          ivory: "#FAF4E8",
          sand: "#F3EADA",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 12px 32px -12px rgba(12, 41, 25, 0.14)",
        gold: "0 6px 24px rgba(200, 157, 60, 0.18)",
        "gold-lg": "0 10px 36px rgba(200, 157, 60, 0.28)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #E5C97B 0%, #C89D3C 50%, #9E7621 100%)",
        "gold-shimmer": "linear-gradient(90deg, #C89D3C 0%, #F5E6B3 50%, #C89D3C 100%)",
        "emerald-gradient": "linear-gradient(180deg, #0C2919 0%, #071A0F 100%)",
        "cream-gradient": "radial-gradient(circle at top center, #FFFDF9 0%, #FAF4E8 55%, #F3EADA 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
