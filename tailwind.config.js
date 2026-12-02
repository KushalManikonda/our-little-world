/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCF7',
          100: '#FAF8F5',
          200: '#F3EFEA',
          300: '#E9E3DA',
          400: '#D6CDBF',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E6EFE6',
          200: '#D0E0D0',
          300: '#ABC5AB',
          400: '#84937F',
          500: '#687763',
          600: '#525F4E',
          700: '#404B3D',
        },
        terracotta: {
          50: '#FDF6F3',
          100: '#F8E9E4',
          200: '#EFCFC6',
          300: '#DFAB9E',
          400: '#C97A68',
          500: '#A95847',
        },
        lavender: {
          50: '#F9F8FD',
          100: '#F0EEFA',
          200: '#DDD8F3',
          300: '#C3BAE9',
          400: '#9E91D3',
        },
        softpink: {
          50: '#FDF6F7',
          100: '#FCECEF',
          200: '#F7D4DB',
          300: '#EEAFBC',
          400: '#DC7E93',
        },
        paper: '#FFF9F0',
        peach: {
          50: '#FFF5EE',
          100: '#FFDCCB',
          200: '#FFC5AA',
        },
        blush: {
          50: '#FEF4F6',
          100: '#F6C9D2',
          200: '#EEAEB9',
        },
        lilac: {
          50: '#F6F4FD',
          100: '#DCD3F7',
          200: '#C4B5F0',
        },
        babyblue: {
          50: '#F2F9FD',
          100: '#CDE8F7',
          200: '#AED6EE',
        },
        butter: {
          50: '#FFFBF0',
          100: '#FFE9A8',
          200: '#FFD97D',
        },
        mint: {
          50: '#F2FBF6',
          100: '#CDEBD9',
          200: '#AEE0C2',
        },
        coral: {
          100: '#FDE8E4',
          300: '#F3A99D',
          400: '#E88B7D',
        },
        plum: {
          700: '#51405F',
          800: '#3F314A',
        },
        charcoal: '#39343A',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        handwriting: ['Kalam', 'cursive'],
      },
      boxShadow: {
        'scrapbook': '0 4px 20px -2px rgba(82, 95, 78, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'scrapbook-hover': '0 10px 25px -3px rgba(82, 95, 78, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.04)',
        'polaroid': '0 8px 16px -4px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      },
      borderRadius: {
        'scrapbook': '1rem',
      }
    },
  },
  plugins: [],
}
