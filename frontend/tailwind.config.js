/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans:  ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary:      '#534AB7',
        'primary-light': '#EEEDFE',
        'primary-dark':  '#3C3489',
        accent:       '#D4537E',
        gold:         '#C9A84C',
        ink:          '#1a1830',
        'ink-muted':  '#5a5675',
        'ink-subtle': '#9490b0',
      },
    },
  },
  plugins: [],
};
