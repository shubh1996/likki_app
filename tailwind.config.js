/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#fff5f5',
          100: '#ffe3e3',
          200: '#ffc9c9',
          300: '#ffa8a8',
          400: '#ff8787', // Base Brand Rose
          500: '#ff6b6b',
          600: '#fa5252',
          700: '#f03e3e',
          800: '#e03131',
          900: '#c92a2a',
        },
        cream: {
          50: '#ffffff',
          100: '#fdf5f2', // Base Petal Pink/Cream
          200: '#fbf0ed',
          300: '#f8e5e0',
          400: '#f4d2ca',
          500: '#efbfb3',
          600: '#e1a090',
          700: '#ca8271',
          800: '#a66a5c',
          900: '#85564a',
        },
        forest: {
          50: '#f7f4f2',
          100: '#ede7e4',
          200: '#dbcfc8',
          300: '#c1ada3',
          400: '#a78c7f',
          500: '#785442', // Base Brand Brown
          600: '#6b4b3b',
          700: '#593e31',
          800: '#4a3429',
          900: '#3d2b22',
        },
        terracotta: {
          50: '#fcf6f5',
          100: '#f8e8e6',
          200: '#f2d2ce',
          300: '#eaaeaa',
          400: '#e27d73', // Base Rose Pink
          500: '#da6054',
          600: '#c8483c',
          700: '#a83c32',
          800: '#8c322a',
          900: '#742923',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
