import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        muted: "#667085",
        brand: "#1668dc",
        line: "#dfe7f2",
        surface: "#eef4ff",
      },
      boxShadow: {
        card: "0 12px 32px rgba(31, 66, 116, 0.10)",
      },
    },
  },
  plugins: [],
} satisfies Config;
