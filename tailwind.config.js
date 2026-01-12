/** @type {import('tailwindcss').Config} */
import heroPatterns from 'tailwindcss-hero-patterns';
import scrollbarHide from 'tailwind-scrollbar-hide';

export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'bg-primary': 'var(--bg-primary)',
                'bg-secondary': 'var(--bg-secondary)',
                'text-primary': 'var(--text-primary)',
                'text-secondary': 'var(--text-secondary)',
                'border-color': 'var(--border-color)',
                'card-bg': 'var(--card-bg)',
                'glass-bg': 'var(--glass-bg)',
                'bg-bg-primary': 'var(--bg-primary)',
                'bg-bg-secondary': 'var(--bg-secondary)',
                'text-text-primary': 'var(--text-primary)',
                'text-text-secondary': 'var(--text-secondary)',
                'border-border-color': 'var(--border-color)',
                'surface-2': 'var(--bg-secondary)',
                'surface-3': 'var(--selected-bg)',
                'accent-color': 'var(--accent-color)',
                'accent-hover': 'var(--accent-hover)',
                'selected-bg': 'var(--selected-bg)',
                'selected-text': 'var(--selected-text)',
                'success-color': 'var(--success-color)',
                'warning-color': 'var(--warning-color)',
                'error-color': 'var(--error-color)',
                primary: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                },
                accent: {
                    50: '#fff7ed',
                    100: '#ffedd5',
                    200: '#fed7aa',
                    300: '#fdba74',
                    400: '#fb923c',
                    500: '#f97316',
                    600: '#ea580c',
                    700: '#c2410c',
                    800: '#9a3412',
                    900: '#7c2d12',
                }
            }
        },
    },
    plugins: [
        scrollbarHide,
        heroPatterns,
    ],
}