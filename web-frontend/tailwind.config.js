/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // Enable manual toggling
    theme: {
        extend: {
            colors: {
                industrial: {
                    bg: 'var(--color-bg)',
                    card: 'var(--color-card)',
                    text: 'var(--color-text)',
                    accent: 'var(--color-accent)',
                    secondary: 'var(--color-secondary)',
                    success: 'var(--color-success)',
                    warning: 'var(--color-warning)',
                    danger: 'var(--color-danger)',
                    sidebar: 'var(--color-sidebar)',
                }
            },
            boxShadow: {
                'soft': 'var(--shadow-soft)',
                'soft-lg': 'var(--shadow-soft-lg)',
            }
        },
    },
    plugins: [],
}
