import type { Config } from "tailwindcss";

const config: Config = {
  // contentのパスをより広範囲に指定して、漏れを防ぎます
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        restaurant: {
          paper: '#fdfcfb',
          ink: '#3d3935',
          primary: '#ea580c',
        }
      }
    },
  },
  plugins: [],
};
export default config;