// Abre o diagrama em tela cheia. Sem JavaScript, o link abre a própria imagem.
const janela = document.createElement('dialog');
janela.innerHTML = '<button type="button">Fechar</button><img alt="">';
document.body.append(janela);
const [botao, imagem] = janela.children;

botao.addEventListener('click', () => janela.close());
for (const link of document.querySelectorAll('.figura a')) {
  link.addEventListener('click', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();
    const pequena = link.querySelector('img');
    imagem.src = link.href;
    imagem.alt = pequena.alt;
    janela.setAttribute('aria-label', pequena.alt);
    janela.showModal();
    janela.scrollTo(0, 0);
  });
}
