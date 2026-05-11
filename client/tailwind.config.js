/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        card: "0 1px 2px 0 rgba(15, 23, 42, 0.05), 0 8px 24px -12px rgba(15, 23, 42, 0.12)",
      },
      colors: {
        dashboard: {
          bg: "#f8fafc",
          border: "#e2e8f0",
          muted: "#64748b",
          heading: "#0f172a",
        },
      },
    },
  },
  plugins: [],
};
