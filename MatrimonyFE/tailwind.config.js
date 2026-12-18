/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf2f4',
          100: '#fce7eb',
          200: '#f9d0d9',
          500: '#c82342',
          600: '#9b1c31',
          700: '#7f1628',
          800: '#681423',
        },
        gold: {
          400: '#eab308',
          500: '#d4a017',
          600: '#b5830d',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      borderRadius: {
        none: '0px',
        sm: '0.0625rem',   // 1px (half of 2px)
        DEFAULT: '0.125rem', // 2px (half of 4px)
        md: '0.1875rem',   // 3px (half of 6px)
        lg: '0.25rem',     // 4px (half of 8px)
        xl: '0.375rem',    // 6px (half of 12px)
        '2xl': '0.5rem',   // 8px (half of 16px)
        '3xl': '0.75rem',  // 12px (half of 24px)
        full: '9999px',
      }
    },
  },
  plugins: [],
};
