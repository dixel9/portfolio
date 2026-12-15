# Portfólio de Diogo Nonato

Site com dois projetos de dados feitos para a Vereda, um banco **fictício**: um data warehouse de CRM e um internet banking. Todos os dados são inventados.

É HTML e CSS puros, com um JavaScript pequeno só para ampliar os diagramas. Não há instalação.

## Abrir

No ar em https://dixel9.github.io/portfolio/. No computador, dê dois cliques em `index.html`.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Início |
| `dw-crm.html` | Projeto DW de CRM |
| `internet-banking.html` | Projeto Internet banking |
| `estilo.css` | Visual do site e do PDF |
| `ampliar.js` | Abre o diagrama em tela cheia |
| `imagens\` | Diagramas exportados do Figma e telas capturadas dos projetos |
| `fontes\` | Fonte Inter, sob a licença SIL Open Font License 1.1 |
| `ferramentas\gerar_pdf.mjs` | Gera o PDF a partir das três páginas |
| `portfolio-diogo-nonato.pdf` | Versão para anexar |

## Gerar o PDF de novo

Precisa de Node.js e do Google Chrome ou do Edge. Rode depois de mudar qualquer página:

```powershell
node ferramentas\gerar_pdf.mjs
```
