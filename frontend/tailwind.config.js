/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#174C43',
          dark: '#103831',
          light: '#21685C',
        },
        ivory: {
          DEFAULT: '#F8F5ED',
          dark: '#EFE9DA',
        },
        mint: {
          DEFAULT: '#DCECE3',
          light: '#EDF5F0',
        },
        coral: {
          DEFAULT: '#ED956F',
          dark: '#DF7A4F',
          light: '#F6BEA4',
        },
        charcoal: {
          DEFAULT: '#263631',
          muted: '#52635D',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(23, 76, 67, 0.10)',
        card: '0 4px 20px -4px rgba(38, 54, 49, 0.08)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
};
