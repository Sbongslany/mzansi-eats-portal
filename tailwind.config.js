/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    DEFAULT: '#E63946',
                    dark:    '#C1121F',
                    light:   '#FF6B6B',
                },
                surface: {
                    0: '#0A0A0B',
                    1: '#111113',
                    2: '#18181C',
                    3: '#222228',
                    4: '#2C2C34',
                },
            },
            fontFamily: {
                display: ['Syne', 'sans-serif'],
                body:    ['DM Sans', 'sans-serif'],
            },
            borderRadius: {
                DEFAULT: '12px',
            },
            animation: {
                'fade-up':     'fadeUp 0.35s ease forwards',
                'shimmer':     'shimmer 1.5s infinite',
                'pulse-brand': 'pulse-brand 2s infinite',
            },
        },
    },
    plugins: [],
}