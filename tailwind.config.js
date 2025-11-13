/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#7c3aed", 
        secondary: "#9333ea",
        darkbg: "#0f172a",
        lightbg: "#f8fafc",
      },
    },
  },
  plugins: [],
};
