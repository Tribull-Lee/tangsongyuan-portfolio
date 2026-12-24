/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#f3f0ea",
          soft: "#ebe6dd",
          deep: "#dfd9cd",
        },
        ink: {
          DEFAULT: "#17221f",
          soft: "#34423e",
          muted: "#56625d",
        },
        pine: {
          DEFAULT: "#143d36",
          deep: "#0c2925",
          soft: "#28534a",
          mist: "#a9b8b1",
        },
        line: "#c9c3b8",
        stone: "#8f8f93",
        mist: "#98989c",
        error: "#922e24",
      },
      fontFamily: {
        sans: [
          '"Noto Sans SC Variable"',
          '"PingFang SC"',
          '"Source Han Sans SC"',
          '"Instrument Sans Variable"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        display: [
          '"Instrument Sans Variable"',
          '"Noto Sans SC Variable"',
          '"PingFang SC"',
          '"Source Han Sans SC"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono Variable"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          '"Liberation Mono"',
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
