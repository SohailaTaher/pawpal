module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lavender: { DEFAULT: '#EDE5DB', light: '#F6F1EB', dark: '#E1D4C5' },
        lilac: '#CDA882',
        grape: { DEFAULT: '#9A6C45', dark: '#6F4C2E' },
        blush: { DEFAULT: '#F5D9D6', light: '#FBEDEB' },
        coral: { DEFAULT: '#E2554D', dark: '#B23B34' },
        peach: { DEFAULT: '#EE9A4D', light: '#FCEEDF', dark: '#9A5718' },
        butter: { DEFAULT: '#F2DFA7', light: '#FBF4E1' },
        sage: { DEFAULT: '#8DB487', light: '#E7F0E4', dark: '#44703F' },
        sky: { DEFAULT: '#8FB3DE', light: '#E8F0FA', dark: '#3F6FA8' },
        iris: { DEFAULT: '#A795E6', light: '#EEEAFA', dark: '#6A52C7' },
        cream: '#F8F5F1',
        cocoa: '#7A6D64',
        ink: '#2B2420',
        mist: '#ECE5DE',
      },
      fontFamily: {
        regular: ['Nunito_500Medium'],
        semibold: ['Nunito_600SemiBold'],
        bold: ['Nunito_700Bold'],
        heavy: ['Nunito_800ExtraBold'],
      },
      borderRadius: {
        card: '24px',
        pill: '999px',
      },
    },
  },
  plugins: [],
};
