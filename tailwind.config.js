/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "univoz-primary": "#8B5CF6",
        "univoz-light": "#DDD6FE",
        "univoz-bg": "#F8FAFC",
        "univoz-dark": "#4C1D95",
      },
      borderRadius: {
        'xl' : "1rem",
        '2xl' : "1.5rem",
        '3xl' : "2rem",
      },
    },
  },
  plugins: [],
};
