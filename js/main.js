/* =========================================================
   DPA Comunica — interações do site
   O conteúdo já vem pronto no HTML (gerar.js). Aqui só o movimento.
   ========================================================= */
const PALAVRAS = SITE.palavras, PASSOS = SITE.etapas;
const $ = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];
const pad = n => String(n).padStart(2,'0');
/* respeita quem desliga animações no sistema; ?animar na URL força o movimento (revisão) */
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('animar');
document.documentElement.classList.toggle('sem-mov', REDUCED);
const HAS_GSAP = typeof window.gsap !== 'undefined';
const WA = SITE.whatsapp;

const SVGNS = 'http://www.w3.org/2000/svg';
const jans = ['d','p','a'].map(k => $(`.hl-${k} .jan`)); // janelas d, p, a
const fotoJan = (j,i) => { const g = document.createElementNS(SVGNS,'g'), im = document.createElementNS(SVGNS,'image');
  im.setAttribute('href', `img/hero/${SITE.fotos[j][i]}.webp`); im.setAttribute('x', +jans[j].dataset.x - 12); im.setAttribute('y', +jans[j].dataset.y - 12);
  im.setAttribute('width', 404); im.setAttribute('height', 404); im.setAttribute('preserveAspectRatio','xMidYMid slice'); g.append(im); return g; };
jans.forEach((g,j) => g.append(fotoJan(j,0)));
const TRAB = SITE.trabalhos;

/* ---------------- carrossel: monta ---------------- */
const stage = $('#stage'), rail = $('#rail');
const slides = $$('.slide', stage);
function fitTitles(){
  slides.forEach(sl => {
    const ts = $$('.slide__title', sl), t = ts[0]; ts.forEach(x => x.style.fontSize = '');
    const avail = stage.clientWidth * .935, w = t.scrollWidth;
    if (w > avail){ const fs = (parseFloat(getComputedStyle(t).fontSize) * avail / w) + 'px'; ts.forEach(x => x.style.fontSize = fs); }
  });
}

/* ---------------- menu no celular ---------------- */
const burger = $('#burger'), mnav = $('#mnav');
burger.onclick = () => { const o = !mnav.classList.contains('is-open'); mnav.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o); };
$$('a', mnav).forEach(a => a.addEventListener('click', () => { mnav.classList.remove('is-open'); burger.setAttribute('aria-expanded', false); }));

initPlanner();
if (HAS_GSAP) init(); else fallback();

function fallback(){
  const w0 = $('.word__w'); $('#word').style.width = w0.offsetWidth + 'px'; $$('.word__w').forEach((w,i) => w.style.visibility = i ? 'hidden' : 'visible');
  slides[0].classList.add('is-on'); $('#fxTrack').children[TRAB].classList.add('is-on');
  $$('[data-count]').forEach(e => e.textContent = (+e.dataset.count).toLocaleString('pt-BR'));
  $$('.hl').forEach(h => h.classList.add('is-on'));
}

function init(){
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('js');
  const E = 'expo.out', EIO = 'expo.inOut';

  /* ---------- rolagem suave ---------- */
  let lenis = null;
  if (!REDUCED && window.Lenis){
    lenis = new Lenis({ lerp:.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToEl = el => lenis ? lenis.scrollTo(el, { duration: 1.5, easing: t => 1 - Math.pow(1 - t, 4) }) : el.scrollIntoView({ behavior:'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
    e.preventDefault(); scrollToEl(el);
  }));

  /* =====================================================
     HERO — o logo é o layout. Leitura: dpa → título → faixa → texto → ação
     ===================================================== */
  const word = $('#word'), band = $('#wordBand'), hero = $('.hero');
  const words = $$('.word__w'), larg = i => words[i].offsetWidth, letras = i => $$('.ch', words[i]);
  let wi = 0;
  const bolas = { d: $('.hl-d .bola'), p: $('.hl-p .bola'), a: $('.hl-a .bola') }, fotos0 = jans.map(g => g.firstElementChild);
  const t1 = $$('#t1 .ch'), l2 = $$('.ln1__in')[1];
  gsap.set(t1, { yPercent: 135, rotate: 9 }); gsap.set(l2, { yPercent: 130 });
  gsap.set($$('.ch', word), { yPercent: 130 });
  const deitada = innerWidth < 821, eixo = deitada ? 'scaleX' : 'scaleY'; // a linha é vertical no computador e horizontal no celular
  gsap.set(band, { scaleX: 0 }); gsap.set('#heroLine', { [eixo]: 0 });
  gsap.set(['.hero__lead','.hero__ctas .btn'], { y: 34, opacity: 0 });
  /* ponto de partida: uma gota só, no centro. As três letras estão empilhadas nela */
  const E0 = .34, orig = k => bolas[k].dataset.o;
  gsap.set(bolas.p, { svgOrigin: orig('p'), scale: 0, rotate: -180 });
  gsap.set(bolas.d, { svgOrigin: orig('d'), scale: E0, rotate: -360, x: 612, opacity: 0 });
  gsap.set(bolas.a, { svgOrigin: orig('a'), scale: E0, rotate: 360, x: -610, opacity: 0 });
  gsap.set('.hl-d .haste', { scaleY: 0, transformOrigin: '50% 100%' }); gsap.set('.hl-p .haste', { scaleY: 0, transformOrigin: '50% 0%' });
  gsap.set(fotos0, { y: j => j === 1 ? -420 : 420 });
  gsap.set('.hdr', { yPercent: -130 });
  document.body.classList.add('pronto');
  /* largura do título pela palavra mais longa: o conjunto não anda quando a palavra troca */
  const medeTitulo = () => { const b = word.getBoundingClientRect().left - $('.hero__title').getBoundingClientRect().left; $('.hero__title').style.setProperty('--tw', Math.ceil(Math.max($('#t1').lastElementChild.getBoundingClientRect().width, b + Math.max(...words.map((_, i) => larg(i))) * 1.03)) + 'px'); };
  const intro = () => {
    word.style.width = larg(0) + 'px'; medeTitulo();
    const cor = $('#heroCor'), hb = hero.getBoundingClientRect(), pb = $('#heroLogo').getBoundingClientRect(), vb = $('#heroLogo').viewBox.baseVal, k = pb.width / vb.width;
    const cx = pb.left - hb.left + (1015 - vb.x) * k, cy = pb.top - hb.top + (752 - vb.y) * k;
    const cheia = 2.5 * Math.hypot(Math.max(cx, hb.width - cx), Math.max(cy, hb.height - cy)) / 100;
    gsap.set(cor, { left: cx - 50, top: cy - 50, scale: 0, rotate: -120 });
    const tl = gsap.timeline({ defaults: { ease: E }, onComplete: () => { document.body.classList.remove('is-intro'); startWords(); } });
    // 1. a gota da marca nasce no escuro e o amarelo toma a tela
    tl.to(cor, { scale: 592 * k * E0 * 1.9 / 100, rotate: 0, duration: .75, ease: 'back.out(1.5)' }, .1)
      .to(bolas.p, { scale: E0, duration: .6, ease: 'back.out(1.7)' }, .25)
      .to(cor, { scale: cheia, rotate: 90, duration: 1.05, ease: 'expo.inOut' }, .78)
      // 2. ela se divide em três, que giram até virar d, p, a
      .set([bolas.d, bolas.a], { opacity: 1 }, 1.55)
      .to(bolas.p, { scale: 1, rotate: 0, duration: 1.25, ease: 'expo.inOut' }, 1.12)
      .to(bolas.d, { scale: 1, rotate: 0, x: 0, duration: 1.25, ease: 'expo.inOut' }, 1.2)
      .to(bolas.a, { scale: 1, rotate: 0, x: 0, duration: 1.25, ease: 'expo.inOut' }, 1.28)
      // 3. as hastes disparam e as fotos entram nas letras
      .to('.hl-d .haste', { scaleY: 1, duration: .75 }, 2.22)
      .to('.hl-p .haste', { scaleY: 1, duration: .75 }, 2.3)
      .to(fotos0, { y: 0, duration: 1.05, stagger: .1, ease: EIO }, 1.95)
      // 4. título letra por letra, faixa da palavra, linha que leva ao texto
      .to(t1, { yPercent: 0, rotate: 0, duration: .95, stagger: .03 }, 2.35)
      .to(l2, { yPercent: 0, duration: .95 }, 2.55)
      .to(band, { scaleX: 1, duration: .7, ease: EIO }, 2.6)
      .to(letras(0), { yPercent: 0, duration: .85, stagger: .035 }, 2.95)
      .to('#heroLine', { [eixo]: 1, duration: 1, ease: EIO, clearProps: 'transform' }, 2.6)
      .to(['.hero__lead','.hero__ctas .btn'], { y: 0, opacity: 1, duration: .95, stagger: .09, clearProps: 'transform' }, 3.05)
      .to('.hdr', { yPercent: 0, duration: 1, clearProps: 'transform' }, 2.75)
      .add(() => { hero.classList.add('ja-abriu'); cor.remove(); lenis?.start(); }, 2.9);
    tl.timeScale(1.85); // ritmo geral da entrada: cerca de 2s
    /* quem chega de outra página direto numa seção (ex.: /#midia-kit) não espera a abertura */
    const ancora = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (REDUCED || ancora) tl.progress(1);
    /* animações desligadas no sistema: sem deslizar nem girar, só aparece aos poucos (opacidade) */
    if (REDUCED && !ancora){
      const alvos = ['.hdr', '#heroLogo', '.hero__title', '.hero__lead', '.hero__ctas'].map(s => $(s)).filter(Boolean);
      const veu = document.createElement('div'); // cortina escura que clareia, em vez de o amarelo surgir de uma vez
      veu.style.cssText = 'position:absolute;inset:0;background:var(--ink);z-index:5;pointer-events:none'; hero.append(veu);
      gsap.to(veu, { opacity: 0, duration: 1.3, ease: 'power1.inOut', onComplete: () => veu.remove() });
      gsap.fromTo(alvos, { opacity: 0 }, { opacity: 1, duration: 1.1, stagger: .22, delay: .25, ease: 'power1.out', clearProps: 'opacity' });
    }
    if (ancora) requestAnimationFrame(() => { ScrollTrigger.refresh(); ancora.scrollIntoView(); });
  };
  (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(intro));

  /* a palavra troca a cada 2s; a cada troca, UMA letra do logo recebe foto nova (d, p, a, d...) */
  const RITMO = 2000;
  const heroVisible = () => hero.getBoundingClientRect().bottom > 0; // medido na hora: vale também no topo exato da página
  let wordTimer = null, wtl = null, vez = 0;
  const fotoDe = [0,0,0];
  function nextWord(){
    if (wtl) wtl.progress(1);
    const prev = wi, j = vez; wi = (wi + 1) % PALAVRAS.length; vez = (vez + 1) % 3;
    fotoDe[j] = (fotoDe[j] + 1) % SITE.fotos[j].length;
    const velha = jans[j].firstElementChild, nova = fotoJan(j, fotoDe[j]), sobe = j === 1 ? -402 : 402; if (REDUCED) nova.style.opacity = '0'; jans[j].append(nova); // já nasce invisível: sem piscar antes da fusão
    const tl = wtl = gsap.timeline({ defaults: { ease: E }, onComplete: () => { velha.remove(); wtl = null; } });
    if (REDUCED){ // sem movimento: palavra e foto trocam por fusão suave (só opacidade)
      const dePrev = letras(prev), deNova = letras(wi);
      gsap.set(nova, { y: 0, opacity: 0 });
      tl.to(dePrev, { opacity: 0, duration: .35, ease: 'power1.out' }, 0)
        .to(nova, { opacity: 1, duration: .9, ease: 'power1.inOut' }, 0)
        .set(dePrev, { yPercent: 130, opacity: 1 }, .35)
        .set(word, { width: larg(wi) }, .35)
        .fromTo(deNova, { yPercent: 0, opacity: 0 }, { opacity: 1, duration: .45, ease: 'power1.in' }, .35);
      preparaProxima(); return;
    }
    tl.to(letras(prev), { yPercent: -130, duration: .28, stagger: .014, ease: 'power3.in' }, 0)
      .to(word, { width: larg(wi), duration: .42, ease: 'power3.inOut' }, .16)
      .fromTo(letras(wi), { yPercent: 130 }, { yPercent: 0, duration: .5, stagger: .02 }, .34)
      .fromTo(nova, { y: sobe }, { y: 0, duration: .85, ease: EIO }, 0)
      .to(velha, { y: -sobe, duration: .85, ease: EIO }, 0);
    if (REDUCED) tl.progress(1); // sem movimento: só troca a palavra e a foto
    preparaProxima();
  }
  /* baixa só a foto que entra na próxima troca, não todas de uma vez */
  const preparaProxima = () => { const l = SITE.fotos[vez]; new Image().src = `img/hero/${l[(fotoDe[vez] + 1) % l.length]}.webp`; };
  const startWords = () => { clearInterval(wordTimer);
    preparaProxima();
    wordTimer = setInterval(() => heroVisible() && !document.hidden && nextWord(), RITMO); };
  addEventListener('resize', () => { word.style.width = larg(wi) + 'px'; medeTitulo(); });
  /* as fotos acompanham o mouse de leve dentro das letras */
  if (matchMedia('(hover:hover)').matches && !REDUCED){
    const q = jans.map((g,j) => [gsap.quickTo(g, 'x', { duration: 1, ease: 'power3' }), gsap.quickTo(g, 'y', { duration: 1, ease: 'power3' })]);
    hero.addEventListener('pointermove', e => q.forEach(([x,y]) => { x((e.clientX/innerWidth - .5) * -20); y((e.clientY/innerHeight - .5) * -20); }));
  }

  /* ---------- faixa de serviços (velocidade constante, para dar tempo de ler) ---------- */
  gsap.to('#ticker', { xPercent: -50, duration: 95, ease: 'none', repeat: -1 });

  /* ---------- cabeçalho ---------- */
  const hdr = $('#hdr'); let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const y = s.scroll(); if (Math.abs(y - lastY) < 6) return;
    hdr.classList.toggle('is-hidden', y > lastY && y > 300 && !document.body.classList.contains('is-pinned')); lastY = y;
  }});

  $$('.sec').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => el.classList.add('is-on') }));
  /* ---------- revelações padrão ---------- */
  $$('.rv').forEach(el => gsap.fromTo(el, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: E, scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('.hl').forEach(h => ScrollTrigger.create({ trigger: h, start: 'top 85%', once: true, onEnter: () => h.classList.add('is-on') }));
  $$('[data-count]').forEach(el => { const o = { v: 0 }, to = +el.dataset.count;
    gsap.to(o, { v: to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('pt-BR') }); });
  gsap.fromTo('.bx', { y: 40, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: 1.1, stagger: .08, ease: E, scrollTrigger: { trigger: '.about__bento', start: 'top 85%' } });
  gsap.fromTo('.mvv__p', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .08, ease: E, clearProps: 'transform', scrollTrigger: { trigger: '.mvv', start: 'top 88%' } });

  /* ---------- mosaico: monta em sequência, reage ao mouse e respira sozinho ---------- */
  const mos = $('#mos'), mps = $$('.mp', mos); let mosOn = false;
  gsap.fromTo('.mp--l path', { scale: .2, rotate: i => [-90, 90, -90][i], opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, rotate: 0, opacity: 1, duration: 1.3, stagger: .16, ease: EIO, clearProps: 'transform', scrollTrigger: { trigger: mos, start: 'top 72%' } });
  gsap.fromTo('.mp--f image', { yPercent: i => i ? 100 : -100 }, { yPercent: 0, duration: 1.3, stagger: .15, ease: EIO, clearProps: 'transform', scrollTrigger: { trigger: mos, start: 'top 72%' } });
  const gira = g => { g.dataset.g = +g.dataset.g + 90; g.style.transform = `rotate(${g.dataset.g}deg)`; };
  mps.forEach(m => m.addEventListener('pointerenter', () => { const g = $('.gira', m); if (g) gira(g); }));
  ScrollTrigger.create({ trigger: mos, start: 'top 70%', end: 'bottom 20%', onToggle: s => mosOn = s.isActive });
  if (!REDUCED) setInterval(() => { if (mosOn && !document.hidden && !mos.matches(':hover')) gira(gsap.utils.random($$('.gira', mos))); }, 2200);

  /* =====================================================
     SERVIÇOS — carrossel "A Faixa"
     imagem → faixa → título nasce da faixa → informações → logo
     ===================================================== */
  fitTitles(); addEventListener('resize', fitTitles);
  const prog = $('#prog'), now = $('#svcNow'), railBtns = $$('button', rail);
  let cur = -1, busy = null, auto = null, inView = false, hover = false;
  const parts = sl => ({ img: $('.slide__img', sl), pic: $('.slide__img img', sl), band: $('.slide__band', sl),
    chars: $$('.slide__tmask .ch', sl), info: $$('.reveal', sl), logo: $('.slide__logo', sl), tag: $$('.slide__tag span', sl) });
  slides.forEach(sl => { const p = parts(sl);
    gsap.set(p.band, { scaleX: 0 }); gsap.set(p.chars, { yPercent: 112 }); 
    gsap.set(p.info, { y: 18, opacity: 0 }); gsap.set(p.logo, { opacity: 0, scale: .7, rotate: -8 }); gsap.set(p.tag, { y: -10, opacity: 0 }); });
  const setCounter = i => {
    const nx = document.createElement('span'); nx.textContent = pad(i+1);
    const old = now.firstElementChild || Object.assign(document.createElement('span'), { textContent: now.textContent });
    now.textContent = ''; now.append(old, nx);
    gsap.fromTo([old, nx], { yPercent: 0 }, { yPercent: -100, duration: .8, ease: EIO, onComplete: () => { old.remove(); gsap.set(nx, { yPercent: 0 }); } });
  };
  function go(i, dir = 1){
    i = (i + slides.length) % slides.length; if (i === cur) return;
    if (busy) busy.progress(1);
    const prev = cur >= 0 ? slides[cur] : null, next = slides[i], P = prev && parts(prev), N = parts(next);
    cur = i;
    railBtns.forEach((b,k) => b.classList.toggle('is-on', k === i));
    rail.scrollTo({ left: railBtns[i].offsetLeft - rail.clientWidth/2 + railBtns[i].offsetWidth/2, behavior: 'smooth' });
    slides.forEach(s => s.setAttribute('aria-hidden', s !== next));
    prev ? setCounter(i) : now.textContent = pad(i+1);
    auto?.kill(); gsap.set(prog, { scaleX: 0 });
    next.classList.add('is-on'); gsap.set(next, { zIndex: 2 }); if (prev) gsap.set(prev, { zIndex: 1 });
    const tl = gsap.timeline({ defaults: { ease: E }, onComplete: () => { busy = null; prev?.classList.remove('is-on'); startAuto(); } });
    if (prev){
      tl.to(P.info, { y: -10, opacity: 0, duration: .35, stagger: .03, ease: 'power2.in' }, 0)
        .to([P.logo, ...P.tag], { opacity: 0, duration: .3 }, 0)
        .to(P.chars, { yPercent: 112, duration: .5, stagger: { each: .012, from: 'end' }, ease: 'expo.in' }, .05)
        .to(P.band, { scaleX: 0, transformOrigin: dir > 0 ? 'right' : 'left', duration: .7, ease: 'expo.in' }, .25);
    }
    const t0 = prev ? .55 : 0;
    tl.fromTo(N.img, { clipPath: dir > 0 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EIO }, t0)
      .fromTo(N.pic, { scale: 1.2, xPercent: dir * 4 }, { scale: 1, xPercent: 0, duration: 2.2 }, t0)
      .fromTo(N.band, { scaleX: 0, transformOrigin: dir > 0 ? 'left' : 'right' }, { scaleX: 1, duration: 1, ease: EIO }, t0 + .45)
      .fromTo(N.chars, { yPercent: 112 }, { yPercent: 0, duration: 1.05, stagger: .028 }, t0 + 1.0)
      .fromTo(N.tag, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .06 }, t0 + 1.05)
      .fromTo(N.info, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .07 }, t0 + 1.3)
      .fromTo(N.logo, { opacity: 0, scale: .7, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.6)' }, t0 + 1.65);
    busy = tl;
  }
  function startAuto(){ auto?.kill(); auto = gsap.fromTo(prog, { scaleX: 0 }, { scaleX: 1, duration: 7, ease: 'none', paused: !(inView && !hover), onComplete: () => go(cur + 1, 1) }); }
  const sync = () => { if (auto) (inView && !hover) ? auto.play() : auto.pause(); };
  $('#svcNext').onclick = () => go(cur + 1, 1);
  $('#svcPrev').onclick = () => go(cur - 1, -1);
  railBtns.forEach(b => b.onclick = () => { const i = +b.dataset.i; go(i, i >= cur ? 1 : -1); });
  stage.addEventListener('mouseenter', () => { hover = true; sync(); });
  stage.addEventListener('mouseleave', () => { hover = false; sync(); });
  addEventListener('keydown', e => { if (!inView) return; if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1); });
  let sx = null;
  stage.addEventListener('pointerdown', e => sx = e.clientX);
  stage.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (e.button > 0) return; // arrastar escolhe a direção; um clique simples avança
    d > 50 ? go(cur - 1, -1) : go(cur + 1, 1); });
  ScrollTrigger.create({ trigger: stage, start: 'top 70%', end: 'bottom 25%',
    onEnter: () => { inView = true; cur < 0 ? go(0) : sync(); }, onEnterBack: () => { inView = true; sync(); },
    onLeave: () => { inView = false; sync(); }, onLeaveBack: () => { inView = false; sync(); } });

  /* =====================================================
     MÉTODO — a tela fica fixa enquanto as etapas avançam
     ===================================================== */
  const mN = $('#mstepN'), mT = $('#mstepT'), mP = $('#mstepP'), mI = $('#mstepI'), mLis = $$('#mtrack li'), mbar = $('#mbar');
  let mCur = 0, mTl;
  function setStep(i){
    if (i === mCur) return; const dir = i > mCur ? 1 : -1; mCur = i;
    mLis.forEach((li,k) => { li.classList.toggle('is-on', k === i); li.classList.toggle('is-done', k < i); });
    if (mTl) mTl.kill(); // rolagem rápida: a troca nova não briga com a anterior
    mTl = gsap.timeline({ defaults: { ease: E } })
      .to([mN, mT], { yPercent: -110 * dir, duration: .4, ease: 'expo.in' }, 0)
      .to(mP, { opacity: 0, y: -10 * dir, duration: .3, ease: 'power2.in' }, 0)
      .add(() => { mN.textContent = pad(i+1); mT.textContent = PASSOS[i][0]; mP.textContent = PASSOS[i][1]; mI.innerHTML = PASSOS[i][2]; }, .4)
      .to(mI, { scale: .3, opacity: 0, duration: .3, ease: 'power2.in' }, .08)
      .fromTo(mI, { scale: .3, opacity: 0, rotate: -40 * dir }, { scale: 1, opacity: 1, rotate: 0, duration: .8, ease: 'back.out(1.8)', immediateRender: false }, .42)
      .fromTo([mN, mT], { yPercent: 110 * dir }, { yPercent: 0, duration: .9, stagger: .06, immediateRender: false }, .4)
      .fromTo(mP, { opacity: 0, y: 12 * dir }, { opacity: 1, y: 0, duration: .8, immediateRender: false }, .55);
  }
  const mST = ScrollTrigger.create({
    trigger: '#metodo', start: 'top top', end: 'bottom bottom', scrub: true, // 200px por troca = 2 giros da roda; o conteúdo fica 'sticky'
    onToggle: s => document.body.classList.toggle('is-pinned', s.isActive),
    onUpdate: s => { gsap.set(mbar, { scaleX: s.progress }); setStep(Math.min(4, Math.floor(s.progress * 4 + .03))); }
  });
  mLis.forEach((li,i) => li.onclick = () => { const y = mST.start + i / 4 * (mST.end - mST.start); lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); });
  gsap.fromTo('.mstep', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: E, scrollTrigger: { trigger: '#metodo', start: 'top 70%' } });

  /* =====================================================
     TRABALHOS — faixas: a do centro se abre, as outras esperam ao lado
     ===================================================== */
  const fx = $('#fx'), tr = $('#fxTrack'), its = $$('.fx__it'), dots = $$('#fxDots button'), N = TRAB;
  /* as fotos das faixas só são baixadas quando a seção está chegando */
  const perto = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $$('img', fx).forEach(im => im.loading = 'eager'); perto.disconnect(); } }, { rootMargin: '1200px 0px' });
  perto.observe(fx);
  let fi = N, fTimer = null, fIn = false, fHover = false, fBusy = false, fPronto = false;
  function medir(){ const v = fx.clientWidth, cel = v < 821, gut = parseFloat(getComputedStyle($('.wrap')).paddingLeft);
    fx.style.setProperty('--wa', (cel ? v - 2*gut : Math.min(v * .6, 1080)) + 'px'); fx.style.setProperty('--ws', (cel ? v * .4 : Math.max(120, v * .135)) + 'px'); }
  function por(anima = true){
    const cs = getComputedStyle(fx), wa = parseFloat(cs.getPropertyValue('--wa')), ws = parseFloat(cs.getPropertyValue('--ws')), gp = parseFloat(cs.getPropertyValue('--fg'));
    if (!anima) fx.classList.add('no-tr');
    its.forEach((el,k) => el.classList.toggle('is-on', k === fi));
    tr.style.transform = `translate3d(${fx.clientWidth/2 - fi*(ws+gp) - wa/2}px,0,0)`;
    dots.forEach((d,k) => d.classList.toggle('is-on', k === fi % N));
    if (!anima){ void fx.offsetWidth; fx.classList.remove('no-tr'); }
  }
  function fxGo(i){ if (fBusy || !fPronto) return; fBusy = true; fi = i; por();
    setTimeout(() => { fBusy = false; if (fi < N || fi >= 2*N){ fi = N + (fi % N); por(false); } }, REDUCED ? 0 : 1020); fxAuto(); }
  const fxAuto = () => { clearTimeout(fTimer); if (!REDUCED) fTimer = setTimeout(() => fIn && fPronto && !fHover && !document.hidden ? fxGo(fi + 1) : fxAuto(), 5200); };
  medir(); por(false); addEventListener('resize', () => { medir(); por(false); });
  $('#fxNext').onclick = () => fxGo(fi + 1); $('#fxPrev').onclick = () => fxGo(fi - 1);
  dots.forEach((d,k) => d.onclick = () => fxGo(N + k));
  let fx0 = null, arrastou = false;
  fx.addEventListener('pointerdown', e => { fx0 = e.clientX; arrastou = false; });
  addEventListener('pointerup', e => { if (fx0 === null) return; const d = e.clientX - fx0; fx0 = null; if (Math.abs(d) > 45){ arrastou = true; fxGo(fi + (d < 0 ? 1 : -1)); } });
  its.forEach((el,k) => el.addEventListener('click', () => { if (!arrastou && k !== fi) fxGo(k); }));
  fx.addEventListener('pointerenter', () => fHover = true); fx.addEventListener('pointerleave', () => fHover = false);
  ScrollTrigger.create({ trigger: fx, start: 'top 75%', end: 'bottom 20%', onToggle: s => fIn = s.isActive }); fxAuto();
  /* entrada: nada aparece antes da hora. Com a seção já na tela, cada faixa se abre no próprio lugar, do centro para os lados */
  const setas = $$('.fx__arr'), fxD = $('#fxDots'), dist = k => Math.min(3, Math.abs(k - fi));
  fx.classList.add('antes');
  gsap.set(its, { clipPath: k => dist(k) % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' });
  gsap.set(setas, { scale: 0 }); gsap.set(fxD, { opacity: 0 });
  ScrollTrigger.create({ trigger: fx, start: 'top 62%', once: true, onEnter: () => {
    gsap.timeline({ onComplete: () => { fPronto = true; fxAuto(); } })
      .to(its, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, stagger: k => dist(k) * .12, ease: 'power3.out', clearProps: 'clipPath' }, 0)
      .add(() => fx.classList.remove('antes'), .35)
      .to(setas, { scale: 1, duration: .7, ease: 'back.out(1.7)', clearProps: 'transform' }, .85)
      .to(fxD, { opacity: 1, duration: .6, clearProps: 'opacity' }, .85);
  } });

  /* ---------- depoimentos: baralho ---------- */
  const qcs = $$('.qcard'); let order = qcs.map((_,i) => i), qTimer;
  const POSES = [{ x: 0, y: 0, rotate: 0, scale: 1 }, { x: 46, y: -34, rotate: 5, scale: .94 }, { x: 88, y: -62, rotate: 10, scale: .88 }];
  const pose = p => POSES[Math.min(p, 2)], vista = p => p < 3 ? 1 : 0; // da quarta em diante, a carta espera escondida atrás
  const layout = (dur = .9) => order.forEach((ci,pos) => { const c = qcs[ci]; c.classList.toggle('is-front', pos === 0); c.style.zIndex = 10 - pos; gsap.to(c, { ...pose(pos), opacity: vista(pos), duration: dur, ease: E }); });
  layout(0);
  const tCount = $('#tCount');
  const upd = () => tCount.textContent = `${pad(order[0] + 1)} / ${pad(qcs.length)}`;
  function qNext(){
    const front = qcs[order[0]];
    gsap.to(front, { x: '115%', y: 40, rotate: 16, opacity: 0, duration: .55, ease: 'power3.in', onComplete: () => {
      order.push(order.shift()); gsap.set(front, { ...POSES[2], opacity: 0 }); layout(); upd(); } });
  }
  function qPrev(){
    order.unshift(order.pop()); const c = qcs[order[0]];
    gsap.set(c, { x: '-115%', y: 40, rotate: -16, opacity: 0 }); layout(); upd();
  }
  $('#tNext').onclick = () => { qNext(); clearInterval(qTimer); };
  $('#tPrev').onclick = () => { qPrev(); clearInterval(qTimer); };
  $('#deck').addEventListener('click', e => { if (e.target.closest('.qcard.is-front')) { qNext(); clearInterval(qTimer); } });
  ScrollTrigger.create({ trigger: '#deck', start: 'top 75%', once: true, onEnter: () => {
    gsap.fromTo(qcs, { y: 120, opacity: 0, rotate: -6 }, { y: (i) => pose(order.indexOf(i)).y, opacity: (i) => vista(order.indexOf(i)), rotate: (i) => pose(order.indexOf(i)).rotate, duration: 1.2, stagger: .1, ease: E });
    qTimer = setInterval(qNext, 6500);
  }});
  $('#deck').dataset.cursor = 'Próximo';
  gsap.to('#lr1', { xPercent: -33.333, duration: 40, ease: 'none', repeat: -1 });
  gsap.fromTo('#lr2', { xPercent: -33.333 }, { xPercent: 0, duration: 40, ease: 'none', repeat: -1 });

  /* ---------- mídia kit ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '#mkBand', start: 'top 80%' } })
    .fromTo('#mkBand', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: EIO })
    .fromTo('.mk__bigin', { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: E }, .7)
    .fromTo('.mk__meta', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, ease: E }, 1);
  gsap.fromTo('.kc', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, stagger: .08, ease: EIO, clearProps: 'clipPath', scrollTrigger: { trigger: '.mk__cards', start: 'top 82%' } });
  gsap.fromTo('.ct', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: .9, stagger: .08, ease: E, clearProps: 'transform', scrollTrigger: { trigger: '.cts', start: 'top 90%' } });
  gsap.fromTo('.planner', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: E, scrollTrigger: { trigger: '.planner', start: 'top 88%' } });
  gsap.fromTo('.ftr__h', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: E, scrollTrigger: { trigger: '.ftr', start: 'top 85%' } });

  /* ---------- cursor e botões magnéticos ---------- */
  if (matchMedia('(hover:hover)').matches && !REDUCED){
    const c = $('#cursor'), txt = $('#cursorTxt');
    const qx = gsap.quickTo(c, 'x', { duration: .4, ease: 'power3' }), qy = gsap.quickTo(c, 'y', { duration: .4, ease: 'power3' });
    addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); c.classList.add('is-on'); });
    document.addEventListener('pointerover', e => {
      c.classList.toggle('is-k', !!e.target.closest('[data-y],.mk__band,.kcta,.kc--3,.bx--y,.mvv__p,.qcard.is-front')); // sobre amarelo, a gota fica preta
      const big = e.target.closest('[data-cursor]'), lk = e.target.closest('a,button,label,input');
      c.classList.toggle('is-big', !!big); txt.textContent = big ? big.dataset.cursor : '';
      c.classList.toggle('is-link', !big && !!lk);
    });
    stage.dataset.cursor = 'Próximo';
  }
  $$('[data-y]').forEach(sec => ScrollTrigger.create({ trigger: sec, start: 'top 44px', end: 'bottom 44px', toggleClass: { targets: hdr, className: 'on-y' } }));
  ScrollTrigger.create({ trigger: '#heroLogo', start: 'top bottom', end: 'bottom 60px', toggleClass: { targets: hdr, className: 'no-logo' } });
  /* cabeçalho: tema e item ativo — criados por último para considerar a seção fixa do método */
  $$('[data-theme=light]').forEach(sec => ScrollTrigger.create({ trigger: sec, start: 'top 44px', end: 'bottom 44px', toggleClass: { targets: hdr, className: 'on-light' } }));
  $$('.hdr__nav a').forEach(a => { const sec = $(a.getAttribute('href')); if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', toggleClass: { targets: a, className: 'is-on' } }); });
  addEventListener('load', () => ScrollTrigger.refresh());
}

/* =====================================================
   PROPOSTA EM 3 CLIQUES → WhatsApp
   ===================================================== */
function initPlanner(){
  const f = $('#planner'), steps = $$('.pstep', f), bars = $$('.planner__prog i', f), lbl = $('#pStep'), next = $('#pNext'), nextTxt = $('#pNextTxt'), back = $('#pBack');
  let s = 0;
  const data = () => ({ obj: $('input[name=obj]:checked', f)?.value, onde: $$('input[type=checkbox]:checked', f).map(i => i.value), nome: $('#f-nome').value.trim(), emp: $('#f-emp').value.trim(), zap: $('#f-zap').value.trim() });
  const valid = () => { const d = data(); return s === 0 ? !!d.obj : s === 1 ? d.onde.length > 0 : (d.nome && d.zap.replace(/\D/g,'').length >= 10); };
  const refresh = () => { next.disabled = !valid(); back.classList.toggle('is-hidden', s === 0); nextTxt.textContent = s === 2 ? 'Receber proposta no WhatsApp' : 'Próximo'; };
  function show(i){
    const out = steps[s], inn = steps[i], dir = i > s ? 1 : -1; s = i;
    bars.forEach((b,k) => b.classList.toggle('on', k <= i)); lbl.textContent = `${i+1} de 3`;
    if (i === 2){ const d = data(); $('#pSum').innerHTML = `Objetivo: <b>${d.obj}</b> · Onde: <b>${d.onde.join(', ')}</b>`; }
    if (window.gsap){
      gsap.to(out, { x: -30 * dir, opacity: 0, duration: .25, ease: 'power2.in', onComplete: () => {
        out.classList.remove('is-on'); inn.classList.add('is-on');
        gsap.fromTo(inn, { x: 30 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'expo.out' });
        gsap.fromTo($$('.opt, .fld', inn), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .04, ease: 'expo.out' });
        if (i === 2) setTimeout(() => $('#f-nome').focus({ preventScroll: true }), 300);
      }});
    } else { out.classList.remove('is-on'); inn.classList.add('is-on'); }
    refresh();
  }
  f.addEventListener('change', e => { refresh(); if (s === 0 && e.target.name === 'obj') setTimeout(() => show(1), 380); });
  f.addEventListener('input', refresh);
  back.onclick = () => s > 0 && show(s - 1);
  next.onclick = () => {
    if (!valid()) return;
    if (s < 2) return show(s + 1);
    const d = data();
    const msg = `Olá, DPA! Sou ${d.nome}${d.emp ? ', da ' + d.emp : ''}. Objetivo: ${d.obj}. Quero aparecer em: ${d.onde.join(', ')}. Meu WhatsApp: ${d.zap}. (via site)`;
    window.open(`https://wa.me/${WA}?text=` + encodeURIComponent(msg), '_blank', 'noopener');
  };
  refresh();
}

