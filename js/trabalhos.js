/* Página "Todos os trabalhos": menu, filtros, foto ampliada e ponteiro. */
(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('animar');
document.documentElement.classList.toggle('sem-mov', parado);

/* ---------- cabeçalho e menu do celular ---------- */
const hdr = $('#hdr'), burger = $('#burger'), mnav = $('#mnav'), rodape = $('.ftr');
const abreMenu = o => { mnav.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => abreMenu(!mnav.classList.contains('is-open'));
$$('a', mnav).forEach(a => a.addEventListener('click', () => abreMenu(false)));
let ultimo = 0;
const rola = () => {
  const y = scrollY, noAmarelo = rodape.getBoundingClientRect().top <= 44;
  hdr.classList.toggle('on-y', noAmarelo); hdr.classList.toggle('on-light', !noAmarelo);
  if (Math.abs(y - ultimo) < 6) return;
  hdr.classList.toggle('is-hidden', y > ultimo && y > 300); ultimo = y;
};
addEventListener('scroll', rola, { passive: true }); rola();
requestAnimationFrame(() => $('.sec').classList.add('is-on'));

/* ---------- filtros ---------- */
const itens = $$('.tb__g li'), botoes = $$('.tb__f button');
botoes.forEach(b => b.onclick = () => {
  botoes.forEach(x => x.setAttribute('aria-pressed', x === b));
  itens.forEach(li => li.hidden = !!b.dataset.f && li.dataset.c !== b.dataset.f);
});

/* ---------- foto ampliada ---------- */
const lbx = $('#lbx'); let lista = [], i = 0, antes = null;
const mostra = n => { i = (n + lista.length) % lista.length; const im = $('img', lista[i]); $('#lbxI').src = im.src; $('#lbxI').alt = $('#lbxC').textContent = im.alt; };
const fecha = () => { lbx.hidden = true; document.body.style.overflow = ''; antes?.focus(); };
$('.tb__g').onclick = e => { const b = e.target.closest('button'); if (!b) return; antes = b; lista = itens.filter(li => !li.hidden); lbx.hidden = false; document.body.style.overflow = 'hidden'; mostra(lista.indexOf(b.parentNode)); $('#lbxX').focus(); };
$('#lbxX').onclick = fecha; $('#lbxP').onclick = () => mostra(i - 1); $('#lbxN').onclick = () => mostra(i + 1);
lbx.onclick = e => { if (e.target === lbx) fecha(); };
addEventListener('keydown', e => { if (lbx.hidden) return; if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') mostra(i - 1); if (e.key === 'ArrowRight') mostra(i + 1);
  if (e.key === 'Tab') { const f = $$('button', lbx), k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } });

/* ---------- ponteiro em forma de gota ---------- */
if (matchMedia('(hover:hover)').matches && !parado && window.gsap) {
  const c = $('#cursor'), qx = gsap.quickTo(c, 'x', { duration: .4, ease: 'power3' }), qy = gsap.quickTo(c, 'y', { duration: .4, ease: 'power3' });
  addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); c.classList.add('is-on'); });
  document.addEventListener('pointerover', e => { c.classList.toggle('is-k', !!e.target.closest('.ftr')); c.classList.toggle('is-link', !!e.target.closest('a,button')); });
}
})();
