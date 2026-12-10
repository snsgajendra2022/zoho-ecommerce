import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'page-bg':  '#FAFAFA',        // primary background
        'card-bg':  '#FFFFFF',        // card & surface background
        'card-bg-alpha': 'rgba(255,255,255,0.95)',
        'brand': {
          DEFAULT: '#171717',
          50:  '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5',
          300: '#D4D4D4',
          400: '#A3A3A3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717', // Primary Button & Text
          950: '#000000', // Hover
        },
        'neutral': {
          50:  '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5', // Border
          300: '#D4D4D4', // Input border
          400: '#A3A3A3', // Muted text
          500: '#737373', // Secondary text
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717', // Primary text
          950: '#000000',
        },
        'border-default': '#E5E5E5',
        'text-primary': '#171717',
        'text-secondary': '#737373',
        'text-muted': '#A3A3A3',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 4px 12px 0 rgba(0, 0, 0, 0.07)',
        'dropdown': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.03)',
      },
      borderRadius: {
        'card': '12px',
        'button': '8px',
        'input': '8px',
      },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms"), require("daisyui")],
};
export default config;
