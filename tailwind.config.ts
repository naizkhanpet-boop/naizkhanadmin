import type { Config } from 'tailwindcss';

// Naizkhan.love өнгө — логоноос авсан дулаан cream, хүрэн, ягаан
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF6EE',
        paper: '#FFFDF8',
        sand: '#F4EADC',
        line: '#F1E4D2',
        brown: { DEFAULT: '#6B3A1F', ink: '#5A3019', muted: '#7A5440', soft: '#E6D3BC' },
        coral: { DEFAULT: '#EF7F7A', soft: '#FFE9E7', pale: '#FCE9E6' },
        berry: { DEFAULT: '#C0504A', dark: '#9E3B36' },
        peach: { DEFAULT: '#F2B27A', soft: '#FFF1E4' },
        gold: { DEFAULT: '#F5B83D', deep: '#C98A1E', pale: '#FFE7A8' },
        leaf: { DEFAULT: '#2F7A4A', soft: '#EAF4EC', mid: '#6FB383' },
        sky: { DEFAULT: '#3F72A8', soft: '#EAF1FA', mid: '#DCEBF7' }
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        '4xl': '2rem'
      },
      boxShadow: {
        card: '0 4px 0 #EFE3D3',
        soft: '0 8px 24px rgba(107,58,31,0.08)'
      }
    }
  },
  plugins: []
};

export default config;
