/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      container: {
        center: true,
        padding: '1.5rem',
        screens: {
          '2xl': '1400px',
        },
      },
      colors: {
        border: 'rgba(255,255,255,0.18)',
        input: 'rgba(255,255,255,0.08)',
        ring: '#ff6a88',
        background: '#050910',
        foreground: '#f5f8ff',
        primary: {
          DEFAULT: '#ff6a88',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#5b3efc',
          foreground: '#ffffff',
        },
        accent: {
          DEFAULT: '#2ee6d5',
          foreground: '#041016',
        },
        destructive: {
          DEFAULT: '#ff4d4f',
          foreground: '#ffffff',
        },
        muted: {
          DEFAULT: 'rgba(255,255,255,0.08)',
          foreground: 'rgba(255,255,255,0.65)',
        },
        card: {
          DEFAULT: 'rgba(15,19,35,0.85)',
          foreground: '#f5f8ff',
        },
        glass: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          border: 'rgba(255,255,255,0.2)',
        },
      },
      boxShadow: {
        glow: '0 0 30px rgba(255, 106, 136, 0.45)',
        'glow-primary': '0 0 45px rgba(91, 62, 252, 0.45)',
        card: '0 20px 55px rgba(5, 9, 16, 0.65)',
        'candy-border': '0 0 0 1px rgba(255,255,255,0.08), 0 25px 45px rgba(5,9,16,0.65)',
      },
      borderRadius: {
        xl: 'calc(var(--radius) + 8px)',
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      backgroundImage: {
        'grid-glow':
          'radial-gradient(circle at 20% 20%, rgba(255,106,136,0.18), transparent 55%), radial-gradient(circle at 80% 0%, rgba(91,62,252,0.24), transparent 45%), radial-gradient(circle at 50% 100%, rgba(46,230,213,0.2), transparent 50%)',
        'tuskmelon-gradient': 'linear-gradient(135deg, #ffb347 0%, #ff6a88 40%, #b14dff 70%, #2ee6d5 100%)',
        'tuskmelon-surface': 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(15,19,35,0.9))',
        'tuskmelon-primary': 'linear-gradient(120deg, #ffb347 0%, #ff6a88 45%, #b14dff 90%)',
        'tuskmelon-accent': 'linear-gradient(120deg, #2ee6d5 0%, #58b6ff 50%, #b14dff 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(10px) scale(0.98)' },
          '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(56, 189, 248, 0.35)' },
          '50%': { boxShadow: '0 0 35px rgba(124, 58, 237, 0.45)' },
        },
        'shine': {
          '0%': { backgroundPosition: '200% center' },
          '100%': { backgroundPosition: '-200% center' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out forwards',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        'shine': 'shine 3s linear infinite',
      },
    },
  },
  plugins: [],
}
