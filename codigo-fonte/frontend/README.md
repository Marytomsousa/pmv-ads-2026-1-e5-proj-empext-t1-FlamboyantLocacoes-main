# Código-fonte

Base React criada com Vite para o site Flamboyant Locações, com a página `Atrações Turísticas`
como rota interna acessada pelo menu.

## Como executar

1. Entre em `codigo-fonte`
2. Rode `npm install`
3. Rode `npm run dev`
4. Abra o endereço exibido pelo Vite no navegador

## Scripts

- `npm run dev`: inicia o ambiente de desenvolvimento
- `npm run build`: gera a versão de produção em `dist`
- `npm run preview`: publica localmente a build gerada

## Estrutura principal

- `index.html`: entrada da aplicação
- `src/App.jsx`: rotas e estrutura principal da aplicação
- `src/pages/HomePage.jsx`: página inicial do site
- `src/pages/TouristAttractionsPage.jsx`: página interna de atrações turísticas
- `src/components/AttractionCard.jsx`: card reutilizável das atrações
- `src/components/SiteHeader.jsx`: menu principal com navegação entre páginas
- `src/data/attractions.js`: dados de exemplo para montar a vitrine
- `src/styles.css`: estilos responsivos da interface
