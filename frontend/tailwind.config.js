module.exports = {
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["'Poppins'", 'sans-serif'],
                poppins: ["'Poppins'", 'sans-serif'],
                jakarta: ["'Plus Jakarta Sans'", 'sans-serif'],
            },
            colors: {
                primary: {
                    DEFAULT: '#0ea5e9',
                    dark: '#0284c7',
                },
                secondary: '#6366f1',
            }
        },
    },
    plugins: [],
}
