/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#4ee1ff",
        secondary: "#1f3a63",
        accent: "#ffb84d"
      },
      fontFamily: {
        heading: ["Space Grotesk", "sans-serif"],
        body: ["Sora", "sans-serif"]
      },
      boxShadow: {
        panel: "0 14px 34px rgba(10, 14, 26, 0.5)"
      }
    }
  },
  plugins: []
};
