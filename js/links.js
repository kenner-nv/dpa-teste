/* Ajusta os links entre páginas em dois casos:
   - aberto por arquivo (dois cliques): pasta/ precisa virar pasta/index.html;
   - revisão com ?animar: leva o ?animar para a próxima página. */
(() => {
  const anima = new URLSearchParams(location.search).has('animar'), arquivo = location.protocol === 'file:';
  if (!anima && !arquivo) return;
  document.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href'); if (/^(#|[a-z]+:|\/\/)/i.test(h)) return;
    let [caminho, ancora] = h.split('#'); caminho = caminho.split('?')[0];
    if (arquivo && (caminho === '' || caminho.endsWith('/'))) caminho += 'index.html';
    a.setAttribute('href', caminho + (anima ? '?animar' : '') + (ancora !== undefined ? '#' + ancora : ''));
  });
})();
