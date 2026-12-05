// Daire görünümü (daire.js): seçili kişi ortada büyük bir daire, bağlantıları çevresinde daha küçük daireler.
// Bir daireye tıklayınca o daire ortaya gelir, eski merkez çevreye geçer (rAF ile yumuşak geçiş).
// Düzen: ilişkiye göre dilimler ya da zamana göre (saat yönünde). Çevredekilerin kendi aralarındaki bağları üzerine gelince yay olarak görünür.
// YIL KAYDIRICISI: merkez kişinin çevresi yıllara göre büyür (konumlar sabit, daireler sırayla belirir); ▶ oynatır.
// KARŞILAŞTIRMA: iki kişi yan yana, ortak bağlantılar ortada, yalnız birine ait olanlar kendi yanında. Shift+tıkla ya da panelden.
// Her şey atlas.json'daki bağlantılardan türetilir; yeni veri yazılmaz. Adres: ?v=daire&k=<id>[&k2=<id>][&z=1]
(() => {
  const Q0 = new URL(location.href).searchParams;
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a || {}) e.setAttribute(k, a[k]); return e; };
  const PRI = ['analiz', 'hocalik', 'supervizyon', 'tedavi', 'kopus', 'isbirligi', 'aile', 'etki', 'ceviri', 'kurucu', 'uyelik'];
  const COL = (() => { const r = k => (typeof REL !== 'undefined' && REL[k] && REL[k].renk); return {analiz:r('analiz') || '#FFB4A2', hocalik:r('hocalik') || '#A3C4F3', tedavi:r('tedavi') || '#F1C0E8', isbirligi:r('isbirligi') || '#A8D8B9', kopus:r('kopus') || '#F7D08A', etki:r('etki') || '#BDE0FE', ceviri:r('ceviri') || '#C9D3A8', supervizyon:r('supervizyon') || '#3F8FA0', aile:r('aile') || '#A0796B', kurucu:r('kurum') || '#CFC2B4', uyelik:r('kurum') || '#CFC2B4'}; })();
  const CHIPS = [['analiz','Analiz'],['hocalik','Hocalık'],['supervizyon','Süpervizyon'],['tedavi','Tedavi'],['aile','Aile'],['isbirligi','İşbirliği'],['kopus','Kopuş'],['etki','Etki'],['ceviri','Çeviri'],['kurum','Kurumlar']];
  const DASH = {supervizyon:'4 3', aile:'1 3', tedavi:'5 3', kopus:'6 4', etki:'2 4', ceviri:'1 3'};
  const LEFT = {analiz:'analisti', hocalik:'hocası', supervizyon:'süpervizörü', tedavi:'hekimi'}, RIGHT = {analiz:'analiz ettiği', hocalik:'öğrencisi', supervizyon:'süpervize ettiği', tedavi:'hastası'};
  const TURAD = {aile:'aile', isbirligi:'işbirliği', kopus:'kopuş', etki:'etki', ceviri:'çeviri', kurucu:'kurucu', uyelik:'üye'};
  const GORD = ['out', 'aile', 'isbirligi', 'etki', 'ceviri', 'kopus', 'kurucu', 'uyelik', 'kurum', 'in'];
  const GTIT = {aile:'Ailesi', out:'Öğrencileri · analiz ettikleri', 'in':'Analisti · hocası', isbirligi:'İşbirlikçileri', etki:'Etki bağları', ceviri:'Çeviri', kopus:'Kopuş', kurum:'Kurumlar', kurucu:'Kurucuları', uyelik:'Üyeleri'};
  const N1 = 14, FEW = 16, NEUTRAL = '#B9B3A8';
  const on = {analiz:true, hocalik:true, supervizyon:true, aile:true, tedavi:true, isbirligi:true, kopus:true, etki:true, ceviri:true, kurum:false};
  let root, stage, svg, gWedge, gEdge, gCross, gNode, gRip, gGhost, info, moreBox, W = 0, H = 0, CX = 0, CY = 0, S = 0, NARROW = false;
  let cur = null, pair = null, NODES = {}, EDGES = [], anim = null, hover = null, adj = null, REST = [], WEDGE = null, CROSS = [], CROSSMAP = {}, CAP = 40, SHARED = [];
  let startId = null, mode3d = Q0.get('d') !== '0', mode = Q0.get('z') === '1' ? 'time' : 'grp', crossOn = false, focusEkol = null, yearCut = null, YR = null, playT = null;
  const hist = []; let hpos = -1, home0 = null;   // home0: bu görünüm ilk hangi kişiyle açıldı (Başa dön oraya gelir)

  const ekolOf = id => (typeof EKOL !== 'undefined' && EKOL[id]) || '';
  const colOf = id => byId[id] && byId[id]._t === 'kurum' ? '#999' : ((typeof EKOL_RENK !== 'undefined' && EKOL_RENK[ekolOf(id)]) || NEUTRAL);
  const life = k => k._t === 'kurum' ? range(yr(k.kurulus), yr(k.kapanis)).replace('?', '') : ((yr(k.dogum) || yr(k.olum)) ? `${yr(k.dogum) || '?'}–${yr(k.olum) || ''}` : '');
  const turOn = t => (t === 'kurucu' || t === 'uyelik') ? on.kurum : !!on[t];
  const easeP = t => { if (t >= 1) return 1; const u = t - 1; return 1 + 3.1 * u * u * u + 2.1 * u * u; };   // yaylanma: hedefi biraz aşıp geri oturur
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const px = n => D3 ? n.sx : n.x + (n.ox || 0), py = n => D3 ? n.sy : n.y + (n.oy || 0);
  const live = () => D3 ? CUR : NODES;
  const setA = (e, k, v) => { const c = e.__c || (e.__c = {}); if (c[k] !== v) { c[k] = v; e.setAttribute(k, v); } };   // aynı değeri tekrar DOM'a yazma
  const FLOAT = false;   // 2B'de boşta süzülme: performans için kapalı
  const clamp01 = x => Math.max(0, Math.min(1, x)), easeO = t => 1 - Math.pow(1 - clamp01(t), 3);
  const pol = (r, a) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  const byDeg = (a, b) => (DEG[b.id] || 0) - (DEG[a.id] || 0);
  const rad = id => Math.max(9, Math.min(40, 6 + Math.sqrt(DEG[id] || 1) * 4.8));   // bağlantı sayısı kadar büyür: 1→11 px, 9→20, 25→30, 50→40
  const GHOP = .2;

  function build() {
    adj = {};
    D.baglantilar.forEach(b => { if (!byId[b.kaynak] || !byId[b.hedef]) return; (adj[b.kaynak] ||= []).push(b); (adj[b.hedef] ||= []).push(b); });
  }
  function neighbors(id, all) {
    const m = {};
    (adj[id] || []).forEach(b => { if (!all && !turOn(b.tur)) return; const o = b.kaynak === id ? b.hedef : b.kaynak; if (o === id) return; (m[o] ||= {id: o, rels: []}).rels.push(b); });
    return Object.values(m).map(n => {
      n.pri = Math.min(...n.rels.map(b => PRI.indexOf(b.tur))); n.tur = PRI[n.pri];
      const main = n.rels.find(b => b.tur === n.tur);
      n.y0 = Math.min(...n.rels.map(b => yr(b.baslangic) || 9999));
      const dur = Math.max(...n.rels.map(b => (yr(b.bitis) || yr(b.baslangic) || 0) - (yr(b.baslangic) || 0)));
      n.w = (n.tur === 'kurucu' || n.tur === 'uyelik') ? 1 : 1.2 + Math.min(2.2, dur / 9);
      n.grp = byId[id]._t === 'kurum' ? n.tur : (n.tur === 'kurucu' || n.tur === 'uyelik') ? 'kurum' : (['analiz', 'hocalik', 'supervizyon', 'tedavi'].includes(n.tur) ? (main.kaynak === id ? 'out' : 'in') : n.tur);
      return n;
    });
  }
  function relText(id, n) {
    const seen = {};
    n.rels.forEach(b => { const lab = ['analiz', 'hocalik', 'supervizyon', 'tedavi'].includes(b.tur) ? (b.kaynak === id ? RIGHT : LEFT)[b.tur] : (TURAD[b.tur] || b.tur); (seen[lab] ||= []).push(b.baslangic ? range(b.baslangic, b.bitis && b.bitis !== b.baslangic ? b.bitis : null) : ''); });
    return Object.entries(seen).map(([l, ys]) => { const y = ys.filter(Boolean).join(', '); return y ? `${l} (${y})` : l; }).join(' · ');
  }

  // ---- yerleşim: tek merkez ----
  function layout(id) {
    const T = {}, nb = neighbors(id).sort(byDeg);
    const shown = nb.slice(0, CAP); REST = nb.slice(CAP).map(n => Object.assign(n, {from: id}));
    const tot = shown.length;
    // sayfayı doldurur: halkalar elips (genişlik ve yükseklik ayrı), daireler sahneye göre ölçeklenir
    const few = tot <= FEW, RY = Math.max(130, H / 2 - (NARROW ? 46 : 54)), RX = Math.max(150, W / 2 - (NARROW ? 66 : 150));   // sağ/sol uçtaki etiketler panele yaslanmasın
    const ry2 = RY, rx2 = NARROW ? RX : Math.min(RX, RY * 1.9), k1 = few ? .8 : .6, rx1 = rx2 * k1, ry1 = ry2 * k1;
    const cr = Math.max(46, Math.min(108, Math.min(rx1, ry1) * .55)), sc = Math.max(1, Math.min(1.7, Math.min(rx2, ry2) / 250));
    const per = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
    T[id] = {x: CX, y: CY, r: cr, role: 'c', ref: {x: CX, y: CY}};
    let seq = [], groups = [];
    const place = (arr, k) => arr.map((n, j) => ({n, inner: Math.floor((j + 1) * k / arr.length) > Math.floor(j * k / arr.length)}));   // iç halka yuvaları arada eşit dağılır
    const byTime = (a, b) => a.y0 - b.y0 || byDeg(a, b);
    if (mode === 'time') {
      seq = place(shown.slice().sort(byTime), few ? tot : N1);
    } else {
      const by = {}; shown.forEach(n => (by[n.grp] ||= []).push(n));
      Object.keys(by).sort((a, b) => GORD.indexOf(a) - GORD.indexOf(b)).forEach(g => {
        const arr = by[g].sort(byTime), k = few ? arr.length : Math.round(arr.length * N1 / tot);   // her dilimde eskiden yeniye, saat yönünde
        const items = place(arr, k);
        groups.push({key: g, from: seq.length, to: seq.length + items.length - 1});
        seq = seq.concat(items);
      });
    }
    const st = 2 * Math.PI / Math.max(1, tot), A0 = -Math.PI / 2;
    const nIn = Math.max(1, seq.filter(s => s.inner).length), nOut = Math.max(1, tot - nIn);
    const capIn = Math.min(66, per(rx1, ry1) / nIn * .4), capOut = Math.min(58, per(rx2, ry2) / nOut * .37);   // komşu daireler birbirine binmesin
    seq.forEach((s, i) => {
      const a = A0 + (i + .5) * st, RXs = s.inner ? rx1 : rx2, RYs = s.inner ? ry1 : ry2;
      T[s.n.id] = {x: CX + Math.cos(a) * RXs, y: CY + Math.sin(a) * RYs, r: Math.min(s.inner ? capIn : capOut, rad(s.n.id) * sc * (few ? 1.1 : 1)), role: 'n', n: s.n, y0: s.n.y0, ref: {x: CX, y: CY}, links: [{from: id, tur: s.n.tur, w: s.n.w}]};
    });
    WEDGE = {groups: mode === 'grp' && groups.length > 1 ? groups.map(g => ({key: g.key, a0: A0 + g.from * st, a1: A0 + (g.to + 1) * st})) : [], cr, rx1, ry1, rxo: (few ? rx1 : rx2) + 38, ryo: (few ? ry1 : ry2) + 38, caps: []};
    return T;
  }

  // ---- yerleşim: iki kişi (ortak çevre ortada) ----
  function layoutPair(a, b) {
    const T = {}, nbA = neighbors(a), nbB = neighbors(b), mA = {}, mB = {};
    nbA.forEach(n => mA[n.id] = n); nbB.forEach(n => mB[n.id] = n);
    SHARED = nbA.filter(n => mB[n.id] && n.id !== b).sort(byDeg).map(n => ({id: n.id, ra: n, rb: mB[n.id]}));
    const exA = nbA.filter(n => !mB[n.id] && n.id !== b).sort(byDeg), exB = nbB.filter(n => !mA[n.id] && n.id !== a).sort(byDeg);
    const capS = NARROW ? 8 : 18, capX = NARROW ? 7 : 12;
    const sh = SHARED.slice(0, capS), xa = exA.slice(0, capX), xb = exB.slice(0, capX);
    REST = SHARED.slice(capS).map(s => Object.assign({}, s.ra, {from: a})).concat(exA.slice(capX).map(n => Object.assign(n, {from: a})), exB.slice(capX).map(n => Object.assign(n, {from: b})));
    const cr = Math.max(38, Math.min(60, S * .075)), ax = W * (NARROW ? .2 : .28), bx = W * (NARROW ? .8 : .72), Rx = Math.min(W * (NARROW ? .14 : .165), H * .44);
    T[a] = {x: ax, y: CY, r: cr, role: 'c', ref: {x: ax, y: CY}}; T[b] = {x: bx, y: CY, r: cr, role: 'c', ref: {x: bx, y: CY}};
    const arc = (list, cx, base, from) => list.forEach((n, i) => {
      const span = Math.min(3.7, .34 * list.length + .5), ang = base - span / 2 + span * (i + .5) / list.length, R = Rx * (list.length > 6 && i % 2 ? .72 : 1);
      T[n.id] = {x: cx + Math.cos(ang) * R, y: CY + Math.sin(ang) * R, r: rad(n.id) * .85, role: 'n', n, ref: {x: cx, y: CY}, links: [{from, tur: n.tur, w: n.w}]};
    });
    arc(xa, ax, Math.PI, a); arc(xb, bx, 0, b);
    const cols = sh.length > 9 ? 2 : 1, rows = Math.ceil(sh.length / cols), gap = Math.min(80, (H - 110) / Math.max(1, rows));
    sh.forEach((s, i) => {
      const c = cols === 1 ? 0 : i % 2, row = Math.floor(i / cols), x = cols === 1 ? CX : CX + (c ? 60 : -60);
      T[s.id] = {x, y: CY + (row - (rows - 1) / 2) * gap - 8, r: rad(s.id) * .85, role: 'n', n: s.ra, ref: {x, y: CY}, below: true, links: [{from: a, tur: s.ra.tur, w: s.ra.w}, {from: b, tur: s.rb.tur, w: s.rb.w}]};
    });
    WEDGE = {groups: [], cr, rout: 0, caps: [
      {x: ax, y: 22, t: `Yalnız ${nameParts(a).b}`}, {x: CX, y: 22, t: `Ortak · ${SHARED.length}`}, {x: bx, y: 22, t: `Yalnız ${nameParts(b).b}`}]};
    return T;
  }

  function nameParts(id, dup) {
    const k = byId[id];
    if (k._t === 'kurum') { const p = (k.ad.match(/\(([^)]+)\)\s*$/) || [])[1]; return {b: p && p.length <= 12 ? p : (k.ad.length > 18 ? k.ad.slice(0, 17) + '…' : k.ad)}; }
    const parts = k.ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/);
    if (parts.length < 2) return {b: parts[0]};
    const last = parts[parts.length - 1], first = parts.slice(0, -1).join(' ');
    return NARROW ? {b: dup && dup[last] > 1 ? first[0] + '. ' + last : last} : {a: first.length > 14 ? first.split(' ').map(w => w[0] + '.').join(' ') : first, b: last};
  }

  // ---- DOM ----
  function mkNode(id) {
    const g = el('g', {class: 'dn'}), h = el('circle', {class: 'halo'}), c = el('circle', {}), sh = el('circle', {class: 'shine', fill: 'url(#dShine)'}), t = el('text', {});
    h.style.display = 'none'; g.append(h, c, sh, t);
    const col = colOf(id), kur = byId[id]._t === 'kurum';
    const n = {id, g, c, t, h, sh, x: CX, y: CY, r: 2, op: 0, role: null, lk: '', ring: col, ph: Math.random() * 6.28};
    const isC = () => D3 ? (n.role === 'c' && !n.ghost) : (id === cur || id === pair);
    g.onclick = e => {
      if (dragMoved || isC()) return;
      if (e.shiftKey && !pair) goPair(id); else go(id, false, D3 ? n : null);
    };
    g.onmouseenter = () => { hover = isC() ? null : id; showInfo(); paintAll(); };
    g.onmouseleave = () => { hover = null; showInfo(); paintAll(); };
    gNode.appendChild(g);
    c.setAttribute('fill', kur ? 'var(--card)' : col); c.setAttribute('stroke', kur ? col : 'var(--rim)');
    if (kur) c.setAttribute('stroke-dasharray', '4 3');
    return n;
  }
  function setRole(n, role, lab) {
    const lk = role + JSON.stringify(lab || '');
    if (n.lk === lk) return;
    n.lk = lk; n.role = role; n.lab = lab; n.t.textContent = ''; n.g.classList.toggle('ctr', role === 'c');
    const kur = byId[n.id]._t === 'kurum'; n.sh.style.display = kur ? 'none' : '';
    if (role === 'c') {
      n.c.setAttribute('fill', n.ring === '#999' ? NEUTRAL : n.ring); n.c.setAttribute('stroke', 'var(--rim)'); n.c.setAttribute('stroke-width', 4); n.c.removeAttribute('stroke-dasharray'); n.c.setAttribute('fill-opacity', .88);
      n.h.setAttribute('fill', n.ring); n.h.style.display = '';
      const k = byId[n.id], words = k.ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/), lines = [''];
      words.forEach(w => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length > 13) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); });
      n.lines = lines.slice(0, 3); n.life = life(k);
    } else {
      n.c.setAttribute('fill', kur ? 'var(--card)' : n.ring); n.c.setAttribute('stroke', kur ? n.ring : 'var(--rim)'); n.c.setAttribute('stroke-width', kur ? 1.6 : 2.2);
      if (kur) n.c.setAttribute('stroke-dasharray', '4 3'); else n.c.removeAttribute('stroke-dasharray');
      n.c.setAttribute('fill-opacity', kur ? 1 : .82); n.h.style.display = 'none';
    }
  }
  function visOf(n) { return (!n.ghost && yearCut != null && n.role === 'n' && n.y0 != null && !(n.y0 <= yearCut)) ? 0 : 1; }
  function alphaOf(n) {
    if (n.ghost) return hover === n.id ? .8 : n.op;
    let a = n.op * visOf(n);
    if (n.role === 'c') return a;
    if (hover && !pair && n.id !== hover && !(CROSSMAP[hover] || []).some(x => x.q === n.id)) a *= .34;
    if (hover && pair && n.id !== hover) a *= .5;
    if (focusEkol && (ekolOf(n.id) || 'Ekolsüz') !== focusEkol) a *= .16;
    return a;
  }
  function paintNode(n) {
    setA(n.g, 'transform', D3 ? `translate(${n.sx.toFixed(1)},${n.sy.toFixed(1)}) scale(${n.ss.toFixed(2)})` : `translate(${px(n).toFixed(1)},${py(n).toFixed(1)})`);
    const r = Math.max(0, n.r).toFixed(1); setA(n.c, 'r', r); setA(n.sh, 'r', r); if (n.role === 'c') setA(n.h, 'r', (n.r * 1.32).toFixed(1));
    let ov = alphaOf(n) * (D3 ? n.fog : 1); if (LITE && ov > .55) ov = 1; const op = ov.toFixed(2); if (n.__op !== op) { n.__op = op; n.g.style.opacity = op; }
    const fl = (visOf(n) === 0 ? 1 : 0) + (hover === n.id ? 2 : 0) + (n.ghost ? 4 : 0);
    if (n.__fl !== fl) { n.__fl = fl; n.g.classList.toggle('off', !!(fl & 1)); n.g.classList.toggle('hv', !!(fl & 2)); n.g.classList.toggle('gh', !!(fl & 4)); }
    const t = n.t;
    if (n.role === 'c') {
      const fs = Math.max(12, Math.min(19, n.r * .25)), key = 'c' + fs.toFixed(1);
      if (n.__lk === key && t.firstChild) return;
      n.__lk = key; const tot = n.lines.length + (n.life ? .8 : 0), y0 = -(tot - 1) * fs * .6;
      if (!t.firstChild) {
        n.lines.forEach(l => { const s = el('tspan', {x: 0}); s.textContent = l; t.appendChild(s); });
        if (n.life) { const s = el('tspan', {x: 0, class: 'lf'}); s.textContent = n.life; t.appendChild(s); }
      }
      [...t.children].forEach((s, i) => s.setAttribute('y', (y0 + i * fs * 1.2 + (s.classList.contains('lf') ? fs * .15 : 0)).toFixed(1)));
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', fs.toFixed(1)); t.setAttribute('class', 'ct'); t.setAttribute('x', 0); t.setAttribute('y', 0);
    } else {
      const lab = n.lab || {}, rows = [lab.a && ['a', lab.a], ['b', lab.b], lab.c && ['c', lab.c]].filter(Boolean), LH = 12.5, m = rows.length;
      const ref = D3 ? {x: n.cl.sx, y: n.cl.sy} : (n.ref || {x: CX, y: CY}), dx = (D3 ? n.sx : n.x) - ref.x, dy = (D3 ? n.sy : n.y) - ref.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, o = n.r + 6;
      const ax = n.below ? 'middle' : (ux > .32 ? 'start' : ux < -.32 ? 'end' : 'middle'), down = n.below || uy > 0;
      const x = ax === 'middle' ? 0 : ux * o, key = ax + (down ? 'd' : 'u') + Math.round(x / 3) + '|' + Math.round(uy * o / 3) + '|' + Math.round(n.r / 3);
      if (n.__lk === key && t.firstChild) return;
      n.__lk = key;
      if (!t.firstChild) rows.forEach(([c, s]) => { const e = el('tspan', {class: 'l' + c}); e.textContent = s; t.appendChild(e); });
      t.setAttribute('text-anchor', ax); t.setAttribute('class', 'nl');
      [...t.children].forEach((e, i) => {
        let y;
        if (ax !== 'middle') y = uy * o + 4 - (m - 1) * LH / 2 + i * LH;
        else if (down) y = n.r + 14 + i * LH;
        else y = -n.r - 6 - (m - 1 - i) * LH;
        e.setAttribute('x', x.toFixed(1)); e.setAttribute('y', y.toFixed(1));
      });
    }
  }
  function paintEdge(e) {
    const a = e.a, b = e.b;
    const ax = px(a), ay = py(a), bx = px(b), by = py(b), dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;   // çizgi dairelerin kenarında başlar/biter
    const sa = D3 ? a.ss : 1, sb = D3 ? b.ss : 1, ra = a.r * sa, rb = b.r * sb;
    setA(e.el, 'x1', (ax + ux * ra).toFixed(1)); setA(e.el, 'y1', (ay + uy * ra).toFixed(1)); setA(e.el, 'x2', (bx - ux * rb).toFixed(1)); setA(e.el, 'y2', (by - uy * rb).toFixed(1));
    const hv = hover && (b.id === hover || a.id === hover);
    let f = hover ? (hv ? 1 : .14) : .9;
    if (focusEkol && (ekolOf(b.id) || 'Ekolsüz') !== focusEkol) f *= .2;
    const op = (e.op * Math.min(a.op, b.op) * visOf(b) * f * (D3 ? Math.min(a.fog, b.fog) : 1)).toFixed(2); if (e.__op !== op) { e.__op = op; e.el.style.opacity = op; }
    setA(e.el, 'stroke-width', ((hv ? e.w + 1 : e.w) * (D3 ? (sa + sb) / 2 : 1)).toFixed(2));
  }
  function paintCross() {
    if (D3) { kick(); return; }
    CROSS.forEach(c => {
      const a = live()[c.a], b = live()[c.b]; if (!a || !b) return;
      const ox = D3 && a.cl ? a.cl.sx : CX, oy = D3 && a.cl ? a.cl.sy : CY, mx = (px(a) + px(b)) / 2, my = (py(a) + py(b)) / 2, qx = ox + (mx - ox) * .3, qy = oy + (my - oy) * .3;
      c.el.setAttribute('d', `M${px(a).toFixed(1)},${py(a).toFixed(1)} Q${qx.toFixed(1)},${qy.toFixed(1)} ${px(b).toFixed(1)},${py(b).toFixed(1)}`);
      const hv = hover && (c.a === hover || c.b === hover), vis = visOf(a) * visOf(b);
      c.el.style.opacity = vis * (D3 ? Math.min(a.fog, b.fog) : 1) * (hv ? .95 : (hover ? (crossOn ? .05 : 0) : (crossOn ? .28 : 0)));
      c.el.setAttribute('stroke-width', hv ? 2.2 : 1.2);
    });
  }
  const paintAll = () => { if (D3) { kick(); return; } EDGES.forEach(paintEdge); Object.values(NODES).forEach(paintNode); paintCross(); };

  // ---- dilimler ve başlıklar ----
  function drawWedges() {
    const old = gWedge.querySelector('.wg.on'); if (old) { old.classList.remove('on'); setTimeout(() => old.remove(), 500); }
    gWedge.querySelectorAll('.wg:not(.on)').forEach(e => e.remove());
    const g = el('g', {class: 'wg'}); gWedge.appendChild(g);
    if (WEDGE && WEDGE.groups.length) {
      const {cr, rx1, ry1, rxo, ryo} = WEDGE, rin = cr + 8, ep = a => [CX + Math.cos(a) * rxo, CY + Math.sin(a) * ryo], erad = a => rx1 * ry1 / Math.hypot(ry1 * Math.cos(a), rx1 * Math.sin(a));
      WEDGE.groups.forEach((w, i) => {
        const [x0, y0] = pol(rin, w.a0), [x1, y1] = ep(w.a0), [x2, y2] = ep(w.a1), [x3, y3] = pol(rin, w.a1), big = (w.a1 - w.a0) > Math.PI ? 1 : 0;
        g.appendChild(el('path', {d: `M${x0},${y0} L${x1},${y1} A${rxo},${ryo} 0 ${big} 1 ${x2},${y2} L${x3},${y3} A${rin},${rin} 0 ${big} 0 ${x0},${y0}Z`, class: 'wd', fill: COL[({out:'analiz', 'in':'hocalik', kurum:'kurucu'})[w.key] || w.key] || '#999', 'fill-opacity': .09}));
        if ((w.a1 - w.a0) * 180 / Math.PI >= 22) {
          const am = (w.a0 + w.a1) / 2, [tx, ty] = pol(rin + (erad(am) - rin) * .5, am), t = el('text', {class: 'wt', 'text-anchor': 'middle', x: tx, y: ty});
          (GTIT[w.key] || w.key).split(' · ').forEach((s, j, arr) => { const sp = el('tspan', {x: tx, y: ty + (j - (arr.length - 1) / 2) * 11.5}); sp.textContent = s; t.appendChild(sp); });
          g.appendChild(t);
        }
      });
    }
    (WEDGE && WEDGE.caps || []).forEach(c => { const t = el('text', {class: 'wt cap', 'text-anchor': 'middle', x: c.x, y: c.y}); t.textContent = c.t; g.appendChild(t); });
    requestAnimationFrame(() => g.classList.add('on'));
  }
  function buildCross() {
    gCross.textContent = ''; CROSS = []; CROSSMAP = {};
    if (pair) return;
    const LV = live(), ids = Object.keys(LV).filter(i => i !== cur && !LV[i].leaving && !LV[i].ghost), set = new Set(ids), m = {};
    ids.forEach(a => (adj[a] || []).forEach(b => {
      if (!turOn(b.tur)) return; const o = b.kaynak === a ? b.hedef : b.kaynak;
      if (o === a || !set.has(o) || a > o) return;
      (m[a + '|' + o] ||= {a, b: o, rels: []}).rels.push(b);
    }));
    Object.values(m).forEach(c => {
      const tur = PRI[Math.min(...c.rels.map(b => PRI.indexOf(b.tur)))];
      const e = el('path', {class: 'dx', stroke: COL[tur], fill: 'none'}); if (DASH[tur]) e.setAttribute('stroke-dasharray', DASH[tur]);
      gCross.appendChild(e); CROSS.push({a: c.a, b: c.b, el: e});
      (CROSSMAP[c.a] ||= []).push({q: c.b, rels: c.rels}); (CROSSMAP[c.b] ||= []).push({q: c.a, rels: c.rels});
    });
  }

  // ---- geçiş ----
  function render2d(id, animate, keepYear, ghosts) {
    const T = pair ? layoutPair(id, pair) : layout(id);
    const prevCenter = cur; cur = id;
    const dup = {}; Object.keys(T).forEach(i => { const w = byId[i].ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/).pop(); dup[w] = (dup[w] || 0) + 1; });
    const startAt = NODES[id] ? {x: NODES[id].x, y: NODES[id].y} : (prevCenter && NODES[prevCenter] ? {x: NODES[prevCenter].x, y: NODES[prevCenter].y} : {x: CX, y: CY});
    Object.keys(T).forEach(i => {
      if (!NODES[i]) { const n = mkNode(i); n.x = startAt.x; n.y = startAt.y; NODES[i] = n; }
      const nd = NODES[i], t = T[i];
      nd.ref = t.ref; nd.below = !!t.below; nd.y0 = t.role === 'n' ? t.y0 : null; nd.leaving = false;
      setRole(nd, t.role, t.role === 'c' ? '' : Object.assign(nameParts(i, dup), mode === 'time' && !pair && t.n.y0 < 9999 ? {c: String(t.n.y0)} : {}));
    });
    Object.keys(NODES).forEach(i => {
      const n = NODES[i];
      if (!T[i]) {
        if (ghosts && !n.ghost && n.op > .2) {   // eski çevre silinmez: arkada soluk görünür kalır, tıklanınca geri gelir
          if (n.role === 'c') setRole(n, 'n', nameParts(i, dup));
          n.ghost = true; n.leaving = false; n.y0 = null; gGhost.appendChild(n.g);
        } else n.leaving = true;
      } else if (n.ghost) { n.ghost = false; gNode.appendChild(n.g); }
    });
    EDGES.forEach(e => e.leaving = true);
    gCross.textContent = ''; CROSS = []; CROSSMAP = {};
    Object.keys(T).forEach(i => (T[i].links || []).forEach(l => {
      const e = {a: NODES[l.from], b: NODES[i], op: 0, leaving: false, w: l.w};
      e.el = el('line', {stroke: COL[l.tur], class: 'de'}); if (DASH[l.tur]) e.el.setAttribute('stroke-dasharray', DASH[l.tur]);
      gEdge.appendChild(e.el); EDGES.push(e);
    }));
    const ents = Object.keys(NODES).length;
    Object.entries(NODES).forEach(([i, n], idx) => {
      n.fx = n.x; n.fy = n.y; n.fr = n.r; n.fo = n.op;
      const t = T[i]; n.tx = t ? t.x : n.x; n.ty = t ? t.y : n.y; n.tr = t ? t.r : (n.ghost ? Math.max(7, n.r * .72) : n.r); n.to = t ? 1 : (n.ghost ? GHOP : 0);
      n.dl = n.to > n.fo ? .12 + .38 * ((idx * 7919) % ents) / ents : 0;   // yeni daireler sırayla belirir
    });
    EDGES.forEach(e => { e.fo = e.op; e.to = e.leaving ? 0 : 1; });
    if (!keepYear) { yearCut = null; setupYear(T); }
    drawWedges();
    cancelAnimationFrame(anim);
    root.classList.toggle('anim', !!animate);
    const finish = () => {
      Object.keys(NODES).forEach(i => { if (NODES[i].leaving) { NODES[i].g.remove(); delete NODES[i]; } });
      EDGES = EDGES.filter(e => { if (e.leaving) { e.el.remove(); return false; } return true; });
      buildCross(); root.classList.remove('anim'); paintAll(); showInfo();
    };
    const t0 = performance.now(), DUR = animate ? (REDUCE ? 250 : 1250) : 0;
    const stepFn = now => {
      const k = DUR ? Math.min(1, (now - t0) / DUR) : 1, s = easeP(k);
      Object.values(NODES).forEach(n => {
        n.x = n.fx + (n.tx - n.fx) * s; n.y = n.fy + (n.ty - n.fy) * s; n.r = Math.max(0, n.fr + (n.tr - n.fr) * s);
        if (n.to > n.fo && DUR && !REDUCE) {   // yeni daireler merkezden spiral çizerek dışarı açılır
          const rc = n.ref || {x: CX, y: CY}, ang = (1 - easeO(k)) * 1.25, cs = Math.cos(ang), sn = Math.sin(ang), vx = n.x - rc.x, vy = n.y - rc.y;
          n.x = rc.x + vx * cs - vy * sn; n.y = rc.y + vx * sn + vy * cs;
        }
        const p = n.to > n.fo ? easeO((k - n.dl) / (1 - n.dl)) : (n.to < n.fo ? easeO(k / .45) : 1);
        n.op = n.fo + (n.to - n.fo) * p;
      });
      EDGES.forEach(e => e.op = e.fo + (e.to - e.fo) * s);
      paintAll();
      if (k < 1) anim = requestAnimationFrame(stepFn); else finish();
    };
    if (DUR) anim = requestAnimationFrame(stepFn); else stepFn(t0);
    showInfo(); showMore(); paintNav(); showEk(T); paintChips();
    document.getElementById('drEmpty').style.display = Object.keys(T).length < 2 ? '' : 'none';
    root.classList.toggle('pair', !!pair);
  }

  function syncUrl() {
    const u = new URL(location.href); u.searchParams.set('v', 'daire'); u.searchParams.set('k', cur);
    if (pair) u.searchParams.set('k2', pair); else u.searchParams.delete('k2');
    if (!mode3d) u.searchParams.set('d', '0'); else u.searchParams.delete('d');
    ['t', 'y', 'm', 'yol', 'e'].forEach(p => u.searchParams.delete(p)); history.replaceState(null, '', u);
  }
  // =====================  3B SAHNE (Canvas)  =====================
  // Tek bir <canvas>'a çizilir (yüzlerce SVG elemanı yerine): çok daha hızlı ve akıcı.
  // Kamera: sürükle = döndür (bırakınca atalet), tekerlek = yumuşak yaklaşma, isme tıkla = kamera o isme uçar.
  // Eski çevre silinmez: uzakta soluk kalır. Tüm geçişler (opaklık, vurgu, büyüme) zamana bağlı üstel yumuşatma ile akar.
  const D0 = 1500, FLY = 1900, MAXD = 2400, GHOPS = [.2, .12, .07], VISA = .34;
  const easeS = t => 1 - Math.pow(1 - clamp01(t), 3), smooth5 = t => { t = clamp01(t); return t * t * t * (t * (6 * t - 15) + 10); };
  let LITE = false, slowN = 0, lastRaf = 0, dtAvg = 16, animUntil = 0, needF = 0, lastRun = 0, D3 = false, CAM = {tx: 0, ty: 0, tz: 0, yaw: .35, pitch: .72, dist: D0, distT: D0}, CLUS = [], CUR = {}, GEN = 0, flight = null, pendingInst = null, drag = null, dragMoved = false, lastT = 0, ORD = [], cvs = null, ctx = null, DPR = 1, yawV = 0, pitchV = 0, CROSS3 = [], PATH = [], VID = 0, PATHT = 1, hoverN = null, sprTheme = '';
  const kick = (n = 3) => { needF = Math.max(needF, n); };
  const wantFrame = now => needF > 0 || !!flight || !!drag || now < animUntil || (!REDUCE && !LITE);   // boşta da hafifçe süzülür
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const sm = (dt, k) => 1 - Math.exp(-dt * k);   // kare hızından bağımsız üstel yumuşatma katsayısı
  const easeB = t => { const u = clamp01(t) - 1; return 1 + 1.9 * u * u * u + .9 * u * u; };   // hedefi çok az aşıp oturur
  const sdamp = (c, t, v, st, dt) => { const o = 2 / st, x = o * dt, ex = 1 / (1 + x + .48 * x * x + .235 * x * x * x), ch = c - t, tmp = (v + o * ch) * dt; return [t + (ch + tmp) * ex, (v - o * tmp) * ex]; };   // kritik sönümlü yay: [yeni değer, yeni hız]
  let TG = null, CAMV = {x: 0, y: 0, z: 0}, IDA = 1;
  const exF = () => clamp((W / Math.max(1, H)) * .8, 1, 1.7);
  const foc = () => D0 * clamp(Math.min((W - 150) / (700 * exF()), (H / 2 - 24) / 400), .45, 1.5);
  const per3 = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  function camBasis() {
    const {yaw, pitch, tx, ty, tz} = CAM, dist = CAM.dist * (1 - (CAM.dip || 0)), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cx = tx + dist * Math.sin(yaw) * cp, cy = ty + dist * sp, cz = tz + dist * Math.cos(yaw) * cp;
    let fx = tx - cx, fy = ty - cy, fz = tz - cz; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    return {cx, cy, cz, fx, fy, fz, rx, rz, ux: -rz * fy, uy: rz * fx - rx * fz, uz: rx * fy, F: foc()};
  }
  function proj(B, x, y, z) {
    const vx = x - B.cx, vy = y - B.cy, vz = z - B.cz;
    const zc = vx * B.fx + vy * B.fy + vz * B.fz, xc = vx * B.rx + vz * B.rz, yc = vx * B.ux + vy * B.uy + vz * B.uz, s = Math.min(3.2, B.F / Math.max(40, zc));
    return {x: CX + xc * s, y: CY - yc * s, s, zc};
  }
  function seq3(id) {
    const nb = neighbors(id).sort(byDeg), shown = nb.slice(0, CAP);
    REST = nb.slice(CAP).map(n => Object.assign(n, {from: id}));
    const tot = shown.length, few = tot <= FEW;
    let seq = [], groups = [];
    const place = (arr, k) => arr.map((n, j) => ({n, inner: Math.floor((j + 1) * k / arr.length) > Math.floor(j * k / arr.length)}));
    const byTime = (a, b) => a.y0 - b.y0 || byDeg(a, b);
    if (mode === 'time') seq = place(shown.slice().sort(byTime), few ? tot : N1);
    else {
      const by = {}; shown.forEach(n => (by[n.grp] ||= []).push(n));
      Object.keys(by).sort((a, b) => GORD.indexOf(a) - GORD.indexOf(b)).forEach(g => {
        const arr = by[g].sort(byTime), k = few ? arr.length : Math.round(arr.length * N1 / tot), items = place(arr, k);
        groups.push({key: g, from: seq.length, to: seq.length + items.length - 1}); seq = seq.concat(items);
      });
    }
    return {seq, groups, tot, few};
  }
  // ---- sprite önbellekleri: küre ve etiketler bir kez çizilir, sonra drawImage ile ölçeklenir ----
  const SPR = {}, LBL = {};
  const h2r = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const mixc = (c, t, k) => c.map((x, i) => Math.round(x + (t[i] - x) * k)), rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function sphere(col, kur, ctr) {
    const key = col + (kur ? 'k' : '') + (ctr ? 'c' : '') + sprTheme;
    if (SPR[key]) return SPR[key];
    const S = 192, P = 40, T = S + 2 * P, c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'), m = T / 2, rgb = mixc(h2r(col), [255, 255, 255], .08), dk = isDark();
    if (kur) {
      g.beginPath(); g.arc(m, m, S / 2 - 5, 0, 6.2832); g.fillStyle = dk ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.62)'; g.fill();
      g.setLineDash([14, 11]); g.lineWidth = 5; g.strokeStyle = rgba(rgb, .9); g.stroke();
    } else {
      g.save(); g.shadowColor = rgba(rgb, ctr ? .38 : .26); g.shadowBlur = ctr ? 30 : 18; g.shadowOffsetY = ctr ? 10 : 6; g.beginPath(); g.arc(m, m, S / 2 - 4, 0, 6.2832); g.fillStyle = rgba(rgb, .9); g.fill(); g.restore();
      const gr = g.createRadialGradient(m - S * .16, m - S * .2, S * .04, m, m, S * .56);
      gr.addColorStop(0, rgba(mixc(rgb, [255, 255, 255], .5), .96)); gr.addColorStop(.55, rgba(rgb, .9)); gr.addColorStop(1, rgba(mixc(rgb, [20, 20, 40], .1), .92));
      g.beginPath(); g.arc(m, m, S / 2 - 4, 0, 6.2832); g.fillStyle = gr; g.fill();
      g.save(); g.beginPath(); g.arc(m, m, S / 2 - 4, 0, 6.2832); g.clip();
      const sh = g.createRadialGradient(m - S * .2, m - S * .28, 0, m - S * .2, m - S * .28, S * .46);
      sh.addColorStop(0, 'rgba(255,255,255,.6)'); sh.addColorStop(.5, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, T, T);
      const bt = g.createLinearGradient(0, m + S * .1, 0, m + S / 2); bt.addColorStop(0, 'rgba(20,20,60,0)'); bt.addColorStop(1, 'rgba(20,20,60,.12)'); g.fillStyle = bt; g.fillRect(0, 0, T, T); g.restore();
      g.lineWidth = ctr ? 7 : 4.5; g.strokeStyle = dk ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(m, m, S / 2 - 4 - g.lineWidth / 2, 0, 6.2832); g.stroke();
    }
    return SPR[key] = {c, k: T / S};   // k: sprite toplam genişliği / küre çapı
  }
  function rowSpr(text, size, weight, color, halo, st) {
    const key = text + '|' + size + weight + color + halo + (st || 's'); if (LBL[key]) return LBL[key];
    const fam = st === 'b' || st === 'i' ? 'Newsreader, "Iowan Old Style", Georgia, serif' : 'Inter, system-ui, sans-serif', c = document.createElement('canvas'), g = c.getContext('2d'), f = `${st === 'i' ? 'italic ' : ''}${weight} ${size * 2}px ${fam}`;
    g.font = f; const w = Math.ceil(g.measureText(text).width) + 16, h = Math.ceil(size * 2 * 1.45) + 8; c.width = w; c.height = h;
    g.font = f; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    if (halo) { g.lineWidth = 10; g.strokeStyle = halo; g.strokeText(text, 8, h * .72); }
    g.fillStyle = color; g.fillText(text, 8, h * .72);
    return LBL[key] = {c, w: w / 2, h: h / 2, base: h * .72 / 2, pad: 4};
  }
  const rowsOf = (n, MUT, INK) => { const lab = n.lab || {}; return [lab.a && [lab.a, 12, 500, MUT, 's'], [lab.b, 14.5, 600, INK, 'b'], lab.c && [lab.c, 11, 500, MUT, 's']].filter(Boolean); };
  function prewarm3(list) {   // küre ve etiket sprite'larını uçuş başlamadan, küçük parçalar halinde hazırla (ilk çizimde takılma olmasın)
    const dk = isDark(), INK = dk ? '#f1eadf' : '#2a2420', MUT = dk ? '#b3a796' : '#6f6356', HALO = dk ? '#1b1815' : '#f7f3ec'; let i = 0;
    const step = () => { for (let c = 0; c < 6 && i < list.length; c++, i++) { const n = list[i]; if (n.role !== 'c') rowsOf(n, MUT, INK).forEach(([t, sz, wt, col, st]) => rowSpr(t, sz, wt, col, HALO, st)); } if (i < list.length) setTimeout(step, 4); };
    step();
  }
  const mkCluster = (id, O, t0, dur) => ({id, O, gen: GEN, t0, dur, sp: 0, vis: 0, ex: exF(), R1: 250, R2: 400, cr: 100, few: false, groups: []});
  function addNodes3(cl, id, sq, inst, now, base, prev, eda) {
    const {seq, groups, tot, few} = sq, st = 2 * Math.PI / Math.max(1, tot), A0 = -Math.PI / 2, ex = cl.ex;
    cl.few = few; cl.R1 = few ? 335 : 250; cl.R2 = 400; cl.groups = mode === 'grp' && groups.length > 1 ? groups.map(g => ({key: g.key, a0: A0 + g.from * st, a1: A0 + (g.to + 1) * st, col: COL[({out: 'analiz', 'in': 'hocalik', kurum: 'kurucu'})[g.key] || g.key] || '#999'})) : [];
    const nIn = Math.max(1, seq.filter(s => s.inner).length), nOut = Math.max(1, tot - nIn);
    const capIn = Math.min(70, per3(cl.R1 * ex, cl.R1) / nIn * .42), capOut = Math.min(62, per3(cl.R2 * ex, cl.R2) / nOut * .4), T = {};
    const DUP = {}; [id].concat(seq.map(s => s.n.id)).forEach(i => { const w = byId[i].ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/).pop(); DUP[w] = (DUP[w] || 0) + 1; });
    cl.cr = Math.max(60, Math.min(84, cl.R1 * .3));
    const mk = (nid, role, loc, rT, nb, t0) => {
      const k = byId[nid], o = prev[nid], keep = o && o !== inst && !o.leaving && !o.visited && o.role === 'n' && role === 'n';
      let n;
      if (keep) { n = o; delete NODES[n.key]; n.ghost = false; n.gl = 0; n.sw = 0; t0 = now; }   // önceki çevrede de olan daire yeniden doğmaz: yeni yerine süzülür
      else n = {id: nid, r: 0, op: 0, da: 0, hv: 0, vz: 1, bk: 0, sw: 1, ph: Math.random() * 6.28, bf: .55 + Math.random() * .5, w: o ? o.w : cl.O, ring: colOf(nid), kur: k._t === 'kurum', ghost: false, sx: 0, sy: 0, ss: 1, zc: 1, fog: 1};
      Object.assign(n, {key: nid + '#' + GEN, gen: GEN, cl, loc, rT, role, leaving: false, y0: role === 'n' ? nb.y0 : null, w0: n.w, r0: n.r, op0: n.op, t0, dur: keep ? 1300 : 1100});
      if (role === 'c') {
        const words = k.ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/), lines = ['']; words.forEach(w => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length > 13) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); });
        n.lines = lines.slice(0, 3); n.life = life(k);
      } else n.lab = Object.assign(nameParts(nid, DUP), mode === 'time' && nb && nb.y0 < 9999 ? {c: String(nb.y0)} : {});
      NODES[n.key] = n; CUR[nid] = n; T[nid] = {role, y0: n.y0, n: nb};
      return n;
    };
    let c;
    if (inst) {   // tıklanan daire yeni merkeze DÖNÜŞÜR (aynı nesne): kesintisiz büyür
      delete NODES[inst.key]; c = inst; c.key = id + '#' + GEN; c.gen = GEN; c.cl = cl; c.loc = {x: 0, y: 0, z: 0}; c.visited = false; c.vid = null; c.rf = c.r; c.tc0 = now; c.op0c = c.op; c.rT = cl.cr; c.ghost = false; c.leaving = false; c.role = 'c'; c.y0 = null; c.lab = null;
      const k = byId[id], words = k.ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/), lines = ['']; words.forEach(w => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length > 13) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); });
      c.lines = lines.slice(0, 3); c.life = life(k); NODES[c.key] = c; CUR[id] = c; T[id] = {role: 'c', y0: null, n: undefined};
      c.w0 = c.w; c.t0 = now; c.dur = 1; c.sw = 0;
    } else if (prev[id] && prev[id].role === 'c' && !prev[id].leaving) {   // aynı merkez (süzgeç ya da düzen değişti): yerinde kalır
      c = prev[id]; delete c.rf; c.rT = cl.cr; c.r0 = c.r; c.op0 = c.op; c.w0 = c.w; c.t0 = now; c.dur = 700; CUR[id] = c; T[id] = {role: 'c', y0: null, n: undefined};
    } else c = mk(id, 'c', {x: 0, y: 0, z: 0}, cl.cr, null, base);
    seq.forEach((s, i) => {
      const a = A0 + (i + .5) * st, R = s.inner ? cl.R1 : cl.R2, jit = (((i * 53) % 11) - 5) * 9 + (s.inner ? 0 : 38 * Math.sin(a * 2.3 + 1));
      const n = mk(s.n.id, 'n', {x: Math.cos(a) * R * ex, y: jit, z: Math.sin(a) * R}, Math.min(s.inner ? capIn : capOut, rad(s.n.id) * .82 * (few ? 1.05 : 1)), s.n, base + i / Math.max(1, tot) * 460);   // sırayla, saat yönünde açılır
      EDGES.push({a: c, b: n, w: s.n.w * 1.15, tur: s.n.tur, op: 1, da: (eda && eda.get(n)) || 0, leaving: false});
    });
    return T;
  }
  function buildCross3() {
    CROSS3 = []; CROSSMAP = {};
    if (pair) return;
    const ids = Object.keys(CUR).filter(i => i !== cur), set = new Set(ids), m = {};
    ids.forEach(a => (adj[a] || []).forEach(b => {
      if (!turOn(b.tur)) return; const o = b.kaynak === a ? b.hedef : b.kaynak;
      if (o === a || !set.has(o) || a > o) return;
      (m[a + '|' + o] ||= {a, b: o, rels: []}).rels.push(b);
    }));
    Object.values(m).forEach(c => {
      const tur = PRI[Math.min(...c.rels.map(b => PRI.indexOf(b.tur)))];
      CROSS3.push({a: CUR[c.a], b: CUR[c.b], tur, da: 0});
      (CROSSMAP[c.a] ||= []).push({q: c.b, rels: c.rels}); (CROSSMAP[c.b] ||= []).push({q: c.a, rels: c.rels});
    });
    kick();
  }
  function render3d(id, animate, keepYear) {
    const now = performance.now(), first = !CLUS.length, regen = !first && !pendingInst && id === CLUS[CLUS.length - 1].id;
    let P, inst = null;
    if (first) P = {x: 0, y: 0, z: 0};
    else if (regen) P = CLUS[CLUS.length - 1].O;
    else {
      inst = pendingInst || CUR[id] || Object.values(NODES).find(n => n.id === id && !n.leaving) || null;
      P = inst ? {x: inst.w.x, y: inst.w.y, z: inst.w.z} : {x: CAM.tx + 720, y: CAM.ty, z: CAM.tz - 520};
    }
    pendingInst = null; cur = id; animUntil = now + (animate ? FLY + 1600 : 500); hoverN = null; kick();
    let eda = null;
    if (regen) {   // aynı merkez: sahne silinmez, daireler yeni yerlerine kayar
      eda = new Map(EDGES.map(e => [e.b, e.da])); EDGES = [];
    } else if (!first) {
      GEN++;
      CLUS = CLUS.filter(c => c.gen >= GEN - 3);
      EDGES.forEach(e => { e.leaving = true; e.t0 = now; });
    }
    const prev = CUR; CUR = {};
    const fly = !first && !regen && animate, delay = fly ? FLY * .3 : 0, tA = animate ? now : now - 99999, cl = regen ? CLUS[CLUS.length - 1] : mkCluster(id, P, animate ? now + delay : now - 9000, animate ? 1300 : 1);
    if (!regen) CLUS.push(cl);
    if (!first && !regen) PATHT = animate ? 0 : 1;
    const T = addNodes3(cl, id, seq3(id), inst, tA, regen ? tA : cl.t0, prev, eda);
    Object.values(NODES).forEach(o => { if (CUR[o.id] !== o && !o.leaving) { o.leaving = true; o.gt0 = now; o.op0 = o.op; } });   // yeni çevrede olmayan her şey solup silinir (eski isimler ve yol çizgisi kalmaz)
    prewarm3(Object.values(CUR));
    if (first) { CAM = {tx: 0, ty: 0, tz: 0, yaw: .35, pitch: .72, dist: D0, distT: D0}; TG = {x: 0, y: 0, z: 0, d0: 1}; CAMV = {x: 0, y: 0, z: 0}; if (animate) flight = {kind: 'intro', t0: now, dur: 1700, from: {dist: D0 * 1.9, yaw: -.7}, to: {dist: D0, yaw: .35}}; }
    else if (!regen) {
      TG = {x: P.x, y: P.y, z: P.z, d0: Math.max(1, Math.hypot(P.x - CAM.tx, P.y - CAM.ty, P.z - CAM.tz))};
      if (fly) { if (inst) yawV += (inst.sx > CX ? -1 : 1) * .8; }   // tıklanan yöne doğru hafif dönüş
      else { CAM.tx = P.x; CAM.ty = P.y; CAM.tz = P.z; CAMV = {x: 0, y: 0, z: 0}; }
    }
    if (!keepYear) { yearCut = null; setupYear(T); }
    showInfo(); showMore(); paintNav(); showEk(T); paintChips();
    document.getElementById('drEmpty').style.display = Object.keys(T).length < 2 ? '' : 'none';
    CROSS3 = []; CROSSMAP = {};
    setTimeout(() => { if (D3 && CLUS[CLUS.length - 1] === cl) buildCross3(); }, animate ? delay + 1400 : 30);
    frame3d(performance.now());
  }
  function frame3d(now) {
    const T0 = performance.now(); lastRun = now; if (needF > 0) needF--;
    const dt = clamp((now - (lastT || now)) / 1000, 0, .05); lastT = now;   // rAF damgası performance.now()'dan geride olabilir: negatif dt olmasın
    let busy = false;
    // ---- kamera ----
    if (flight) {
      const f = flight, k = clamp((now - f.t0) / f.dur, 0, 1);
      CAM.dist = lerp(f.from.dist, f.to.dist, easeO(k)); CAM.yaw = lerp(f.from.yaw, f.to.yaw, easeIO(k));   // yalnız açılış
      CAM.distT = f.to.dist; if (k >= 1) { flight = null; CAM.dist = CAM.distT; } busy = true;
    } else {
      if (!drag) {   // sürükleme ataleti
        if (Math.abs(yawV) > .003 || Math.abs(pitchV) > .003) { CAM.yaw += yawV * dt; CAM.pitch = clamp(CAM.pitch + pitchV * dt, .1, 1.3); const f = Math.exp(-dt * 6.5); yawV *= f; pitchV *= f; busy = true; } else yawV = pitchV = 0;
      }
      if (Math.abs(CAM.distT - CAM.dist) > .4) { CAM.dist += (CAM.distT - CAM.dist) * sm(dt, 9); busy = true; } else CAM.dist = CAM.distT;
    }
    if (TG) {   // kamera hedefe yay gibi süzülür; yarıda yeni tıklama gelirse durmadan, hızını koruyarak yön değiştirir
      const d = Math.hypot(TG.x - CAM.tx, TG.y - CAM.ty, TG.z - CAM.tz), mv = d > .3 || Math.hypot(CAMV.x, CAMV.y, CAMV.z) > 2;
      if (mv) {
        [CAM.tx, CAMV.x] = sdamp(CAM.tx, TG.x, CAMV.x, .42, dt); [CAM.ty, CAMV.y] = sdamp(CAM.ty, TG.y, CAMV.y, .42, dt); [CAM.tz, CAMV.z] = sdamp(CAM.tz, TG.z, CAMV.z, .42, dt);
        PATHT = clamp(1 - d / TG.d0, 0, 1); busy = true;
      } else { CAM.tx = TG.x; CAM.ty = TG.y; CAM.tz = TG.z; PATHT = 1; }
      const dT = mv ? .13 * Math.sin(Math.PI * PATHT) : 0, dp = CAM.dip || 0;   // yolda hafif ileri atılma
      if (Math.abs(dT - dp) > .001) { CAM.dip = dp + (dT - dp) * sm(dt, 7); busy = true; } else CAM.dip = dT;
    }
    IDA += ((hover || drag ? .15 : 1) - IDA) * sm(dt, 5);
    // ---- küme açılması, düğüm hareketi ----
    CLUS.forEach(c => { c.sp = easeS((now - c.t0) / c.dur); const tv = c === CLUS[CLUS.length - 1] ? 1 : 0; c.vis += (tv - c.vis) * sm(dt, 5); if (c.sp < 1 || Math.abs(c.vis - tv) > .01) busy = true; });
    Object.keys(NODES).forEach(k => {
      const n = NODES[k], cl = n.cl;
      if (n.ghost || n.leaving) {
        const q = easeO((now - n.gt0) / (n.leaving ? 450 : 1000)), tgt = n.leaving ? 0 : (n.visited ? VISA : GHOPS[Math.min(2, (n.gl || 1) - 1)]);
        n.op = lerp(n.op0, tgt, q); if (!n.leaving && !n.visited) n.r = lerp(n.r0, n.r0 * .8, q); if (q < 1) busy = true; if (n.leaving && q >= 1) delete NODES[k];
      } else {
        // her dairenin kendi saati var: bulunduğu yerden (yeniyse merkezden, kıvrılarak) hedefine akar
        const q = clamp((now - n.t0) / n.dur, 0, 1), e = easeB(q), ang = n.sw ? (1 - easeS(q)) * .9 : 0, ca = Math.cos(ang), sa = Math.sin(ang), O = cl.O;
        const gx = O.x + n.loc.x * ca - n.loc.z * sa, gy = O.y + n.loc.y, gz = O.z + n.loc.x * sa + n.loc.z * ca;
        n.w = {x: lerp(n.w0.x, gx, e), y: lerp(n.w0.y, gy, e), z: lerp(n.w0.z, gz, e)};
        if (n.rf !== undefined && n.role === 'c') { const qc = clamp((now - n.tc0) / (FLY * .9), 0, 1); n.r = lerp(n.rf, n.rT, smooth5(qc)); n.op = lerp(n.op0c, 1, easeO(qc * 2)); if (qc < 1) busy = true; }
        else { n.r = Math.max(0, lerp(n.r0, n.rT, e)); n.op = lerp(n.op0, 1, easeO(q * 1.7)); }
        if (q < 1) busy = true;
      }
    });
    EDGES = EDGES.filter(e => { if (e.leaving) { e.op = Math.max(0, 1 - (now - e.t0) / 400); if (e.op <= 0) return false; busy = true; } return true; });
    // ---- izdüşüm ----
    const B = camBasis(), dist = CAM.dist;
    CLUS.forEach(c => { const p = proj(B, c.O.x, c.O.y, c.O.z); c.sx = p.x; c.sy = p.y; });
    const arr = Object.values(NODES), tb = now * .001, idle = !REDUCE && !LITE;
    arr.forEach(n => {
      const bt = n.role === 'c' || n.visited ? 0 : 1, vt = visOf(n);
      n.bk += (bt - n.bk) * sm(dt, 4);
      if (Math.abs(vt - n.vz) > .005) { n.vz += (vt - n.vz) * sm(dt, 9); busy = true; } else n.vz = vt;   // yıl kaydırıcısında daireler büyüyerek belirir
      const p = proj(B, n.w.x, n.w.y + (idle ? n.bk * IDA * 8 * Math.sin(tb * n.bf + n.ph) : 0), n.w.z); n.sx = p.x; n.sy = p.y; n.ss = p.s; n.zc = p.zc;
      n.fog = clamp((p.zc - 90) / (.28 * dist), 0, 1) * clamp(1.15 - (p.zc - .75 * dist) / (1.7 * dist), .32, 1);
      const tgt = alphaOf(n) * n.fog * (n.visited ? clamp(2.2 - n.ss, .25, 1) : 1), hvT = (hover === n.id && !n.ghost) || n === hoverN ? 1 : 0;
      if (Math.abs(tgt - n.da) > .004) { n.da += (tgt - n.da) * sm(dt, 13); busy = true; } else n.da = tgt;
      if (Math.abs(hvT - n.hv) > .01) { n.hv += (hvT - n.hv) * sm(dt, 14); busy = true; } else n.hv = hvT;
    });
    arr.sort((a, b) => b.zc - a.zc); ORD = arr;
    EDGES.forEach(e => {
      const hv = hover && (e.b.id === hover || e.a.id === hover); let f = hover ? (hv ? 1 : .14) : .72;
      if (focusEkol && (ekolOf(e.b.id) || 'Ekolsüz') !== focusEkol) f *= .2;
      const tgt = e.op * Math.min(e.a.da, e.b.da) * visOf(e.b) * f * (hv ? 1 : 1), hh = hv ? 1 : 0;
      e.hv = (e.hv || 0); if (Math.abs(tgt - e.da) > .004) { e.da += (tgt - e.da) * sm(dt, 13); busy = true; } else e.da = tgt;
      if (Math.abs(hh - e.hv) > .01) { e.hv += (hh - e.hv) * sm(dt, 14); busy = true; } else e.hv = hh;
    });
    CROSS3.forEach(c => {
      const hv = hover && (c.a.id === hover || c.b.id === hover), tgt = Math.min(c.a.da, c.b.da) * (hv ? .95 : (hover ? (crossOn ? .05 : 0) : (crossOn ? .3 : 0)));
      if (Math.abs(tgt - c.da) > .004) { c.da += (tgt - c.da) * sm(dt, 12); busy = true; } else c.da = tgt;
    });
    draw3d(B);
    if (busy) kick(1);
    window.__d3ms = (window.__d3ms || 0) * .9 + (performance.now() - T0) * .1;
  }
  // ---- çizim ----
  function draw3d(B) {
    const th = isDark() ? 'd' : 'l'; if (th !== sprTheme) { sprTheme = th; Object.keys(SPR).forEach(k => delete SPR[k]); Object.keys(LBL).forEach(k => delete LBL[k]); }
    const g = ctx, dk = th === 'd', INK = dk ? '#f1eadf' : '#2a2420', MUT = dk ? '#b3a796' : '#6f6356', HALO = dk ? '#1b1815' : '#f7f3ec';
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    // dilimler ve yörüngeler (zemin düzleminde)
    CLUS.forEach(c => {
      if (c.vis < .02) return;
      const ex = c.ex, sp = Math.max(0, c.sp), O = c.O, P = (R, a) => proj(B, O.x + Math.cos(a) * R * ex * sp, O.y, O.z + Math.sin(a) * R * sp);
    });
    // bağlar
    const ecr = t => dk ? h2r(COL[t]) : mixc(h2r(COL[t]), [0, 0, 0], .3);   // açık zeminde pastel çizgiler soluk kalıyordu
    const ec = t => rgba(ecr(t), 1);
    EDGES.forEach(e => {
      if (e.da < .01) return; let a = e.a, b = e.b; if (b.role === 'c' && a.role !== 'c') { const t = a; a = b; b = t; }   // a: merkeze yakın uç
      const dx = b.sx - a.sx, dy = b.sy - a.sy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ss = (a.ss + b.ss) / 2;
      const x0 = a.sx + ux * a.r * a.ss, y0 = a.sy + uy * a.r * a.ss, x1 = b.sx - ux * b.r * b.ss, y1 = b.sy - uy * b.r * b.ss, cx = (x0 + x1) / 2 - uy * d * .07, cy = (y0 + y1) / 2 + ux * d * .07;   // hepsi aynı yöne hafifçe kıvrılır
      const rgb = ecr(e.tur), lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, rgba(rgb, dk ? .3 : .45)); lg.addColorStop(.55, rgba(rgb, .85)); lg.addColorStop(1, rgba(rgb, 1));
      g.globalAlpha = e.da; g.strokeStyle = lg; g.lineWidth = Math.max(.85, (e.w * .42 + e.hv * 1.1) * ss); g.lineCap = 'round'; g.setLineDash(DASH[e.tur] ? DASH[e.tur].split(' ').map(x => x * ss) : []);
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
    });
    g.setLineDash([]);
    CROSS3.forEach(c => {
      if (c.da < .01) return; const a = c.a, b = c.b, cl = a.cl, mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2;
      g.globalAlpha = c.da; g.strokeStyle = ec(c.tur); g.lineWidth = 1.6 * (a.ss + b.ss) / 2; g.setLineDash(DASH[c.tur] ? DASH[c.tur].split(' ').map(Number) : []);
      g.beginPath(); g.moveTo(a.sx, a.sy); g.quadraticCurveTo(cl.sx + (mx - cl.sx) * .3, cl.sy + (my - cl.sy) * .3, b.sx, b.sy); g.stroke();
    });
    g.setLineDash([]);
    // düğümler (uzak olandan yakına)
    const LAB = [], CIRC = [];
    ORD.forEach(n => {
      if (n.da < .012 || n.r < .5) return;
      const R = n.r * n.ss * (1 + .16 * n.hv) * (.5 + .5 * n.vz);
      CIRC.push({n, x: n.sx, y: n.sy, r: R});
      g.globalAlpha = n.da; marker(g, n.sx, n.sy, R, n.ring, n.kur, n.role === 'c', dk, n.ss);
      if (n.role === 'c') {
        const fs = clamp(n.r * .3, 14, 21), rows = n.lines.map(l => [l, fs, 600, INK, 'b']).concat(n.life ? [[n.life, 11, 500, MUT, 's']] : []), LH = fs * 1.18, tot = rows.length;
        rows.forEach(([t, sz, wt, col, st], i) => { const s = rowSpr(t, sz, wt, col, '', st), k = n.ss; const y = n.sy + (-(tot - 1) * LH / 2 + i * LH) * k; g.drawImage(s.c, n.sx - s.w * k / 2, y - s.base * k + sz * .35 * k, s.w * k, s.h * k); });
      } else LAB.push(n);
    });
    // etiketler: tüm daireler çizildikten sonra (hiçbir daire yazıyı örtmez); her biri için en az çarpışan konum seçilir, yakın olan önce
    const taken = [], hitC = (b, own) => { let c = 0; for (const q of CIRC) { if (q.n === own) continue; const nx = Math.max(b.x0, Math.min(q.x, b.x1)), ny = Math.max(b.y0, Math.min(q.y, b.y1)); if ((nx - q.x) ** 2 + (ny - q.y) ** 2 < q.r * q.r) c++; } return c; };
    const hitL = b => { let c = 0; for (const q of taken) if (b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0) c++; return c; }, OPP = {R: 'L', L: 'R', U: 'D', D: 'U'};
    for (let li = LAB.length - 1; li >= 0; li--) {
      const n = LAB[li], rows = rowsOf(n, MUT, INK), m = rows.length, LH = 15.5;
      const rc = n.visited ? {sx: n.sx, sy: n.sy - 1} : n.cl, dx = n.sx - rc.sx, dy = n.sy - rc.sy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, o = n.r + 6, k = n.ss * (1 + .1 * n.hv);
      const al = ux > .32 ? 1 : ux < -.32 ? -1 : 0, def = al === 1 ? 'R' : al === -1 ? 'L' : uy > 0 ? 'D' : 'U', plain = n.ghost && !n.visited;
      const build = md => rows.map(([t, sz, wt, col, st], i) => {
        const sp = rowSpr(t, sz, wt, col, plain ? '' : HALO, st); let x, y;
        if (md === 'R' || md === 'L') { y = (al ? uy * o : 0) + 4 - (m - 1) * LH / 2 + i * LH; const ox = al ? Math.abs(ux) * o : o; x = md === 'R' ? ox : -ox - sp.w; }
        else { y = md === 'D' ? n.r + 14 + i * LH : -n.r - 6 - (m - 1 - i) * LH; x = -sp.w / 2; }
        return {s: sp, X: n.sx + x * k, Y: n.sy + (y - sp.base) * k + sz * .3 * k};
      });
      let best = null;
      [def, OPP[def], ...['R', 'L', 'U', 'D'].filter(c => c !== def && c !== OPP[def])].forEach((c, ci) => {
        const pl = build(c), bx0 = Math.min(...pl.map(p => p.X)), bx1 = Math.max(...pl.map(p => p.X + p.s.w * k)), by0 = Math.min(...pl.map(p => p.Y)), by1 = Math.max(...pl.map(p => p.Y + p.s.h * k));
        const mx = bx0 < 2 ? 2 - bx0 : bx1 > W - 2 ? W - 2 - bx1 : 0, my = by0 < 2 ? 2 - by0 : by1 > H - 2 ? H - 2 - by1 : 0;   // kenarda etiket kesilmesin
        const b = {x0: bx0 + mx + 2, y0: by0 + my + 3 * k, x1: bx1 + mx - 2, y1: by1 + my - 3 * k};
        const sc = (hitC(b, n) + hitL(b)) * 2 + (mx || my ? .6 : 0) + ci * .05 - (c === n.lpm ? 1.9 : 0);   // son konuma güçlü yatkınlık: yalnız bir çarpışma azalıyorsa yer değiştirir (yazılar kaymasın)
        if (!best || sc < best.sc) best = {sc, c, pl, mx, my, b};
      });
      n.lpm = best.c; taken.push(best.b);
      g.globalAlpha = n.da;
      if (g.roundRect && !plain) {   // etiket rozeti: çizgiler yazının altından geçmesin
        const b = best.b; g.beginPath(); g.roundRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 7 * k);
        g.fillStyle = dk ? 'rgba(18,19,23,.82)' : 'rgba(255,255,255,.82)'; g.fill(); g.lineWidth = 1; g.strokeStyle = dk ? 'rgba(255,255,255,.07)' : 'rgba(52,36,22,.07)'; g.stroke();
      }
      best.pl.forEach(p => g.drawImage(p.s.c, p.X + best.mx, p.Y + best.my, p.s.w * k, p.s.h * k));
    }
    g.globalAlpha = 1;
  }
  window.__d3 = {nodes: () => { const r = cvs.getBoundingClientRect(); return ORD.map(n => ({id: n.id, x: n.sx + r.left, y: n.sy + r.top, r: n.r * n.ss, ghost: n.ghost, da: +n.da.toFixed(2), ctr: n.role === 'c'})); }, cam: () => JSON.stringify(CAM), ms: () => window.__d3ms};
  function marker(g, x, y, R, col, kur, ctr, dk, ss) {   // kişi = daire (beyaz halkalı), kurum = kare, odak = madalyon
    const rgb = h2r(col), edge = dk ? mixc(rgb, [255, 255, 255], .4) : mixc(rgb, [0, 0, 0], .34);
    g.beginPath();
    if (kur) { const q = R * .92; g.rect(x - q, y - q, q * 2, q * 2); g.fillStyle = dk ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(.9, 1.15 * ss); g.strokeStyle = rgba(edge, .95); g.fill(); g.stroke(); return; }
    g.arc(x, y, R, 0, 6.2832);
    if (ctr) {
      g.save(); g.shadowColor = dk ? 'rgba(0,0,0,.5)' : 'rgba(52,36,22,.16)'; g.shadowBlur = 26 * ss; g.shadowOffsetY = 8 * ss; g.fillStyle = dk ? '#24201c' : '#fffdf8'; g.fill(); g.restore();
      g.lineWidth = Math.max(1.4, 2.4 * ss); g.strokeStyle = rgba(edge, .9); g.stroke();
      g.lineWidth = Math.max(.8, ss); g.strokeStyle = rgba(edge, .35); g.beginPath(); g.arc(x, y, R + 8 * ss, 0, 6.2832); g.stroke();   // odak halkası
    } else {
      g.fillStyle = rgba(rgb, .94); g.fill(); g.lineWidth = Math.max(1, 2 * ss); g.strokeStyle = dk ? 'rgba(18,19,23,.9)' : 'rgba(255,255,255,.95)'; g.stroke();
    }
  }
  const moving3 = () => !!flight || !!drag;   // hareket sırasında büyük dilim dolguları çizilmez
  function hit3(px, py) {
    for (let i = ORD.length - 1; i >= 0; i--) {   // en yakın (üstteki) önce
      const n = ORD[i]; if (n.da < .12 || visOf(n) === 0) continue;
      const R = Math.max(9, n.r * n.ss * 1.05); if ((px - n.sx) * (px - n.sx) + (py - n.sy) * (py - n.sy) <= R * R) return n;
    }
    return null;
  }
  function resetScene() {
    cancelAnimationFrame(anim); Object.values(NODES).forEach(n => n.g && n.g.remove()); NODES = {}; EDGES.forEach(e => e.el && e.el.remove()); EDGES = [];
    [gWedge, gEdge, gCross, gRip, gNode, gGhost].forEach(g => g.textContent = ''); CLUS = []; CUR = {}; CROSS = []; CROSS3 = []; CROSSMAP = {}; flight = null; ORD = []; hoverN = null; PATH = []; PATHT = 1;
  }

  function render(id, animate, keepYear, ghosts) {
    const want = mode3d && !pair;
    if (want !== D3) { resetScene(); D3 = want; root.classList.toggle('d3', want); animate = true; keepYear = false; }
    document.getElementById('drHint').style.display = D3 ? '' : 'none'; svg.style.display = D3 ? 'none' : ''; cvs.style.display = D3 ? '' : 'none';
    if (D3) return render3d(id, animate && !REDUCE, keepYear);
    return render2d(id, animate, keepYear, ghosts);
  }

  function go(id, fromHist, inst) {
    if (!byId[id]) return;
    if (!fromHist) { if (hist[hpos] !== id) { hist.length = hpos + 1; hist.push(id); hpos = hist.length - 1; } }
    if (!cur) home0 = id;
    const had = !!cur; hover = null; focusEkol = null; pair = null; stopPlay(); pendingInst = inst || null; render(id, !!cur && !!W, false, false); syncUrl(); if (had && !D3) ripple();
  }
  function ripple() {
    if (REDUCE) return;
    [0, 160].forEach(d => { const c = el('circle', {class: 'rip', cx: CX, cy: CY, r: 60, stroke: colOf(cur)}); c.style.animationDelay = d + 'ms'; gRip.appendChild(c); setTimeout(() => c.remove(), 1700 + d); });
  }
  function goPair(b) {
    if (!byId[b] || b === cur) return;
    hover = null; focusEkol = null; pair = b; stopPlay(); render(cur, true); syncUrl(); document.getElementById('drCmpBox').classList.remove('on');
  }
  const stepHist = d => { const n = hpos + d; if (n >= 0 && n < hist.length) { hpos = n; go(hist[n], true); } };

  // ---- yıl kaydırıcısı ----
  function setupYear(T) {
    const bar = document.getElementById('drTime');
    const ys = pair ? [] : Object.values(T).filter(t => t.role === 'n' && t.y0 < 9999).map(t => t.y0);
    if (ys.length < 3) { YR = null; bar.style.display = 'none'; return; }
    const years = [...new Set(ys)].sort((a, b) => a - b);
    YR = {min: years[0], max: years[years.length - 1], years};
    const r = document.getElementById('drYr'); r.min = YR.min - 1; r.max = YR.max + 1; r.value = YR.max + 1;
    bar.style.display = ''; document.getElementById('drPlay').textContent = '▶'; applyYear(+r.value);
  }
  function applyYear(v) {
    if (!YR) return;
    yearCut = v > YR.max ? null : v;
    document.getElementById('drYl').textContent = yearCut == null ? 'Tümü' : (v < YR.min ? '—' : v);
    const vis = Object.values(NODES).filter(n => n.role === 'n' && !n.leaving && !n.ghost && visOf(n)).length;
    document.getElementById('drYc').textContent = vis + ' bağlantı';
    paintAll();
  }
  function stopPlay() { clearTimeout(playT); playT = null; const b = document.getElementById('drPlay'); if (b) b.textContent = '▶'; }
  function togglePlay() {
    if (playT) { stopPlay(); return; }
    if (!YR) return;
    const r = document.getElementById('drYr'), b = document.getElementById('drPlay'); b.textContent = '❚❚';
    let i = (yearCut == null || +r.value >= YR.max) ? -1 : YR.years.findIndex(y => y > +r.value) - 1;
    const step = () => {
      i++;
      if (i >= YR.years.length) { r.value = YR.max + 1; applyYear(+r.value); stopPlay(); return; }
      r.value = YR.years[i]; applyYear(YR.years[i]);
      playT = setTimeout(step, 520);
    };
    r.value = YR.min - 1; applyYear(YR.min - 1); playT = setTimeout(step, 350);
  }

  // ---- yan panel ----
  function showInfo() {
    if (!cur) return;
    if (pair && !hover) { pairInfo(); return; }
    const id = hover || cur, k = byId[id];
    let rel = '', cr = '';
    if (hover) {
      if (pair) {
        [cur, pair].forEach(c => { const n = neighbors(c).find(x => x.id === hover); if (n) rel += `<div class="rel">${esc(byId[c].ad)} → ${esc(k.ad)}: ${esc(relText(c, n))}</div>`; });
      } else {
        const n = neighbors(cur).find(x => x.id === hover); if (n) rel = `<div class="rel">${esc(byId[cur].ad)} → ${esc(k.ad)}: ${esc(relText(cur, n))}</div>`;
        const cm = (CROSSMAP[hover] || []).slice(0, 5);
        if (cm.length) cr = `<div class="cx"><b>Çevredekilerle bağı:</b> ${cm.map(x => `${esc(byId[x.q].ad)} <span>(${esc(relText(hover, {rels: x.rels}))})</span>`).join('; ')}</div>`;
      }
    }
    const oz = (typeof L === 'function' ? L(k, 'ozet') : k.ozet) || '';
    info.innerHTML = `<div class="nm">${esc(k.ad)}</div><div class="yr">${esc([life(k), DEG[id] ? 'atlasta ' + DEG[id] + ' bağlantı' : ''].filter(Boolean).join(' · '))}</div>${ekolOf(id) ? `<div class="ek"><i style="background:${colOf(id)}"></i>${esc(ekolOf(id))}</div>` : ''}${rel}${cr}${k.katki && typeof katkiHTML === 'function' ? katkiHTML(k, true) : `<div class="oz">${esc(oz.length > 260 ? oz.slice(0, 259) + '…' : oz)}</div>`}${!hover ? `<div class="bt"><button data-act="open">Kişi sayfasını aç →</button><button data-act="cmp" class="g">⇄ Karşılaştır</button></div>` : ''}`;
  }
  function pairInfo() {
    const a = byId[cur], b = byId[pair];
    const dir = neighbors(cur).find(x => x.id === pair), rel = dir ? `Doğrudan bağ: ${esc(relText(cur, dir))}` : 'Aralarında kayıtlı doğrudan bağ yok.';
    const list = SHARED.slice(0, 14).map(s => `<li>${esc(byId[s.id].ad)}<span>${esc(nameParts(cur).b)}: ${esc(relText(cur, s.ra))} · ${esc(nameParts(pair).b)}: ${esc(relText(pair, s.rb))}</span></li>`).join('');
    info.innerHTML = `<div class="nm">${esc(a.ad)} <span>⇄</span> ${esc(b.ad)}</div><div class="rel">${rel}</div>
      <div class="cx"><b>${SHARED.length} ortak bağlantı</b>${SHARED.length > 14 ? ' (ilk 14)' : ''}</div><ul class="shl">${list || '<li>Ortak bağlantı yok.</li>'}</ul>
      <div class="bt"><button data-act="open">${esc(nameParts(cur).b)} →</button><button data-act="swap" class="g">↔ Yer değiştir</button><button data-act="close" class="g">Kapat</button></div>`;
  }
  function showMore() {
    const w = document.getElementById('drMoreWrap');
    w.style.display = REST.length ? '' : 'none';
    document.getElementById('drMoreH').textContent = `Çevrede gösterilmeyen ${REST.length} bağlantı`;
    moreBox.innerHTML = REST.map(n => `<a data-id="${esc(n.id)}"><i style="background:${colOf(n.id)}"></i>${esc(byId[n.id].ad)}<span>${esc(relText(n.from || cur, n))}</span></a>`).join('');
    moreBox.querySelectorAll('a').forEach(a => a.onclick = () => go(a.dataset.id));
  }
  function showEk(T) {
    const c = {}; Object.keys(T).forEach(i => { if (T[i].role === 'c') return; const e = byId[i]._t === 'kurum' ? '' : (ekolOf(i) || 'Ekolsüz'); if (e) c[e] = (c[e] || 0) + 1; });
    const arr = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 9), box = document.getElementById('drEk');
    document.getElementById('drEkW').style.display = arr.length ? '' : 'none';
    box.innerHTML = arr.map(([e, n]) => `<button data-e="${esc(e)}" class="${focusEkol === e ? 'on' : ''}"><i style="background:${(typeof EKOL_RENK !== 'undefined' && EKOL_RENK[e]) || NEUTRAL}"></i>${esc(e)} <b>${n}</b></button>`).join('');
    box.querySelectorAll('button').forEach(b => b.onclick = () => { focusEkol = focusEkol === b.dataset.e ? null : b.dataset.e; box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.e === focusEkol)); paintAll(); });
  }
  function paintNav() {
    document.getElementById('drBack').disabled = hpos <= 0; document.getElementById('drFwd').disabled = hpos >= hist.length - 1;
    const tr = document.getElementById('drTrail'), last = hist.slice(Math.max(0, hpos - 4), hpos + 1);
    tr.innerHTML = last.length > 1 ? last.map((i, j) => j === last.length - 1 ? `<b>${esc(nameParts(i).b)}</b>` : `<a data-id="${esc(i)}">${esc(nameParts(i).b)}</a>`).join(' › ') : '';
    tr.querySelectorAll('a').forEach(a => a.onclick = () => go(a.dataset.id));
  }
  function paintChips() {
    const all = neighbors(cur, true), c = {};
    all.forEach(n => n.rels.forEach(b => { const k = (b.tur === 'kurucu' || b.tur === 'uyelik') ? 'kurum' : b.tur; (c[k] ||= new Set()).add(n.id); }));
    document.querySelectorAll('#drChips button[data-k]').forEach(b => {
      const n = c[b.dataset.k] ? c[b.dataset.k].size : 0; b.querySelector('b').textContent = n; b.classList.toggle('zero', !n);
    });
  }

  function measure() {
    const r = stage.getBoundingClientRect(); W = Math.max(300, r.width); H = Math.max(300, r.height); CX = W / 2; CY = H / 2;
    NARROW = W < 640; S = Math.min(W, H); CAP = NARROW ? 22 : 40;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    if (cvs) { cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR); cvs.style.width = W + 'px'; cvs.style.height = H + 'px'; kick(); }
  }
  function bindSearch(q, res, pick) {
    q.oninput = () => {
      const s = q.value.trim().toLocaleLowerCase('tr'); if (s.length < 2) { res.innerHTML = ''; return; }
      const hit = Object.values(byId).filter(k => k.ad.toLocaleLowerCase('tr').includes(s)).sort((a, b) => (DEG[b.id] || 0) - (DEG[a.id] || 0)).slice(0, 8);
      res.innerHTML = hit.map(k => `<a data-id="${esc(k.id)}"><i style="background:${colOf(k.id)}"></i>${esc(k.ad)} <span>${esc(life(k))}</span></a>`).join('');
      res.querySelectorAll('a').forEach(a => a.onclick = () => { pick(a.dataset.id); q.value = ''; res.innerHTML = ''; });
    };
  }

  function setup() {
    build();
    root = document.createElement('div'); root.id = 'daire';
    root.innerHTML = `<div class="dr-top">
        <div class="dr-nav"><button id="drBack" title="Geri (Alt+←)">‹</button><button id="drFwd" title="İleri (Alt+→)">›</button><button id="drReset" class="txt" title="Her şeyi ilk açılış durumuna döndür: ilk kişi, süzgeçler, kamera, karşılaştırma">↺ Başa dön</button></div>
        <div class="dr-q"><input id="drQ" type="search" aria-label="Kişi ya da kurum ara" placeholder="Kişi ya da kurum ara…" autocomplete="off" spellcheck="false"><div id="drRes" class="dr-res"></div></div>
        <div class="dr-chips" id="drChips"></div>
        <div class="dr-opt">
          <span class="dr-seg" id="drDim" title="Perspektifli 3B sahne ya da düz görünüm"><button data-d="3">3B</button><button data-d="2">Düz</button></span>
          <span class="dr-seg" title="Çevredeki dairelerin nasıl dizileceği"><button data-m="grp">İlişkiye göre</button><button data-m="time">Zamana göre</button></span>
          <button id="drCross" class="dr-tg" title="Çevredeki kişilerin kendi aralarındaki bağları yay olarak göster (üzerine gelince de görünür)">Aralarındaki bağlar</button>
        </div>
      </div>
      <div id="drMain">
        <div id="drLeft">
          <div id="drStage"><div id="drEmpty">Seçili türlerde bağlantı yok. Üstten bir tür aç.</div><div id="drHint">Sürükle: döndür · Tekerlek: yaklaş · İsme tıkla: merkeze al</div></div>
          <div id="drTime"><button id="drPlay" title="Çevrenin yıllar içinde nasıl büyüdüğünü oynat">▶</button><input id="drYr" type="range" aria-label="Yıl" step="1"><b id="drYl">Tümü</b><span id="drYc"></span></div>
        </div>
        <aside id="drPanel">
          <div id="drTrail"></div>
          <div id="drInfo"></div>
          <div id="drCmpBox"><div class="h">Karşılaştırılacak kişi</div><div class="dr-q"><input id="drQ2" type="search" aria-label="Karşılaştırılacak kişi" placeholder="Ad yaz…" autocomplete="off" spellcheck="false"><div id="drRes2" class="dr-res"></div></div></div>
          <div class="ps" id="drEkW"><div class="h">Çevredeki ekoller <small>(tıkla: öne çıkar)</small></div><div id="drEk"></div></div>
          <details class="ps" id="drMoreWrap"><summary id="drMoreH"></summary><div id="drMore"></div></details>
          <details class="ps how"><summary>Nasıl okunur</summary>
            <p>Daire büyüklüğü = atlastaki bağlantı sayısı. Dolgu rengi = ekol. Çizgi rengi = ilişki türü, kalınlığı = süresi. Bir daireye tıklayınca o merkeze gelir; Shift+tıklayınca iki kişi karşılaştırılır.</p>
            <p>Dilimli düzende her dilim kendi içinde eskiden yeniye, saat yönünde dizilir. Zamana göre düzende tüm daire bir saat gibi okunur: üstten başlayıp saat yönünde ilişkinin başlangıç yılı artar; yılı bilinmeyenler en sonda. Alttaki kaydırıcı çevreyi yıl yıl büyütür. Önceki isimlere dönmek için ‹ › düğmelerini ya da paneldeki izi kullan.</p>
          </details>
        </aside>
      </div>`;
    document.body.appendChild(root);
    stage = document.getElementById('drStage'); info = document.getElementById('drInfo'); moreBox = document.getElementById('drMore');
    svg = el('svg', {}); { const df = el('defs', {}), rg = el('radialGradient', {id: 'dShine', cx: '.34', cy: '.26', r: '.8'}); [['0', .9], ['.35', .28], ['.7', .02], ['1', 0]].forEach(([o, a]) => rg.appendChild(el('stop', {offset: o, 'stop-color': '#fff', 'stop-opacity': a}))); df.appendChild(rg); svg.appendChild(df); }
    gWedge = el('g', {}); gEdge = el('g', {}); gCross = el('g', {}); gNode = el('g', {}); gRip = el('g', {}); gGhost = el('g', {}); svg.append(gWedge, gGhost, gRip, gEdge, gCross, gNode); stage.insertBefore(svg, stage.firstChild);
    document.getElementById('drChips').innerHTML = CHIPS.map(([k, ad]) => `<button data-k="${k}" class="${on[k] ? 'on' : ''}" style="--c:${COL[k === 'kurum' ? 'kurucu' : k]}"><i></i>${ad} <b></b></button>`).join('');
    document.querySelectorAll('#drChips button').forEach(b => b.onclick = () => { on[b.dataset.k] = !on[b.dataset.k]; b.classList.toggle('on', on[b.dataset.k]); stopPlay(); render(cur, true); });
    const segB = document.querySelectorAll('.dr-seg button[data-m]');
    const paintSeg = () => segB.forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    segB.forEach(b => b.onclick = () => { if (mode === b.dataset.m) return; mode = b.dataset.m; paintSeg(); const u = new URL(location.href); if (mode === 'time') u.searchParams.set('z', '1'); else u.searchParams.delete('z'); history.replaceState(null, '', u); render(cur, true, true); });
    paintSeg();
    const dimB = document.querySelectorAll('#drDim button'), paintDim = () => dimB.forEach(b => b.classList.toggle('on', (b.dataset.d === '3') === mode3d));
    dimB.forEach(b => b.onclick = () => { const m = b.dataset.d === '3'; if (m === mode3d) return; mode3d = m; paintDim(); stopPlay(); render(cur, true); syncUrl(); });
    paintDim();
    if (document.fonts && document.fonts.load) Promise.all(['600 14px Newsreader', '400 11px Newsreader', 'italic 400 11px Newsreader'].map(f => document.fonts.load(f))).then(() => { Object.keys(LBL).forEach(k => delete LBL[k]); kick(); }).catch(() => {});
    cvs = document.createElement('canvas'); cvs.id = 'drCv'; stage.insertBefore(cvs, stage.firstChild); ctx = cvs.getContext('2d');
    const cpos = e => { const r = cvs.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, isCtr = n => n.role === 'c' && !n.ghost;
    cvs.addEventListener('pointerdown', e => {
      if (e.button) return; drag = {x: e.clientX, y: e.clientY, yaw: CAM.yaw, pitch: CAM.pitch, moved: false, lt: performance.now()}; dragMoved = false; yawV = pitchV = 0;
      try { cvs.setPointerCapture(e.pointerId); } catch (_) {}
    });
    cvs.addEventListener('pointermove', e => {
      if (!D3) return; const [px, py] = cpos(e);
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 6) return;
        if (!drag.moved) { drag.moved = true; dragMoved = true; flight = null; hover = null; hoverN = null; showInfo(); }
        const t = performance.now(), dtm = Math.max(8, t - drag.lt), ny = drag.yaw - dx * .006, np = clamp(drag.pitch + dy * .005, .1, 1.3);
        yawV = clamp(yawV * .6 + (ny - CAM.yaw) / (dtm / 1000) * .4, -4, 4); pitchV = clamp(pitchV * .6 + (np - CAM.pitch) / (dtm / 1000) * .4, -3, 3);
        CAM.yaw = ny; CAM.pitch = np; drag.lt = t; kick(); return;
      }
      const n = hit3(px, py), id = n && !isCtr(n) ? n.id : null; cvs.style.cursor = id ? 'pointer' : 'grab';
      if (id !== hover || (id ? n : null) !== hoverN) { hoverN = id ? n : null; if (id !== hover) { hover = id; showInfo(); } kick(); }
    });
    cvs.addEventListener('pointerup', e => {
      if (!drag) return; const moved = drag.moved; drag = null; setTimeout(() => { dragMoved = false; }, 60); kick();
      if (moved || !D3) return; yawV = pitchV = 0;
      const [px, py] = cpos(e), n = hit3(px, py); if (n && !isCtr(n)) { if (e.shiftKey && !pair) goPair(n.id); else go(n.id, false, n); }
    });
    cvs.addEventListener('pointerleave', () => { if (!drag && hover) { hover = null; hoverN = null; showInfo(); kick(); } });
    cvs.addEventListener('wheel', e => { if (!D3) return; e.preventDefault(); CAM.distT = clamp(CAM.distT * Math.exp(e.deltaY * .0012), 480, MAXD); kick(); }, {passive: false});
    new MutationObserver(() => kick()).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
    const cb = document.getElementById('drCross'); cb.onclick = () => { crossOn = !crossOn; cb.classList.toggle('on', crossOn); paintCross(); kick(); };
    document.getElementById('drBack').onclick = () => stepHist(-1); document.getElementById('drFwd').onclick = () => stepHist(1);
    document.getElementById('drReset').onclick = () => {   // her şey ilk açılış durumuna: ilk kişi, iz, karşılaştırma, süzgeçler, kip, kamera
      const start = home0 || 'freud'; stopPlay(); pair = null; focusEkol = null; hover = null; yearCut = null; crossOn = false; hist.length = 0; hpos = -1;
      Object.assign(on, {analiz: true, hocalik: true, supervizyon: true, aile: true, tedavi: true, isbirligi: true, kopus: true, etki: true, ceviri: true, kurum: false}); mode = 'grp'; mode3d = true;
      cb.classList.remove('on'); ['drQ', 'drQ2'].forEach(i => { document.getElementById(i).value = ''; }); document.getElementById('drCmpBox').classList.remove('on');
      const u = new URL(location.href); u.searchParams.delete('z'); history.replaceState(null, '', u);
      document.querySelectorAll('#drChips button[data-k]').forEach(b => b.classList.toggle('on', !!on[b.dataset.k]));
      paintChips(); paintSeg(); paintDim(); resetScene(); cur = null; go(start);
    };
    document.getElementById('drPlay').onclick = togglePlay;
    document.getElementById('drYr').oninput = e => { stopPlay(); applyYear(+e.target.value); };
    bindSearch(document.getElementById('drQ'), document.getElementById('drRes'), go);
    bindSearch(document.getElementById('drQ2'), document.getElementById('drRes2'), goPair);
    info.onclick = e => {
      const act = e.target.dataset && e.target.dataset.act; if (!act) return;
      if (act === 'open') openEgo(cur);
      else if (act === 'cmp') { const b = document.getElementById('drCmpBox'); b.classList.add('on'); document.getElementById('drQ2').focus(); }
      else if (act === 'close') { pair = null; render(cur, true); syncUrl(); }
      else if (act === 'swap') { const t = cur; cur = pair; pair = t; render(cur, true); syncUrl(); }
    };
    window.openDaire = id => { startId = id; window.view('daire'); };
    const btn = document.createElement('button'); btn.id = 'vDaire'; btn.textContent = 'Radyal ağ';
    document.querySelector('.seg').appendChild(btn); btn.onclick = () => view('daire');
    const _view = window.view;
    window.view = v => {
      const onv = v === 'daire';
      root.classList.toggle('on', onv); btn.classList.toggle('on', onv);
      if (onv) {
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        ['ego', 'yil'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        ['vNet', 'vTl', 'vEgo', 'vYil'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        measure();
        const want = startId && byId[startId] ? startId : null; startId = null;
        if (!cur) { go(want || (byId[Q0.get('k')] ? Q0.get('k') : 'freud')); if (!want && byId[Q0.get('k2')]) goPair(Q0.get('k2')); }
        else if (want && want !== cur) { home0 = want; go(want); }
      } else { stopPlay(); _view(v); }
    };
    window.addEventListener('keydown', e => {
      if (!root.classList.contains('on') || e.target.tagName === 'INPUT') return;
      if (e.altKey && e.key === 'ArrowLeft') stepHist(-1); else if (e.altKey && e.key === 'ArrowRight') stepHist(1);
      else if (e.key === 'Escape' && pair) { pair = null; render(cur, true); syncUrl(); }
      else if (e.key === ' ' && YR && !pair) { e.preventDefault(); togglePlay(); }
    });
    if (!REDUCE && FLOAT) {
      let last = 0;
      const idle = now => {
        requestAnimationFrame(idle);
        if (D3 || !root.classList.contains('on') || root.classList.contains('anim') || now - last < 33) return;
        last = now; const amp = hover ? .12 : 1;
        Object.values(NODES).forEach(n => { if (n.role === 'n') { n.ox = Math.sin(now / 1500 + n.ph) * 3.6 * amp; n.oy = Math.cos(now / 1900 + n.ph * 1.3) * 3.6 * amp; } else { n.ox = n.oy = 0; } });
        paintAll();
      };
      requestAnimationFrame(idle);
    }
    const loop3 = now => {
      requestAnimationFrame(loop3);
      if (!(D3 && root.classList.contains('on') && wantFrame(now))) { lastRaf = 0; return; }
      if (lastRaf) {   // uyarlanır kalite: kare süresi uzunsa hafif moda geç (süsleri kapatır)
        const d = now - lastRaf; dtAvg = dtAvg * .9 + Math.min(d, 100) * .1;
        if (!LITE && dtAvg > 26 && ++slowN > 25) { LITE = true; root.classList.add('lite'); }
      }
      lastRaf = now; frame3d(performance.now());   // tek saat: geçiş başlangıçları da performance.now() ile damgalanıyor
    };
    requestAnimationFrame(loop3);
    setInterval(() => { const t = performance.now(); if (D3 && !document.hidden && root.classList.contains('on') && t - lastRun > 150 && wantFrame(t)) frame3d(t); }, 100);
    new ResizeObserver(() => { if (root.classList.contains('on') && cur) { measure(); if (!D3) render(cur, false, true); else kick(); } }).observe(stage);
    if (Q0.get('v') === 'daire') window.view('daire');
  }
  const t = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length && document.getElementById('vYil')) { clearInterval(t); setup(); } }, 80);
})();
