export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      boxShadow: {
        glow: '0 25px 80px rgba(99, 102, 241, 0.18)',
      },
      fontFamily: {
        'space-grotesk': ['"Space Grotesk"', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        'brand-indigo': '#6366f1',
        'brand-fuchsia': '#8b5cf6',
        'brand-cyan': '#06b6d4'
      }
    },
  },
  plugins: [],
};
