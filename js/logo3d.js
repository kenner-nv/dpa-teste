/* =========================================================
   Logo DPA em 3D (tempo real, three.js)
   É um objeto da página: acompanha o tamanho da tela, reage de
   leve ao mouse e traz o ano impresso na própria faixa.

   logo3d({ tela, alvo, ano, parado })
     tela   <canvas> que cobre a abertura
     alvo   elemento que marca onde as letras devem ficar
     inicio elemento cuja borda esquerda alinha o começo do ano
     ano    texto da faixa (vem do admin)
     parado true para quem desliga animações no sistema
   ========================================================= */
window.logo3d = async ({ tela, alvo, inicio, ano, parado, aoComecar }) => {
  const { T, toCreasedNormals } = window.DPA3D; // three.js guardado em vendor/
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.toneMapping = T.NoToneMapping;
  const cena = new T.Scene(), DIST = 24, cam = new T.PerspectiveCamera(30, 1, .1, 120); cam.position.z = DIST;

  /* ---------- luz de estúdio ---------- */
  const est = new T.Scene(), painel = (x, y, z, w, h, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f, f, f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  est.background = new T.Color(.62, .62, .62); painel(-7, 8, 6, 9, 7, 3.4); painel(9, 3, 6, 6, 9, 2.2); painel(0, -7, 8, 14, 6, 1.1); painel(0, 1, 12, 16, 9, 1.05);
  const pm = new T.PMREMGenerator(r); cena.environment = pm.fromScene(est, .03).texture; cena.environmentIntensity = .7;
  const sol = new T.DirectionalLight(0xffffff, 1.25); sol.position.set(-6, 9, 11); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 7; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 40 }); cena.add(sol, sol.target);

  const mat = (c, rug) => new T.MeshStandardMaterial({ color: c, roughness: rug, metalness: 0 });
  const BRANCO = mat('#f7f6f3', .36), FAIXA = new T.MeshPhysicalMaterial({ color: '#FBC300', roughness: .7, specularIntensity: .15 });
  /* o disco é fundo: cor da marca com um degradê leve, sem sombra por cima */
  const gd = document.createElement('canvas'); gd.width = 4; gd.height = 256; const gx = gd.getContext('2d'), gr = gx.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#F9CC1C'); gr.addColorStop(.45, '#F2BE0A'); gr.addColorStop(1, '#D79F00'); gx.fillStyle = gr; gx.fillRect(0, 0, 4, 256);
  const gt = new T.CanvasTexture(gd); gt.colorSpace = T.SRGBColorSpace; const DISCO = new T.MeshBasicMaterial({ map: gt });

  /* ---------- letras: mesmo contorno do logo ---------- */
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const K = 1 / 200, X0 = 1014.5, Y0 = 760, px = x => (x - X0) * K, py = y => -(y - Y0) * K;
  const traca = (P, s) => { s.forEach(c => c[0] === 'M' ? P.moveTo(px(c[1]), py(c[2])) : c[0] === 'L' ? P.lineTo(px(c[1]), py(c[2])) : P.bezierCurveTo(px(c[1]), py(c[2]), px(c[3]), py(c[4]), px(c[5]), py(c[6]))); return P; };
  const marca = new T.Group(), corpo = new T.Group(); corpo.add(marca); cena.add(corpo);
  const letras = [];
  for (const k of 'dpa') {
    const f = traca(new T.Shape(), LETRAS[k][0]); f.holes.push(traca(new T.Path(), LETRAS[k][1]));
    const g = toCreasedNormals(new T.ExtrudeGeometry(f, { depth: .8, bevelEnabled: true, bevelThickness: .05, bevelSize: .045, bevelOffset: -.045, bevelSegments: 6, curveSegments: 10 }), .6); g.translate(0, 0, -.4);
    /* as faces da frente e de trás são planas: sem isso o chanfro "mancha" a letra */
    const po = g.attributes.position, no = g.attributes.normal, A = V3(), B = V3(), D = V3();
    for (let i = 0; i < po.count; i += 3) { A.fromBufferAttribute(po, i); B.fromBufferAttribute(po, i + 1).sub(A); D.fromBufferAttribute(po, i + 2).sub(A); B.cross(D).normalize(); if (Math.abs(B.z) > .9995) for (let j = 0; j < 3; j++) no.setXYZ(i + j, 0, 0, Math.sign(B.z)); }
    const m = new T.Mesh(g, BRANCO); m.castShadow = m.receiveShadow = true;
    /* cada letra gira em torno do próprio centro na entrada */
    g.computeBoundingBox(); const cx = (g.boundingBox.min.x + g.boundingBox.max.x) / 2, pivo = new T.Group(); pivo.position.x = cx; m.position.x = -cx; pivo.add(m); marca.add(pivo); letras.push(pivo);
  }
  const disco = new T.Mesh(new T.CircleGeometry(1, 128), DISCO); disco.position.set(1.1, -.1, -3.4);
  const fundo = new T.Group(); fundo.add(disco); cena.add(fundo); // fora do grupo das letras: o disco não acompanha o movimento

  /* ---------- faixa ----------
     Travessia: a profundidade (3º número) é calculada para a faixa estar totalmente
     à frente ou atrás de cada traço. Só muda de lado dentro dos vãos, sem cortar letra. */
  const d = px(366), q = px(1016), a = px(1661), F = .68, L = .5;
  const VAOS = [[d - 1.62, .02, .8, L], [d - .92, .02, F, L], [d, .01, 0, L], [d + .92, 0, -F, L], [(d + q) / 2, -.02, -.8, L], [q - .92, -.04, -F, L], [q, -.06, 0, L], [q + .92, -.07, F, L], [(q + a) / 2, -.08, .8, L], [a - .92, -.08, F, L], [a, -.06, 0, L], [a + .92, 0, -F, L], [a + 1.7, .12, -.85, L]];
  const N = 22, suave = k => k * k * k * (k * (6 * k - 15) + 10);
  /* computador: reta horizontal sob o título; depois do título sobe em S até o logo */
  function caminhoLargo(x0, x1, y, z) {
    const P = [], n = 7, A = VAOS[0], m = Math.max(5, Math.round((A[0] - x1) / .8));
    for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / (n - 1), y, z, L]);
    for (let i = 1; i < m; i++) { const k = i / m; P.push([x1 + (A[0] - x1) * k, y + (A[1] - y) * suave(k), z + (A[2] - z) * suave(k), L]); }
    return [...P, ...VAOS, [a + 2.8, .62, -.9, L], [a + 4.2, 1.5, -.8, L], [a + 6.2, 2.75, -.5, L], [a + 9, 4.4, 0, L], [a + 14, 7.2, .4, L]];
  }
  /* celular: atravessa a tela de um lado ao outro, passando por dentro das letras */
  const caminhoReto = () => [[d - 15, -1.5, .8, L], [d - 9, -.85, .8, L], [d - 5.5, -.42, .8, L], [d - 3.2, -.12, .8, L], ...VAOS, [a + 2.9, .34, -.85, L], [a + 5, .8, -.7, L], [a + 8.5, 1.6, -.4, L], [a + 14.5, 2.9, 0, L]];
  function secoes(P) {
    const cr = (i, t, k) => { const g = j => P[Math.max(0, Math.min(P.length - 1, j))][k], [q0, q1, q2, q3] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return .5 * (2 * q1 + (q2 - q0) * t + (2 * q0 - 5 * q1 + 4 * q2 - q3) * t * t + (3 * q1 - q0 - 3 * q2 + q3) * t ** 3); };
    const pts = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < N; j++) { const t = j / N; pts.push({ p: V3(cr(i, t, 0), cr(i, t, 1), cr(i, t, 2)), w: P[i][3] * (1 - t) + P[i + 1][3] * t }); }
    /* a largura da faixa fica sempre de frente para quem olha, inclusive na curva */
    pts.forEach((s, i) => { const t = pts[Math.min(i + 1, pts.length - 1)].p.clone().sub(pts[Math.max(i - 1, 0)].p).normalize(); s.n = V3(0, 0, 1).addScaledVector(t, -t.z).normalize(); s.u = V3().crossVectors(s.n, t); });
    return pts;
  }
  function malha(S, esp = .028) { // quatro faces com arestas vivas
    const v = [], nm = [], ix = [], L = S.length;
    [[1, 1, 1, -1, 0, 1], [-1, -1, -1, 1, 0, -1], [-1, 1, 1, 1, 1, 0], [1, -1, -1, -1, -1, 0]].forEach(([a1, b1, a2, b2, nu, nn], f) => {
      S.forEach(q => { for (const [s1, s2] of f < 2 ? [[a1, f ? -1 : 1], [-a1, f ? -1 : 1]] : [[f === 2 ? 1 : -1, 1], [f === 2 ? 1 : -1, -1]]) { const z = q.p.clone().addScaledVector(q.u, q.w * s1).addScaledVector(q.n, esp * s2), n = q.u.clone().multiplyScalar(nu).addScaledVector(q.n, nn); v.push(z.x, z.y, z.z); nm.push(n.x, n.y, n.z); } });
      for (let i = 0; i < L - 1; i++) { const b = f * L * 2 + i * 2; ix.push([b, b + 1, b + 2, b + 1, b + 3, b + 2]); }
    });
    /* ordena por trecho, para a faixa poder "crescer" do começo ao fim */
    const ord = []; for (let i = 0; i < L - 1; i++) for (let f = 0; f < 4; f++) ord.push(...ix[f * (L - 1) + i]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nm, 3)); g.setIndex(ord); return g;
  }
  FAIXA.side = T.DoubleSide;
  let S = [], faixa = null, texto = null, modo = null, cresce = parado ? 1 : 0;

  /* ---------- ano impresso na faixa ---------- */
  await document.fonts.load('800 200px Outfit').catch(() => {});
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'); cx.font = '800 300px Outfit, sans-serif';
  const lt = cx.measureText(ano).width; cv.width = Math.ceil(lt + 20); cv.height = 300; cx.font = '800 300px Outfit, sans-serif'; cx.fillStyle = '#111'; cx.textBaseline = 'alphabetic'; cx.fillText(ano, 10, 256);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const MT = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide });

  function poeAno(xTela) { // começa no ponto da faixa que coincide com a margem da página
    if (texto) { marca.remove(texto); texto.geometry.dispose(); texto = null; }
    if (modo === 'alto') return; // no celular, o ano é texto da página, abaixo do título
    const v = V3(), tx = s => { v.copy(s.p); marca.localToWorld(v); v.project(cam); return (v.x + 1) / 2 * W; };
    let i0 = S.findIndex(s => tx(s) >= xTela); if (i0 < 0) i0 = 0;
    const alt = S[i0].w * 2 * .72, larg = alt * cv.width / cv.height, ps = [], uv = [], ix = []; let c = 0;
    for (let i = i0; i < S.length && c <= larg; i++) { if (i > i0) c += S[i].p.distanceTo(S[i - 1].p); const s = S[i], u = Math.min(1, c / larg);
      for (const l of [1, -1]) { const e = s.p.clone().addScaledVector(s.u, l * alt / 2).addScaledVector(s.n, .045); ps.push(e.x, e.y, e.z); uv.push(u, l > 0 ? 1 : 0); } }
    for (let i = 0; i < ps.length / 6 - 1; i++) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    texto = new T.Mesh(g, MT); texto.renderOrder = 2; marca.add(texto);
  }

  /* ---------- encaixe na página ---------- */
  const giro = { x: 0, y: 0, ax: 0, ay: 0 }, BASE = { x: .05, y: -.3 };
  let W = 1, H = 1, chave = '', raio = 1, tempo = parado ? 1e4 : 0;
  /* entrada (pouco mais de 1 segundo): o disco abre, as letras sobem girando uma após a outra e a faixa atravessa */
  const entre01 = (t, de, dur) => Math.max(0, Math.min(1, (t - de) / dur)), sai = k => 1 - (1 - k) ** 3, mola = k => 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2;
  function entra(t) {
    disco.scale.setScalar(Math.max(.001, raio * sai(entre01(t, 0, 520))));
    letras.forEach((l, i) => { const k = entre01(t, 130 + i * 95, 560), e = mola(k); l.visible = k > 0; l.scale.setScalar(Math.max(.001, .35 + .65 * e)); l.position.y = -2.4 * (1 - e); l.rotation.y = -1.5 * (1 - sai(k)); });
    const k = entre01(t, 470, 850); cresce = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
  }
  const frente = () => corpo.rotation.set(modo === 'alto' ? .03 : BASE.x, modo === 'alto' ? -.12 : BASE.y, 0);
  /* ponto da tela (em pixels) convertido para o espaço do logo, num plano paralelo à tela */
  function naTela(x, y, z) { const v = V3((x / W) * 2 - 1, 1 - (y / H) * 2, .5).unproject(cam).sub(cam.position), k = (z - cam.position.z) / v.z; return marca.worldToLocal(cam.position.clone().addScaledVector(v, k)); }
  /* onde termina a segunda linha do título ("KIT"): é ali que a faixa começa a subir */
  const fimDoKit = () => { const g = document.createRange(); g.selectNodeContents(inicio.querySelector('.kit')); return g.getBoundingClientRect().right; };
  function encaixa() {
    W = tela.clientWidth; H = tela.clientHeight; if (!W || !H) return;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const t = tela.getBoundingClientRect(), b = alvo.getBoundingClientRect(), h = inicio.getBoundingClientRect(), un = 2 * DIST * Math.tan(Math.PI / 12) / H; // unidades por pixel
    modo = innerWidth < 821 ? 'alto' : 'largo';
    const s = Math.min(b.width / 9.6, b.height / 5.4) * .9 * un, u = s / un, meio = modo === 'alto' ? b.left + b.width / 2 : b.right - 5.35 * u; // no computador, o disco termina na margem direita
    corpo.scale.setScalar(s); corpo.position.set((meio - t.left - W / 2) * un, -(b.top - t.top + b.height / 2 - H / 2) * un, 0);
    raio = modo === 'alto' ? 3.9 : 4.5; entra(tempo); disco.position.x = modo === 'alto' ? .3 : .9;
    frente(); corpo.updateMatrixWorld(true); fundo.position.copy(corpo.position); fundo.scale.copy(corpo.scale); fundo.rotation.copy(corpo.rotation);
    const ch = [W, H, modo].join(); if (ch !== chave) { chave = ch;
      let P = caminhoReto();
      if (modo === 'largo') {
      const zm = .9 * s, yf = h.bottom - t.top + 14 + L * u * 1.04, e = naTela(-60, yf, zm), f = naTela(fimDoKit() - t.left, yf, zm), nr = 7;
      /* a reta precisa ser horizontal NA TELA, então os dois extremos vêm de pixels reais */
      P = caminhoLargo(e.x, f.x, f.y, f.z);
      for (let i = 0; i < nr; i++) { const k = i / (nr - 1); P[i][1] = e.y + (f.y - e.y) * k; P[i][2] = e.z + (f.z - e.z) * k; }
      }
      S = secoes(P); if (faixa) { marca.remove(faixa); faixa.geometry.dispose(); }
      faixa = new T.Mesh(malha(S), FAIXA); faixa.castShadow = faixa.receiveShadow = true; marca.add(faixa); corpo.updateMatrixWorld(true);
    }
    poeAno(h.left - t.left + h.height * .02); pede();
  }

  /* ---------- desenha só quando algo muda (no celular, o balanço é contínuo e leve) ---------- */
  let pedido = 0, t0 = null, visivel = true;
  const comMouse = matchMedia('(hover:hover)').matches, pede = () => { if (!pedido && visivel) pedido = requestAnimationFrame(quadro); };
  function quadro(t) {
    pedido = 0; t0 ??= t; const total = faixa.geometry.index.count, sozinho = !parado && (modo === 'alto' || !comMouse);
    if (tempo < 1400) { tempo = t - t0; entra(tempo); }
    if (sozinho) { giro.ay = Math.sin((t - t0) / 1500) * .17; giro.ax = Math.sin((t - t0) / 2100) * .06; }
    faixa.geometry.setDrawRange(0, Math.floor(total / 24 * cresce) * 24); MT.opacity = Math.max(0, Math.min(1, cresce * 4 - 1.8));
    giro.x += (giro.ax - giro.x) * .07; giro.y += (giro.ay - giro.y) * .07;
    frente(); corpo.rotation.x += giro.x; corpo.rotation.y += giro.y;
    r.render(cena, cam);
    if (sozinho || tempo < 1400 || Math.abs(giro.ax - giro.x) + Math.abs(giro.ay - giro.y) > .0006) pede();
  }
  encaixa(); aoComecar?.(); new ResizeObserver(encaixa).observe(tela);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; pede(); }).observe(tela);
  if (!parado && comMouse) addEventListener('pointermove', e => { giro.ay = (e.clientX / innerWidth - .5) * .22; giro.ax = (e.clientY / innerHeight - .5) * .1; pede(); }, { passive: true });
  return { refaz: encaixa };
};
