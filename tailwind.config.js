/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'monopoly-red': '#E74C3C',
        'monopoly-blue': '#3498DB',
        'monopoly-green': '#2ECC71',
        'monopoly-yellow': '#F1C40F',
        'monopoly-purple': '#9B59B6',
        'monopoly-orange': '#E67E22',
        'monopoly-pink': '#FF6B9D',
        'monopoly-teal': '#1ABC9C',
        'monopoly-lime': '#A3D93B',
        'monopoly-sky': '#7FD8F7',
        'monopoly-midnight': '#34406B',
        'bank-gold': '#FFD700',
        'board-cream': '#FFF8E7',
        'board-brown': '#8B4513',
      },
      fontFamily: {
        // Must cover Latin Extended and Cyrillic, so every language looks the same
        'display': ['Balsamiq Sans', 'Comic Sans MS', 'cursive'],
        'body': ['Nunito', 'sans-serif'],
      },
      boxShadow: {
        'playful': '4px 4px 0px 0px rgba(0,0,0,0.2)',
        'playful-lg': '6px 6px 0px 0px rgba(0,0,0,0.2)',
        'inner-glow': 'inset 0 2px 4px 0 rgba(255,255,255,0.3)',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'wiggle': 'wiggle 0.5s ease-in-out infinite',
        'pop': 'pop 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-out-right': 'slideOutRight 0.3s ease-in',
        'confetti': 'confetti 1s ease-out forwards',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        pop: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '50%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideOutRight: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
        confetti: {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(-100px) rotate(720deg)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
