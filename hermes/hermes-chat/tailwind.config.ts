import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#0d1117',
          subtle: '#161b22',
          inset: '#010409',
        },
        border: {
          DEFAULT: '#30363d',
          muted: '#21262d',
        },
        accent: {
          DEFAULT: '#1f6feb',
          hover: '#388bfd',
          muted: 'rgba(31,111,235,0.15)',
          emphasis: '#1158c7',
        },
        fg: {
          DEFAULT: '#e6edf3',
          muted: '#8b949e',
          subtle: '#6e7681',
          onAccent: '#ffffff',
        },
        success: {
          DEFAULT: '#3fb950',
          muted: 'rgba(63,185,80,0.15)',
        },
        danger: {
          DEFAULT: '#f85149',
          muted: 'rgba(248,81,73,0.15)',
        },
        attention: {
          DEFAULT: '#d29922',
          muted: 'rgba(210,153,34,0.15)',
        },
        done: {
          DEFAULT: '#a371f7',
          muted: 'rgba(163,113,247,0.15)',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },
      boxShadow: {
        card: '0 0 0 1px #30363d',
        'card-hover': '0 0 0 1px #388bfd',
        overlay: '0 16px 32px rgba(1,4,9,0.85)',
        glow: '0 0 24px rgba(31,111,235,0.35)',
        'glow-lg': '0 0 64px rgba(31,111,235,0.2)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 24px rgba(31,111,235,0.3)' },
          '50%':      { boxShadow: '0 0 48px rgba(31,111,235,0.6)' },
        },
        shimmer: {
          from: { backgroundPosition: '-200% center' },
          to:   { backgroundPosition: '200% center' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-24px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'count-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'border-spin': {
          from: { '--angle': '0deg' },
          to:   { '--angle': '360deg' },
        },
      },
      animation: {
        'fade-up':        'fade-up 0.6s ease both',
        'fade-up-delay':  'fade-up 0.6s ease 0.15s both',
        'fade-up-delay2': 'fade-up 0.6s ease 0.3s both',
        'fade-up-delay3': 'fade-up 0.6s ease 0.45s both',
        'fade-in':        'fade-in 0.5s ease both',
        float:            'float 4s ease-in-out infinite',
        'float-slow':     'float 6s ease-in-out infinite',
        'pulse-glow':     'pulse-glow 3s ease-in-out infinite',
        shimmer:          'shimmer 3s linear infinite',
        'slide-left':     'slide-in-left 0.5s ease both',
        'slide-right':    'slide-in-right 0.5s ease both',
        'count-up':       'count-up 0.4s ease both',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(rgba(48,54,61,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(48,54,61,0.4) 1px, transparent 1px)',
        'hero-glow':
          'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(31,111,235,0.25), transparent)',
        'card-gradient':
          'linear-gradient(135deg, rgba(33,38,45,0.8) 0%, rgba(22,27,34,0.8) 100%)',
        shimmer:
          'linear-gradient(90deg, transparent 0%, rgba(56,139,253,0.15) 50%, transparent 100%)',
      },
      backgroundSize: {
        grid: '48px 48px',
      },
    },
  },
  plugins: [],
} satisfies Config;