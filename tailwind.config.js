/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta "Café & Mustard" (obrigatória)
        creme: '#F5EBD8', // fundo predominante
        cafe: '#3B241B', // textos, elementos institucionais, detalhes
        mostarda: '#C49A36', // botões, CTAs e destaques
        baunilha: '#E8D5B9', // superfícies secundárias
        chocolate: '#281710', // contrastes e textos especiais
      },
      fontFamily: {
        // Display: serifa clara de alto contraste, como o título "KANELBULLAR" e o logotipo da referência.
        // Cormorant Garamond é a opção livre mais próxima de Canela/GT Super Light (hastes finas, caixa-alta larga e elegante).
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        // Texto/UI: grotesca neutra estilo Neue Haas/Helvetica usada na referência (nav, parágrafos, preços, botões).
        sans: ['"Inter Tight"', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp .4s ease-out both',
        slideIn: 'slideIn .3s ease-out both',
      },
    },
  },
  plugins: [],
}
