module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: "#060807",
        panel: "#0d110f",
        line: "#1e2522",
        accent: "#00df9a",
      },
      fontFamily: {
        sans: ["Geist", "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque"', "Geist", "system-ui", "sans-serif"],
      },
      animation: {
        spotlight: "spotlight 2s ease .3s 1 forwards",
        travel: "travel 3.2s ease-in-out infinite",
        marquee: "marquee var(--duration) linear infinite",
        "shimmer-slide": "shimmer-slide var(--speed) ease-in-out infinite alternate",
        "spin-around": "spin-around calc(var(--speed) * 2) infinite linear",
      },
      keyframes: {
        spotlight: {
          "0%": { opacity: 0, transform: "translate(-72%, -62%) scale(0.5)" },
          "100%": { opacity: 1, transform: "translate(-50%, -40%) scale(1)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(calc(-100% - var(--gap)))" },
        },
        travel: {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(300%)" },
        },
        "shimmer-slide": {
          to: { transform: "translate(calc(100cqw - 100%), 0)" },
        },
        "spin-around": {
          "0%": { transform: "translateZ(0) rotate(0)" },
          "15%, 35%": { transform: "translateZ(0) rotate(90deg)" },
          "65%, 85%": { transform: "translateZ(0) rotate(270deg)" },
          "100%": { transform: "translateZ(0) rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};
