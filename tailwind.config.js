/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/app/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-source-serif)", "Georgia", "serif"],
      },
      colors: {
        boston: {
          navy: "#0F2744",
          "navy-light": "#1B3B63",
          "navy-deep": "#09182B",
          crimson: "#B91C1C",
          "crimson-soft": "#FEE2E2",
          slate: "#475569",
          cream: "#F8FAFC",
          parchment: "#F4F6FA",
          teal: "#0F766E",
          gold: "#B45309",
        },
      },
      boxShadow: {
        reader: "0 10px 36px -12px rgba(15, 39, 68, 0.10), 0 2px 8px -2px rgba(15, 39, 68, 0.04)",
        card: "0 2px 12px -4px rgba(15, 39, 68, 0.07)",
      },
    },
  },
  plugins: [],
};
