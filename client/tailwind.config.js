/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        wood: {
          50: '#FBF8F5',
          100: '#F6EEE5',
          200: '#EBDCCE',
          300: '#DCC3AD',
          400: '#C29F81',
          500: '#A47D5C',
          600: '#865E3E',
          700: '#69472D',
          800: '#4E331F',
          900: '#322013',
          950: '#1D120A',
        },
        cream: {
          50: '#FDFBF7',
          100: '#F8F5EE',
          200: '#F0EADF',
          300: '#E4DAC9',
          400: '#D5C7B0',
        },
        forest: {
          50: '#F2F7F4',
          100: '#E1EDE6',
          200: '#C5DDD0',
          500: '#28543B',
          600: '#1D402C',
          700: '#153121',
          800: '#0E2217',
          900: '#07130C',
        },
        terracotta: {
          50: '#FDF4F0',
          100: '#F9E5DD',
          200: '#F3CAB9',
          500: '#C85A32',
          600: '#AE4620',
          700: '#8E3414',
        },
        brass: {
          300: '#E2CA94',
          400: '#D5B777',
          500: '#C49F53',
          600: '#A78036',
        },
        charcoal: {
          800: '#23201D',
          900: '#1A1816',
          950: '#11100F',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(44, 32, 19, 0.06), 0 2px 6px -1px rgba(44, 32, 19, 0.04)',
        hover: '0 20px 30px -4px rgba(44, 32, 19, 0.12), 0 8px 12px -2px rgba(44, 32, 19, 0.06)',
        card: '0 1px 3px rgba(0, 0, 0, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [],
};
