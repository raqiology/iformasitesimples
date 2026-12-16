# IFORMA – App do IF Baiano, Campus Alagoinhas

Protótipo das telas em HTML + CSS + JavaScript puro (sem bibliotecas, sem build).

## Estrutura

Todos os arquivos ficam na mesma pasta (sem subpastas), para facilitar o envio ao GitHub:
`index.html`, `iforma-*.html` (uma tela por arquivo), `iforma.css`, `index.css`, `iforma.js`,
imagens `.png`/`.webp` e fontes `.woff2`.

## Como publicar no GitHub Pages

1. Descompacte o zip.
2. No repositório: **Add file → Upload files**, selecione **todos** os arquivos (Ctrl+A) e envie.
3. **Settings → Pages**: *Deploy from a branch*, `main`, `/ (root)`.
4. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## O que funciona no protótipo

- Login e cadastro validam e-mail, senha e confirmação de senha.
- Publicar notícia e denúncia (anônima ou não); o administrador responde e encaminha ao fórum.
- Comentários, curtir/não curtir, republicar e compartilhar.

Tudo fica salvo apenas no navegador de quem está usando (`localStorage`).
Não existe servidor: **o login não é seguro e as senhas nunca são guardadas**, e os anexos
ainda não são enviados. Para uso real é preciso um back-end.
