/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:     '#0a0a0a',
        card:   '#141414',
        card2:  '#1c1c1c',
        brd:    '#2a2a2a',
        green:  '#22c55e',
        green2: '#16a34a',
        gdim:   '#14532d',
      },
    },
  },
  plugins: [],
}
