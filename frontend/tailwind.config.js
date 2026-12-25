/** @type {import('tailwindcss').Config} */
const { fontFamily } = require('tailwindcss/defaultTheme');

// Paleta de Publientis: tinta azul de la marca, amarillo de resaltador y grises
// con un leve matiz de tinta. Los mismos valores existen como variables CSS en
// src/styles/tokens.css; si cambias uno, cambia el otro.
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const ramp = (values) => Object.fromEntries(values.map((value, i) => [steps[i], value]));

const ink = ramp(['#F0F3FA', '#E0E7F5', '#C3CFEA', '#9AAEDB', '#6C86C6', '#4562AE', '#1F3C88', '#182F6C', '#132555', '#0E1B3F']);
const neutral = ramp(['#F6F7F9', '#EDEFF3', '#DFE3EA', '#C6CCD7', '#6E788C', '#5B6579', '#4A5366', '#343C4E', '#222939', '#151B29']);
const marker = ramp(['#FEF8E3', '#FDEFBF', '#FAE08A', '#F7CF4D', '#F2B705', '#D69E00', '#946700', '#7A5500', '#5E4200', '#433000']);
const green = ramp(['#EDF7F1', '#D8EEE1', '#B3DCC3', '#7FC19A', '#3F9A67', '#25804F', '#1B6E42', '#165936', '#12472C', '#0D3420']);
const red = ramp(['#FDF1F0', '#FADFDC', '#F4BDB8', '#E98F87', '#D95F55', '#C8372D', '#B42B22', '#93221B', '#751C17', '#571511']);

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
