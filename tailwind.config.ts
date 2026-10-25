import type { Config } from "tailwindcss";

export default {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#022E62",
          dark: "#012247",
          light: "#EDF3FA",
        },
        accent: {
          DEFAULT: "#F7941D",
          hover: "#E8840C",
          light: "#FFF4E5",
        },
        canvas: "#F7F9FC",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
    },
  },
} satisfies Config;
