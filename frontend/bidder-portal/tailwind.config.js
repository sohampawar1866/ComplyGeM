/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: '#101828',
        navy: {
          DEFAULT: '#0B1F3A',
          deep: '#081527',
          light: '#16335a',
        },
        paper: '#F6F4EE',
        amber: {
          accent: '#C8850F',
          dark: '#a36b0b',
        },
        verified: '#0F766E',
        risk: {
          high: '#B3261E',
          medium: '#B7791F',
          low: '#0F766E',
        },
        hairline: '#E4E0D5',
        cpcl: {
          navy: '#0B1F3A',
          'navy-dark': '#081527',
          'navy-light': '#16335a',
          'navy-subtle': '#F8FAFC',
          red: '#B3261E',
          'red-dark': '#8E1B15',
          saffron: '#F58220',
          'saffron-dark': '#D96E14',
          blue: '#16335a',
          border: '#E2E8F0',
          surface: '#F8FAFC',
          card: '#ffffff',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'Inter', 'system-ui', 'sans-serif'],
        hindi: ['"IBM Plex Sans Devanagari"', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'pill': '9999px',
        '2.5xl': '20px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(11, 31, 58, 0.05)',
        'elevated': '0 10px 25px -5px rgba(11, 31, 58, 0.08)',
        'card': '0 4px 20px -2px rgba(11, 31, 58, 0.06)',
      },
    },
  },
  plugins: [],
}
