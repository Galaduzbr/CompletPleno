// Arquivo: tailwind.config.js (NOVO)
// (Deve ficar na pasta raiz, junto com o package.json)

module.exports = {
  content: [
    './frontend/app/**/*.{html,js}', // O "Casco" roxo
    './frontend/modules/**/*.{html,js}', // TODOS os módulos (SAC, Produtos, etc)
    './frontend/tela_de_login/**/*.{html,js}', // A Tela de Login
  ],
  theme: {
    extend: {
      // (Aqui podemos adicionar as cores customizadas,
      // --color-primary-accent, etc. se precisarmos)
    },
  },
  plugins: [],
}
