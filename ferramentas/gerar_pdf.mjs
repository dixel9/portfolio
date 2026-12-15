// Gera portfolio-diogo-nonato.pdf a partir das três páginas do site.
// Uso: node ferramentas/gerar_pdf.mjs   (precisa do Google Chrome ou do Edge)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const pdf = join(raiz, 'portfolio-diogo-nonato.pdf');
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const navegador = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);
if (!navegador) throw new Error('Chrome e Edge não foram encontrados.');

// Servidor só para este computador: o navegador não lê as páginas quando abertas como arquivo.
const servidor = createServer(async (pedido, resposta) => {
  const arquivo = resolve(raiz, '.' + decodeURIComponent(new URL(pedido.url, 'http://x').pathname));
  try {
    if (!arquivo.startsWith(raiz + sep)) throw new Error('fora da pasta');
    resposta.writeHead(200, { 'content-type': tipos[extname(arquivo)] ?? 'application/octet-stream' }).end(await readFile(arquivo));
  } catch {
    if (!resposta.headersSent) resposta.writeHead(404);
    resposta.end();
  }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));

const perfil = await mkdtemp(join(tmpdir(), 'portfolio-pdf-'));
const chrome = spawn(navegador, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const saiu = new Promise((ok) => chrome.on('exit', ok));
try {
  const porta = await new Promise((ok, erro) => {
    let texto = '';
    chrome.stderr.on('data', (parte) => {
      texto += parte;
      const achou = texto.match(/ws:\/\/127\.0\.0\.1:(\d+)/);
      if (achou) ok(achou[1]);
    });
    setTimeout(() => erro(new Error('O navegador não respondeu.')), 20000).unref();
  });
  const paginas = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
  const canal = new WebSocket(paginas.find((p) => p.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok) => { canal.onopen = ok; });
  const espera = new Map();
  canal.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (id) error ? espera.get(id)[1](new Error(error.message)) : espera.get(id)[0](result);
  };
  let numero = 0;
  const enviar = (method, params = {}) => new Promise((ok, erro) => {
    espera.set(++numero, [ok, erro]);
    canal.send(JSON.stringify({ id: numero, method, params }));
  });

  await enviar('Page.navigate', { url: `http://127.0.0.1:${servidor.address().port}/ferramentas/impressao.html` });
  const limite = Date.now() + 60000;
  while (!(await enviar('Runtime.evaluate', { expression: 'document.documentElement.dataset.pronto' })).result.value) {
    if (Date.now() > limite) throw new Error('A página de impressão não ficou pronta.');
    await new Promise((ok) => setTimeout(ok, 200));
  }
  const { data } = await enviar('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, generateTaggedPDF: true, generateDocumentOutline: true });
  await writeFile(pdf, Buffer.from(data, 'base64'));
  await enviar('Browser.close').catch(() => {});
  canal.close();
  console.log(`PDF gerado: ${pdf} (${(data.length * 0.75 / 1e6).toFixed(1)} MB)`);
} finally {
  chrome.kill();
  servidor.close();
  await saiu;
  await rm(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(() => {});
}
