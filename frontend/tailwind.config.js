/** @type {import('tailwindcss').Config} */
const { fontFamily } = require('tailwindcss/defaultTheme');

// Paleta de Publientis: blanco, grises y un solo azul. El rojo solo marca errores
// y acciones de borrado. Los mismos valores existen como variables CSS en
// src/styles/tokens.css; si cambias uno, cambia el otro.
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const ramp = (values) => Object.fromEntries(values.map((value, i) => [steps[i], value]));

const ink = ramp(['#F3F5F9', '#E7EBF3', '#CDD5E4', '#A5B2CC', '#7288B3', '#4A6199', '#1F3C88', '#182F6C', '#132555', '#0E1B3F']);
const neutral = ramp(['#F6F7F9', '#EDEFF3', '#DFE3EA', '#C6CCD7', '#6E788C', '#5B6579', '#4A5366', '#343C4E', '#222939', '#151B29']);
const marker = ramp(['#F6F7F9', '#EDEFF3', '#DFE3EA', '#DFE3EA', '#1F3C88', '#4A5366', '#4A5366', '#343C4E', '#222939', '#151B29']);
const green = ink;
const red = ramp(['#FAF3F2', '#F3E3E1', '#E3C4C0', '#CF9A94', '#B9635B', '#A8443B', '#963A32', '#7C2F29', '#632621', '#4B1D19']);

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', ...fontFamily.sans],
        heading: ['"Bricolage Grotesque"', 'Figtree', ...fontFamily.sans],
      },
      fontWeight: { bold: '600', extrabold: '600' },
      borderRadius: { xl: '12px', '2xl': '12px', '3xl': '16px' },
      boxShadow: {
        sm: '0 1px 2px rgba(21, 27, 41, 0.05)',
        DEFAULT: '0 1px 2px rgba(21, 27, 41, 0.06)',
        md: '0 1px 3px rgba(21, 27, 41, 0.08)',
        lg: '0 2px 6px rgba(21, 27, 41, 0.08)',
        xl: '0 8px 24px rgba(21, 27, 41, 0.10)',
        '2xl': '0 12px 32px rgba(21, 27, 41, 0.14)',
      },
      colors: {
        ink,
        marker,
        // Las familias que ya usa la app apuntan a la paleta de la marca, para
        // que el color solo cambie cuando cambia el significado.
        blue: ink,
        indigo: ink,
        purple: ink,
        violet: ink,
        sky: ink,
        cyan: ink,
        pink: ink,
        gray: neutral,
        slate: neutral,
        green,
        emerald: green,
        teal: green,
        yellow: marker,
        amber: marker,
        orange: marker,
        red,
        rose: red,
        primary: neutral[50],
        secondary: '#FFFFFF',
        accent: { DEFAULT: ink[600], hover: ink[700] },
        text: { primary: neutral[900], secondary: neutral[500], disabled: neutral[300] },
        status: { success: green[600], error: red[600], warning: marker[600] },
      },
    },
  },
  plugins: [],
};
