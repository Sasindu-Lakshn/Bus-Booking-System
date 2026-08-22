/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#ecfeff',
                    100: '#cffafe',
                    200: '#a5f3fc',
                    300: '#67e8f9',
                    400: '#22d3ee',
                    500: '#06b6d4',
                    600: '#0891b2',
                    700: '#0e7490',
                    800: '#155e75',
                    900: '#164e63',
                },
                accent: {
                    purple: '#a855f7',
                    indigo: '#6366f1',
                    cyan: '#06b6d4',
                    pink: '#ec4899',
                },
                dark: {
                    DEFAULT: '#070913',
                    lighter: '#0f172a',
                    lightest: '#1e293b',
                    card: 'rgba(15, 23, 42, 0.6)'
                }
            },
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'glow': '0 0 25px -5px rgba(6, 182, 212, 0.4)',
                'glow-purple': '0 0 25px -5px rgba(168, 85, 247, 0.4)',
                'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
            }
        },
    },
    plugins: [],
}
