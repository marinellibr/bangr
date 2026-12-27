# bangr
Aplicação mobile first com React, Vite e API Express em TypeScript.

Use Node 26.15.1 (`nvm use`) e npm 12.2.3. Execute `npm ci` e depois
`npm run dev`. Acesse http://localhost:3000. A variável PORT altera a porta.

Para produção, execute `npm run build` e `npm start`.

A API /api/tasks usa SQLite em tasks.sqlite (configurável por DB_PATH).
A lista é compartilhada e não há autenticação. Use em ambiente privado.

## GitHub Pages

O workflow .github/workflows/pages.yml publica a branch main em
https://marinellibr.github.io/bangr/ usando GitHub Actions.
O comando `npm run build:pages` gera a versão estática em dist.
Cada navegador guarda sua lista no localStorage, sem sincronização com SQLite.
A interface usa uma coluna fluida de largura total em todas as telas.
