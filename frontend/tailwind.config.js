/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        eco: {
          500: '#2dd4bf',
          600: '#14b8a6',
          700: '#0d9488'
        },
        emeraldGlow: '#34d399'
      },
      boxShadow: {
        glass: '0 8px 30px rgba(15, 23, 42, 0.6)'
      },
      backgroundImage: {
        mesh: 'radial-gradient(circle at 20% 20%, rgba(65,105,225,0.25), transparent 40%), radial-gradient(circle at 80% 0%, rgba(168,85,247,0.22), transparent 35%)'
      }
    }
  },
  plugins: []
};
