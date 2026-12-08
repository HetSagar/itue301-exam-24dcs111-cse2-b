/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14241f',
        moss: '#335e4b',
        sage: '#e9f0e8',
        paper: '#f7f8f4',
        lime: '#d8ed68',
        line: '#e4e9e2'
      },
      boxShadow: { soft: '0 18px 55px rgba(27, 52, 40, .08)' },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
