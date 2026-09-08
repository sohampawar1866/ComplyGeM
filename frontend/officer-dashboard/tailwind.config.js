/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cpcl: {
          navy: '#0f2942',
          'navy-dark': '#001428',
          'navy-light': '#1a3e63',
          'navy-subtle': '#f0f5fa',
          red: '#ed1c24',
          'red-dark': '#c41017',
          'red-subtle': '#fef2f2',
          orange: '#de2d26',
          'orange-dark': '#c01e18',
          saffron: '#de2d26',
          'saffron-dark': '#c01e18',
          'saffron-subtle': '#fef2f2',
          border: '#e2e8f0',
          surface: '#f8fafc',
          card: '#ffffff',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Roboto Mono', 'monospace'],
      },
      letterSpacing: {
        tighter: '-0.04em',
        tight: '-0.025em',
        widest: '0.15em',
        ultra: '0.25em',
      },
      borderRadius: {
        'pill': '9999px',
        '2.5xl': '20px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(15, 41, 66, 0.05), 0 1px 2px -1px rgba(15, 41, 66, 0.05)',
        'elevated': '0 10px 25px -5px rgba(15, 41, 66, 0.08), 0 8px 10px -6px rgba(15, 41, 66, 0.04)',
        'card': '0 4px 20px -2px rgba(15, 41, 66, 0.06)',
      },
    },
  },
  plugins: [],
}
