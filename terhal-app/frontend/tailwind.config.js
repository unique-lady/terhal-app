/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        dusk: {
          DEFAULT: "#14213D",
          deep: "#0B1526",
          light: "#233257"
        },
        amber: {
          DEFAULT: "#E8A33D",
          dark: "#C97F1F"
        },
        teal: {
          DEFAULT: "#4FA8A0"
        },
        paper: "#F5F1E8",
        stamp: "#C1502E"
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"]
      },
      backgroundImage: {
        "flight-lines":
          "radial-gradient(circle at 20% 20%, rgba(232,163,61,0.08) 0, transparent 45%), radial-gradient(circle at 80% 60%, rgba(79,168,160,0.10) 0, transparent 40%)"
      }
    }
  },
  plugins: []
};
