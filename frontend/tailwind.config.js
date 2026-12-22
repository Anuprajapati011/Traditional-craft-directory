/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF6F0',
        sand: '#F1E8DA',
        parchment: '#E7DAC6',
        terracotta: {
          50: '#FDF3EF',
          100: '#F8E1D6',
          500: '#C45735',
          600: '#A94326',
          700: '#8A351E',
          800: '#6C2817',
        },
        indigoCraft: {
          50: '#F0F3F8',
          100: '#D9E1EE',
          600: '#2A436C',
          700: '#1E3354',
          800: '#15253E',
          900: '#0E192B',
        },
        ochre: {
          100: '#F7E9C8',
          400: '#D9A441',
          500: '#C28A24',
          600: '#9E6E19',
        },
        sage: {
          50: '#F1F6F2',
          100: '#DDE9DF',
          600: '#3D6B4B',
          700: '#2F543B',
        },
        ink: '#241B15',
        muted: '#6A5B4E',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        warm: '0 8px 30px -12px rgba(36, 27, 21, 0.12)',
        card: '0 4px 20px -8px rgba(36, 27, 21, 0.08)',
      },
    },
  },
  plugins: [],
};
