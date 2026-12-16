/* =========================================================
   Mídia Kit DPA · comportamento das páginas
   O conteúdo já vem pronto no HTML (gerar.js). Aqui: tema,
   pedido, filtros, detalhes, fotos e especificações para arte.
   CATEGORIA → FORMATO → PONTOS (regra definida pela DPA)
   ========================================================= */
(() => {
const D = window.KIT, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement, R = raiz.dataset.r || '', M = raiz.dataset.m || '', FID = raiz.dataset.formato || '';
const P = new URLSearchParams(location.search), PARADO = matchMedia('(prefers-reduced-motion: reduce)').matches && !P.has('animar');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const foto = f => !f ? '' : `${R}img/fotos/${f.replace(/\.\w+$/, '.webp')}`;
const zap = (t, n = D.contato.whatsappPadrao) => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const simples = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ZAP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.100-1.100l-.3-.2-3 .8.8-2.900-.2-.3A8 8 0 1 1 12 20Zm4.400-5.800c-.2-.1-1.400-.7-1.600-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.200-.3.200-.5.1a6.500 6.500 0 0 1-3.200-2.800c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.1-.3 0-.5l-.7-1.700c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.900-.9 2.200s.9 2.500 1 2.700c.1.200 1.800 2.800 4.400 3.800 1.700.6 2.300.7 3.100.6.5-.1 1.400-.6 1.600-1.200.2-.6.200-1.100.1-1.200l-.4-.3Z"/></svg>';

/* ---------------- dados ---------------- */
const producao = [...D.producao.categorias, ...D.producao.extras].map(p => ({ ...p, categoria: 'producao', producao: true, pontos: [] }));
const formatos = D.formatos.filter(f => f.ativo !== false).map(f => ({ ...f, pontos: (f.pontos || []).filter(p => p.ativo !== false) }));
const TODOS = [...formatos, ...producao], acha = id => TODOS.find(f => f.id === id);

/* links antigos (#formato/elevador) vão para o endereço novo */
if (!FID && location.hash.startsWith('#formato/')) { const s = D.enderecos[location.hash.slice(9)]; if (s) location.replace(`${s}/${location.protocol === 'file:' ? 'index.html' : ''}${location.search}`); }

/* ================= abertura ================= */
if ($('.ab')) {
  /* o título entra junto com o logo. Se o 3D demorar, não espera por ele */
  if (!PARADO) { $('.ab').classList.add('anima'); setTimeout(() => $('.ab').classList.add('vai'), 900); }
  /* logo 3D: se o navegador não puder desenhar, entra o logo comum */
  window.logo3d({ tela: $('#tela3d'), alvo: $('#alvo3d'), inicio: $('.ab h1'), ano: $('#anoSr').textContent, parado: PARADO, aoComecar: () => $('.ab').classList.add('vai') })
    .catch(e => { console.warn('logo 3D indisponível:', e); $('#tela3d').hidden = true; $('#alvo3d img').hidden = false; });
}

/* ================= tema ================= */
const escuro = () => raiz.dataset.tema === 'escuro';
const rotula = () => { $('#tema').setAttribute('aria-label', escuro() ? 'Usar tema claro' : 'Usar tema escuro'); $('#tema').title = $('#tema').getAttribute('aria-label'); $('meta[name=theme-color]').content = escuro() ? '#111111' : '#ffffff'; };
$('#tema').onclick = () => { escuro() ? delete raiz.dataset.tema : raiz.dataset.tema = 'escuro'; try { localStorage.setItem('dpa-tema', escuro() ? 'escuro' : 'claro'); } catch { /* sem armazenamento */ } rotula(); }; rotula();

/* ================= pedido ================= */
const PEDIDO = 'dpa-pedido';
let pedido = [];
const lePedido = () => { try { pedido = JSON.parse(localStorage.getItem(PEDIDO) || '[]').filter(i => { const n = i.k.split(':')[1]; return acha(i.f) && (n === 'todo' || acha(i.f).pontos.some(q => q.id === n)); }); } catch { /* sem armazenamento */ } };
lePedido();
const tem = k => pedido.some(i => i.k === k);
function alterna(it) { pedido = tem(it.k) ? pedido.filter(i => i.k !== it.k) : [...pedido, it]; try { localStorage.setItem(PEDIDO, JSON.stringify(pedido)); } catch { /* sem armazenamento */ } pinta(); }
/* o pedido guarda só a chave do item; o nome vem sempre dos dados atuais */
const item = i => { const [id, n] = i.k.split(':'), f = acha(id), p = f.pontos.find(q => q.id === n);
  if (!p) return { f, todo: true, n: f.producao ? 'Consultar opções e prazo' : 'Consultar pontos disponíveis' };
  return { f, n: p.nome, bairro: p.bairro && !simples(p.nome).includes(simples(p.bairro.replace('Setor ', ''))) ? p.bairro : '' }; };
/* grupos por formato, na ordem do catálogo */
const grupos = () => TODOS.map(f => ({ f, l: pedido.filter(i => i.f === f.id).map(i => ({ i, ...item(i) })).sort((a, b) => a.i.k.localeCompare(b.i.k, 'pt-BR', { numeric: true })) })).filter(g => g.l.length);
/* mensagem do WhatsApp: *negrito* e uma seção por formato */
function mensagem() {
  const gs = grupos();
  if (!gs.length) return 'Olá! Vim pelo Mídia Kit da DPA e quero um orçamento.';
  const corpo = gs.map(g => `*${g.f.nome.toUpperCase()}*\n${g.l.map(x => `• ${x.n}${x.bairro ? ` (${x.bairro})` : ''}`).join('\n')}`).join('\n\n');
  return `Olá! Vim pelo Mídia Kit da DPA e quero um orçamento para ${plural(pedido.length, 'item', 'itens')}:\n\n${corpo}\n\nPodem confirmar a disponibilidade e os valores?`;
}
function pinta() {
  const n = pedido.length;
  $('#qtd').hidden = !n; $('#qtd').textContent = n; $('#barra').hidden = !n; document.body.classList.toggle('com-barra', n > 0);
  $('#barraTx').textContent = plural(n, 'item no pedido', 'itens no pedido');
  $$('.add').forEach(b => { const on = tem(b.dataset.k); b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ Adicionado' : b.dataset.t; });
  $$('.ln').forEach(l => l.classList.toggle('on', !!$('.add[aria-pressed=true]', l)));
  $('#pedL').innerHTML = n ? grupos().map(g => `<section class="gp"><header><h3>${esc(g.f.nome)}</h3><span>${g.l[0].todo ? '' : plural(g.l.length, 'item', 'itens')}</span></header>${g.l.map(x => `<div class="it"><b>${esc(x.n)}</b><em></em><small>${esc(x.bairro || '')}</small><button type="button" data-tira="${esc(x.i.k)}" aria-label="Remover ${esc(x.n)}, ${esc(g.f.nome)}">Remover</button></div>`).join('')}</section>`).join('') : '<p class="vz">Seu pedido está vazio. Abra um formato e clique em “Adicionar” nos pontos que interessam.</p>';
  $('#pedF').innerHTML = `<a class="bt bt--y bt--g" target="_blank" rel="noopener" href="${zap(mensagem())}">${ZAP}${n ? 'Enviar pedido no WhatsApp' : 'Falar no WhatsApp'}</a>`;
}
$('#pedL').addEventListener('click', e => { const b = e.target.closest('[data-tira]'); if (b) alterna({ k: b.dataset.tira }); });
/* ao voltar pela seta do navegador, a página é reaproveitada: relê o pedido e o tema */
addEventListener('pageshow', e => { if (!e.persisted) return; lePedido(); try { localStorage.getItem('dpa-tema') === 'escuro' ? raiz.dataset.tema = 'escuro' : delete raiz.dataset.tema; } catch { /* sem armazenamento */ } rotula(); pinta(); });

/* ================= janelas ================= */
let antes = null;
const abre = j => { antes = document.activeElement; j.hidden = false; document.body.classList.add('preso'); $('.fx', j).focus(); };
const fecha = j => { j.hidden = true; document.body.classList.toggle('preso', $$('.jan').some(x => !x.hidden)); antes?.focus?.(); };
['#btPed', '#btPed2', '#barraBt'].forEach(s => $(s).onclick = () => { pinta(); abre($('#ped')); });
$$('.jan').forEach(j => j.addEventListener('click', e => { if (e.target === j || e.target.closest('[data-fecha]')) fecha(j); }));
let fotos = [], fi = 0;
const mostra = i => { fi = (i + fotos.length) % fotos.length; $('#lbI').src = fotos[fi].src; $('#lbI').alt = $('#lbC').textContent = fotos[fi].legenda; };
const amplia = (l, i) => { fotos = l; mostra(i); $('#lbP').style.visibility = $('#lbN').style.visibility = l.length > 1 ? '' : 'hidden'; abre($('#lb')); };
$('#lbP').onclick = () => mostra(fi - 1); $('#lbN').onclick = () => mostra(fi + 1);
const trabs = D.portfolio.filter(t => t.ativo !== false).map(t => ({ src: foto(t.foto), legenda: `${t.tipo}: ${t.nome}` }));
/* galeria de trabalhos: 3 linhas, o resto fica no "Mostrar mais" */
if ($('#trabs')) {
  const g = $('#trabs'), mais = $('#trabsMais'), celular = matchMedia('(max-width:820px)'); // mesma largura do kit.css
  const ajusta = () => mais.hidden = g.children.length <= (celular.matches ? 6 : 12);
  g.classList.add('curta'); mais.setAttribute('aria-expanded', 'false'); ajusta(); celular.addEventListener('change', ajusta);
  mais.onclick = () => {
    const curta = g.classList.toggle('curta');
    mais.textContent = curta ? 'Mostrar mais' : 'Mostrar menos'; mais.setAttribute('aria-expanded', String(!curta));
    if (curta) mais.scrollIntoView({ block: 'center' }); // ao recolher, não deixa a pessoa perdida lá embaixo
  };
}
if ($('#trabs')) $('#trabs').onclick = e => { const b = e.target.closest('button'); if (b) amplia(trabs, +b.dataset.i); };
addEventListener('keydown', e => { const j = ['#lb', '#arte', '#ped'].map(s => $(s)).find(x => !x.hidden); if (!j) return;
  if (e.key === 'Escape') fecha(j); if (j.id === 'lb' && e.key === 'ArrowRight') mostra(fi + 1); if (j.id === 'lb' && e.key === 'ArrowLeft') mostra(fi - 1);
  if (e.key === 'Tab') { const f = $$('a[href],button,select', j).filter(x => x.offsetParent && x.style.visibility !== 'hidden'); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } });
let tAv; const avisa = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(() => a.classList.remove('on'), 2200); };

/* ================= tela do formato ================= */
/* ---------- filtros ---------- */
function ligaFiltros(f, el) {
  if (!$('#busca')) return; const ls = $('#ls'), lns = $$('.ln', el), v = id => $(id)?.value || '', sels = $$('.fil select', el);
  const aplica = () => {
    const q = simples(v('#busca').trim()); let n = 0;
    lns.forEach(l => { const p = f.pontos[+l.dataset.i], ok = simples(`${p.nome} ${p.endereco || ''}`).includes(q) && (!v('#fBairro') || p.bairro === v('#fBairro')) && (!v('#fPublico') || p.publico === v('#fPublico')); l.hidden = !ok; n += ok; });
    const o = v('#ordem'), vazio = (a, b) => a == null ? (b == null ? 0 : 1) : b == null ? -1 : a.localeCompare(b, 'pt-BR'); // quem não tem o dado fica no fim
    const cmp = { '': () => 0, bairro: (a, b) => vazio(a.bairro, b.bairro), publico: (a, b) => vazio(a.publico, b.publico) }[o];
    [...lns].sort((a, b) => cmp(f.pontos[+a.dataset.i], f.pontos[+b.dataset.i]) || a.dataset.i - b.dataset.i).forEach(l => ls.append(l));
    sels.forEach(s => (s.closest('.ord') || s).classList.toggle('on', !!s.value)); const filtra = q || v('#fBairro') || v('#fPublico');
    $('#res').textContent = [filtra && `Mostrando ${n} de ${plural(lns.length, 'ponto', 'pontos')}`, o && `${filtra ? 'ordenados' : 'Ordenados'} por ${$('#ordem').selectedOptions[0].text.toLowerCase()}`].filter(Boolean).join(', '); $('#limpa').hidden = !filtra && !o; $('#limpa').textContent = filtra ? 'Limpar filtros' : 'Voltar à ordem original'; $('#vz').hidden = n > 0; ls.hidden = !n;
  };
  $('#busca').oninput = aplica; sels.forEach(s => s.onchange = aplica); $('#limpa').onclick = () => { $('#busca').value = ''; sels.forEach(s => s.value = ''); aplica(); $('#busca').focus(); };
}

/* ---------- especificações para arte ----------
   A arte pode estar no formato (vale para todos os pontos, como Outdoor)
   ou em cada ponto (telas, totens, painéis de LED). */
const num = v => Number(v).toLocaleString('pt-BR'), medida = c => c.un === 'prop' ? `Proporção ${c.w}:${c.h}` : c.un === 'px' ? `${c.w} × ${c.h} px` : `${num(c.w)} × ${num(c.h)} ${c.un}`;
const proporcao = c => { if (c.un === 'prop') return ''; let a = Math.round(c.w * 1000), b = Math.round(c.h * 1000); const x = a, y = b; while (b) [a, b] = [b, a % b]; const p = [x / a, y / a]; return Math.max(...p) <= 21 ? `, proporção ${p.join(':')}` : ''; };
const posicao = c => c.w === c.h ? 'Quadrada' : c.w > c.h ? 'Horizontal' : 'Vertical';
const CAMPOS = [['arquivo', 'Arquivo'], ['duracao', 'Duração'], ['som', 'Som'], ['fps', 'Quadros por segundo'], ['material', 'Material']];
let arteF, arteI, arteA;
function abreArte(f, i) {
  arteF = f; const l = f.pontos.map((p, k) => k).filter(k => f.pontos[k].arte);
  arteI = i !== '' && i != null ? +i : l.find(k => pedido.some(x => x.k.split(':')[1] === f.pontos[k].id)) ?? l[0]; pintaArte(); abre($('#arte'));
}
function pintaArte() {
  const f = arteF, l = f.pontos.map((p, k) => k).filter(k => f.pontos[k].arte), p = l.length ? f.pontos[arteI] : null, a = arteA = p ? p.arte : f.arte, onde = p ? `${f.nome}, ${p.nome}` : f.nome;
  $('#arteL').innerHTML = (p ? `<label class="esc">${f.veiculo ? 'Qual peça você vai enviar?' : 'Em qual local a arte vai aparecer?'}<select id="arteP">${l.map(k => `<option value="${k}"${k === arteI ? ' selected' : ''}>${esc(f.pontos[k].nome)}</option>`).join('')}</select></label>` : `<p class="esc">${esc(f.nome)}</p>`)
    + (a ? `${a.pecas?.length ? `<div class="sp">${a.pecas.map((c, k) => { const e = Math.min(110 / c.w, 104 / c.h); return `<div class="pc"><div class="pc__d" aria-hidden="true"><i style="width:${Math.max(4, c.w * e)}px;height:${Math.max(4, c.h * e)}px"></i></div><div><h3>${esc(c.nome || posicao(c))}</h3><strong>${medida(c)}</strong><p>${c.nome ? posicao(c) : 'Medida da peça'}${proporcao(c)}</p>${c.nota ? `<p>${esc(c.nota)}</p>` : ''}${c.un === 'prop' ? '' : `<button class="bt bt--c" type="button" data-gab="${k}">Baixar gabarito</button>`}</div></div>`; }).join('')}</div>` : ''}
      ${CAMPOS.some(([k]) => a[k]) ? `<dl class="sp fi">${CAMPOS.filter(([k]) => a[k]).map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(a[k])}</dd></div>`).join('')}</dl>` : ''}${a.nota ? `<p class="dica">${esc(a.nota)}</p>` : ''}<p class="dica">No WhatsApp, envie a arte como documento para não perder qualidade.</p>`
      : `<div class="sp fi"><p style="grid-column:1/-1">${esc(f.arteNota || 'As medidas deste formato são informadas pela equipe da DPA.')}</p></div>`);
  $('#arteF').innerHTML = `<a class="bt bt--y" target="_blank" rel="noopener" href="${zap(a ? `Olá! Quero enviar a arte para ${onde}.` : `Olá! Preciso das especificações de arte para ${onde}.`)}">${ZAP}${a ? 'Enviar arte' : 'Pedir especificações'}</a>${a ? '<button class="bt bt--c" type="button" data-cop>Copiar especificações</button>' : ''}`;
}
$('#arte').addEventListener('change', e => { if (e.target.id === 'arteP') { arteI = +e.target.value; pintaArte(); $('#arteP').focus(); } });
$('#arte').addEventListener('click', e => { const g = e.target.closest('[data-gab]'); if (g) return gabarito(arteA.pecas[+g.dataset.gab]);
  if (e.target.closest('[data-cop]')) { const a = arteA, t = [`Especificações para arte: ${arteF.nome}${arteF.pontos[arteI]?.arte ? `, ${arteF.pontos[arteI].nome}` : ''}`, ...(a.pecas || []).map(c => `${c.nome || posicao(c)}: ${medida(c)}`), ...CAMPOS.filter(([k]) => a[k]).map(([k, n]) => `${n}: ${a[k]}`)].join('\n');
    (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => avisa('Especificações copiadas'), () => prompt('Copie as especificações:', t)); } });
/* tela: PNG no tamanho exato. Impresso: SVG em escala 1:10 (metros) ou tamanho real (centímetros) */
function gabarito(c) {
  const tela = c.un === 'px', k = tela ? 1 : c.un === 'm' ? 100 : 10, w = c.w * k, h = c.h * k, m = Math.min(w, h), nome = `gabarito-dpa-${medida(c).replace(/\s/g, '').replace('×', 'x')}`, esp = m / 150;
  const l1 = medida(c), l2 = tela ? 'Tamanho exato do arquivo' : c.un === 'm' ? 'Escala 1:10' : 'Tamanho real', fs = Math.min(w / (l1.length * .62), h / 5, m / 4);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}${tela ? '' : 'mm'}" height="${h}${tela ? '' : 'mm'}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/><g id="guias" fill="none" stroke="#F6C612" stroke-width="${esp}"><rect x="${esp / 2}" y="${esp / 2}" width="${w - esp}" height="${h - esp}"/><path stroke-width="${esp / 2}" d="M0 0 ${w} ${h}M${w} 0 0 ${h}M${w / 2} 0V${h}M0 ${h / 2}H${w}"/></g><g id="medida" font-family="Arial,sans-serif" text-anchor="middle" fill="#111"><text x="${w / 2}" y="${h / 2 - fs * .15}" font-size="${fs}" font-weight="700">${l1}</text><text x="${w / 2}" y="${h / 2 + fs * .8}" font-size="${fs * .5}">${l2}</text></g></svg>`;
  const baixa = (b, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); avisa('Gabarito baixado'); }, arq = new Blob([svg], { type: 'image/svg+xml' });
  if (!tela) return baixa(arq, '.svg');
  const im = new Image(), u = URL.createObjectURL(arq); im.onload = () => { const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u); q.toBlob(b => baixa(b, '.png')); }; im.src = u;
}

const F = FID && acha(FID);
if (F) {
  const el = $('#formato');
  ligaFiltros(F, el);
  el.onclick = e => { let b = e.target.closest('button');
    if (!b) { const l = e.target.closest('.ln.abre'); if (!l || e.target.closest('a,.det') || String(getSelection())) return; b = $('[data-det]', l); } // clicar na linha também abre
    if ('det' in b.dataset) { const l = b.closest('.ln'), on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); $('.det', l).hidden = !on; return; }
    if ('arte' in b.dataset) return abreArte(F, b.dataset.arte);
    if ('copia' in b.dataset) { const u = location.href.replace(/\?animar(?=#|$)/, '').replace(/\/index\.html(?=[#?]|$)/, '/'); return (navigator.clipboard?.writeText(u) || Promise.reject()).then(() => avisa('Link copiado'), () => prompt('Copie o link:', u)); }
    if (b.dataset.foto) { const p = F.pontos[+b.dataset.foto]; return amplia([{ src: foto(p.foto), legenda: p.nome }], 0); }
    if (b.dataset.gal) return amplia(F.fotos.map(x => ({ src: foto(x), legenda: F.nome })), +b.dataset.gal);
    if (b.dataset.k) alterna({ k: b.dataset.k, f: F.id }); };
}

/* ================= menu: sublinha onde a pessoa está ================= */
const links = $$('#nav a');
function marca() { let at = null;
  if (F) at = F.categoria; else links.forEach(a => { const s = document.getElementById(a.dataset.s); if (s && s.getBoundingClientRect().top < innerHeight * .35) at = a.dataset.s; });
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 80 && !F) at = 'contato';
  links.forEach(a => { const on = a.dataset.s === at; if (on && !a.hasAttribute('aria-current') && innerWidth < 821) a.parentNode.scrollLeft = a.offsetLeft - 50; a.toggleAttribute('aria-current', on); }); }
addEventListener('scroll', marca, { passive: true }); marca(); pinta();
})();
