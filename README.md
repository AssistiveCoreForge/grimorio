# Grimório

PWA para registrar entidades, rituais, magias, símbolos, correspondências, conceitos, fontes e um diário de práticas. HTML, CSS e JavaScript puros, sem dependências nem etapa de build.

## Rodar no computador

    python -m http.server 8000

Abra http://localhost:8000. Abrir o `index.html` direto do disco não funciona, porque módulos e service worker exigem um servidor.

## Publicar

Envie a pasta inteira para qualquer hospedagem estática com HTTPS (GitHub Pages, Cloudflare Pages, Netlify). Os caminhos são relativos, então funciona também em subpasta. Os registros nunca vão junto: ficam no IndexedDB de cada navegador.

Atenção: os registros pertencem ao endereço. Se mudar de domínio, baixe um backup antes e restaure no endereço novo.

## Alterar

- `js/tipos.js`: tipos de registro e campos. Não renomeie as chaves já em uso.
- `js/app.js`: telas e ações. `js/db.js`: armazenamento. `js/lua.js`: fases da lua. `js/texto.js`: escape e formatação.
- `css/app.css`: visual, com as cores no `:root`.
- `sw.js`: aumente `VERSAO` a cada publicação e inclua arquivos novos em `ARQUIVOS`.

Fontes IM Fell DW Pica e Alegreya Sans, licença OFL (`fonts/LICENCAS.txt`).
