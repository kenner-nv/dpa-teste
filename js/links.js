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

/* Rede ainda sem endereço (YouTube): "em breve" ao lado do mouse; no toque ou teclado, junto do ícone. */
(() => {
  const botoes = document.querySelectorAll('.soc-breve');
  if (!botoes.length) return;
  const aviso = document.createElement('div');
  aviso.className = 'breve'; aviso.setAttribute('role', 'status'); document.body.append(aviso);
  let some;
  const poe = (x, y) => {
    aviso.textContent = 'Em breve';
    const w = aviso.offsetWidth, h = aviso.offsetHeight;
    aviso.style.left = Math.max(8, Math.min(x + 16, innerWidth - w - 8)) + 'px';
    aviso.style.top = Math.max(8, y - h - 10) + 'px';
    aviso.classList.add('is-on'); clearTimeout(some);
  };
  const tira = (ms = 0) => { clearTimeout(some); some = setTimeout(() => aviso.classList.remove('is-on'), ms); };
  const junto = b => { const r = b.getBoundingClientRect(); poe(r.left + r.width / 2, r.top); };
  botoes.forEach(b => {
    const mouse = e => { if (e.pointerType === 'mouse') poe(e.clientX, e.clientY); };
    b.addEventListener('pointerenter', mouse);
    b.addEventListener('pointermove', mouse);
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') tira(); });
    b.addEventListener('click', e => { e.detail ? poe(e.clientX, e.clientY) : junto(b); if (e.pointerType !== 'mouse') tira(1800); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) junto(b); });
    b.addEventListener('blur', () => tira());
  });
  addEventListener('scroll', () => tira(), { passive: true });
})();
