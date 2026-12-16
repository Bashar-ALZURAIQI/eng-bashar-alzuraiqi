/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        arabic: ['"IBM Plex Sans Arabic"', '"Space Grotesk"', 'sans-serif'],
      },
      colors: {
        surface: {
          950: 'rgb(var(--c-bg) / <alpha-value>)',
          900: 'rgb(var(--c-surface) / <alpha-value>)',
          800: 'rgb(var(--c-raised) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--c-text) / <alpha-value>)',
          soft: 'rgb(var(--c-text-soft) / <alpha-value>)',
          dim: 'rgb(var(--c-text-dim) / <alpha-value>)',
        },
        'on-accent': 'rgb(var(--c-on-accent, var(--c-bg)) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
          soft: 'rgb(var(--c-accent-soft) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--c-secondary) / <alpha-value>)',
          soft: 'rgb(var(--c-secondary-soft) / <alpha-value>)',
        },
        violet2: {
          DEFAULT: 'rgb(var(--c-violet) / <alpha-value>)',
        },
      },
      animation: {
        'spin-slow': 'spin 14s linear infinite',
        marquee: 'marquee 28s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
