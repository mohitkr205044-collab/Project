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
        // High-end CRM colors (sleek slate & sapphire branding)
        brand: {
          50: '#f0f4fe',
          100: '#dbe5fc',
          200: '#bfd3fa',
          300: '#94b5f5',
          400: '#648ef0',
          500: '#3b66e8', // Primary Salesforce/HubSpot brand blue
          600: '#2547d6',
          700: '#1d34be',
          800: '#1c2c9a',
          900: '#1c287a',
          950: '#11174b',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
