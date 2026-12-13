/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
      },
      keyframes: {
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.88) translateY(12px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'check-bounce': {
          '0%, 100%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.18)' },
          '70%': { transform: 'scale(0.95)' },
        },
        'confetti-fall': {
          '0%': { opacity: '1', transform: 'translateY(-10px) rotate(0deg) scale(1)' },
          '100%': { opacity: '0', transform: 'translateY(140px) rotate(540deg) scale(0.6)' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'check-bounce': 'check-bounce 0.6s ease-out',
        'confetti-fall': 'confetti-fall 1.6s ease-out forwards',
      },
    },
  },
  plugins: [],
};
