// home.js — açılış sayfası. Bölümler: (1) kahraman: başlık + arama + CANLI MİNİ DAİRE (Freud çevresi; üzerine gel, tıkla → Daire'de aç),
// (2) ölçek şeridi (sayılar), (3) rotalar (iki isim arası en kısa yol), (4) ekollerin akışı (doğrudan etiketli akış grafiği; TAHMİN olduğu yazılı),
// (5) veri ve kaynaklar. Veri yazmaz; hepsi atlas.json + ekol.json'dan türetilir. Adres: ?v=home (v verilmezse açılışta bu gelir).
(() => {
  const Q0 = new URL(location.href).searchParams;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const NEUTRAL = '#b9b3a8', Y0 = 1885, Y1 = 2026, NY = Y1 - Y0, REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const START = [['freud', 'Sigmund Freud'], ['klein', 'Melanie Klein'], ['jung', 'Carl Gustav Jung'], ['lacan', 'Jacques Lacan'], ['ferenczi', 'Sándor Ferenczi'], ['winnicott', 'D. W. Winnicott']];
  const ROUTES = [['freud', 'lacan'], ['ferenczi', 'winnicott'], ['jung', 'klein']];
  const eCol = n => (typeof EKOL_RENK !== 'undefined' && EKOL_RENK[n]) || NEUTRAL;
  const short = ad => { const p = ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/); return p.length > 1 ? p[p.length - 1] : p[0]; };
  const life = k => `${yr(k.dogum) || '?'}–${yr(k.olum) || ''}`;
  const LEFT = {analiz: 'analisti', hocalik: 'hocası', supervizyon: 'süpervizörü', tedavi: 'hekimi'}, RIGHT = {analiz: 'analiz ettiği', hocalik: 'öğrencisi', supervizyon: 'süpervize ettiği', tedavi: 'hastası'}, TURAD = {aile: 'aile', isbirligi: 'işbirliği', kopus: 'kopuş', etki: 'etki', ceviri: 'çeviri'};
  const PRI = ['analiz', 'hocalik', 'supervizyon', 'tedavi', 'kopus', 'isbirligi', 'aile', 'etki', 'ceviri'];

  // ---------- veri türetme ----------
  function derive() {
    const P = D.kisiler, first = {}, adjP = {};
    D.baglantilar.forEach(b => {
      const y = b.tur === 'aile' ? 0 : yr(b.baslangic); if (y) [b.kaynak, b.hedef].forEach(i => { if (first[i] == null || y < first[i]) first[i] = y; });
      if (byId[b.kaynak] && byId[b.hedef] && byId[b.kaynak]._t === 'kisi' && byId[b.hedef]._t === 'kisi') { (adjP[b.kaynak] ||= new Set()).add(b.hedef); (adjP[b.hedef] ||= new Set()).add(b.kaynak); }
    });
    const iv = {};
    P.forEach(k => { const b = yr(k.dogum); if (!b) return; const d = yr(k.olum) || b + 85; let s = first[k.id] != null ? Math.min(first[k.id], b + 60) : b + 25; s = Math.max(s, b + 14); const e = Math.min(d, b + 88); if (e >= s) iv[k.id] = [s, e]; });
    const names = (typeof EKOLLER !== 'undefined' ? EKOLLER : []).filter(n => n !== 'Kurumlar' && n !== 'Ekolsüz / diğer');
    const cnt = {}; names.forEach(n => cnt[n] = new Array(NY + 1).fill(0)); let unassigned = 0;
    Object.keys(iv).forEach(id => { const e = EKOL[id]; if (!e || !cnt[e]) { unassigned++; return; } const [s, en] = iv[id]; for (let y = Math.max(Y0, s); y <= Math.min(Y1, en); y++) cnt[e][y - Y0]++; });
    const sm = a => a.map((_, i) => { let t = 0, c = 0; for (let j = i - 2; j <= i + 2; j++) if (j >= 0 && j <= NY) { t += a[j]; c++; } return t / c; });
    names.forEach(n => cnt[n] = sm(cnt[n]));
    const used = names.filter(n => cnt[n].some(v => v > .01)), cen = n => { let w = 0, s = 0; cnt[n].forEach((v, i) => { w += v; s += v * i; }); return w ? s / w : 60; };
    return {first, iv, cnt, order: used.sort((a, b) => cen(a) - cen(b)), adjP, unassigned};
  }
  // ---------- akış grafiği ----------
  function curve(pts) {
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function stream(DV) {
    const W = 1100, H = 300, order = DV.order, T = new Array(NY + 1).fill(0);
    order.forEach(n => DV.cnt[n].forEach((v, i) => T[i] += v));
    const mx = Math.max(...T), sc = (H * .86) / mx, bands = [], cum = new Array(NY + 1).fill(0);
    order.forEach(n => {
      const top = [], bot = [];
      for (let i = 0; i <= NY; i++) { const base = H / 2 - T[i] * sc / 2, y0 = base + cum[i] * sc, y1 = y0 + DV.cnt[n][i] * sc, x = i / NY * W; top.push([x, y0]); bot.push([x, y1]); cum[i] += DV.cnt[n][i]; }
      let bi = 0, bt = 0; DV.cnt[n].forEach((v, i) => { if (v > bt && i > 3 && i < NY - 3) { bt = v; bi = i; } });
      bands.push({n, top, bot, bi, th: bt * sc, d: curve(top) + ' L' + bot[NY][0] + ',' + bot[NY][1].toFixed(1) + ' ' + curve(bot.slice().reverse()).replace(/^M[^C]*/, '') + ' Z'});
    });
    return {W, H, bands, T};
  }
  // Yol: kişi ağındaki yol bulucuyla aynı ağırlıklar (ego.js COST; kurucu/üyelik bağları sayılmaz), tıklanınca aynı yol açılsın
  const COST = {analiz:1, hocalik:1, supervizyon:1.1, aile:2, tedavi:1, isbirligi:1.3, kopus:1.5, etki:1.6, ceviri:1.8};
  const route = (DV, a, b) => {
    if (!byId[a] || !byId[b]) return null;
    const adj = {}; D.baglantilar.forEach(x => { if (x.tur === 'kurucu' || x.tur === 'uyelik' || !byId[x.kaynak] || !byId[x.hedef]) return; (adj[x.kaynak] ||= []).push([x.hedef, x.tur]); (adj[x.hedef] ||= []).push([x.kaynak, x.tur]); });
    const dist = {[a]: 0}, prev = {}, done = new Set(), open = new Set([a]);
    while (open.size) {
      let u = null; open.forEach(n => { if (u === null || dist[n] < dist[u]) u = n; });
      open.delete(u); if (u === b) break; done.add(u);
      (adj[u] || []).forEach(([v, t]) => { if (done.has(v)) return; const d = dist[u] + (COST[t] || 2); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; open.add(v); } });
    }
    if (dist[b] === undefined) return null; const path = [b]; while (path[0] !== a) path.unshift(prev[path[0]]); return path;
  };

  const nm = id => { const l = short(byId[id].ad), c = short(byId.freud.ad); if (l !== c) return l; const f = byId[id].ad.replace(/\s*\(.*\)\s*$/, '').split(/\s+/)[0]; return f[0] + '. ' + l; };
  // ---------- canlı mini daire: zaman kadranı (Freud'la ilişkinin başladığı yıl → açı) ----------
  function miniDaire(box, openFn) {
    const cv = box.querySelector('canvas'), tip = box.querySelector('.md-tip'), g = cv.getContext('2d'), C = 'freud', A0 = 1880, A1 = 1940, GAP = .34;
    const nbs = {}; D.baglantilar.forEach(b => { if (b.tur === 'aile' || (b.kaynak !== C && b.hedef !== C)) return; const o = b.kaynak === C ? b.hedef : b.kaynak; if (!byId[o] || byId[o]._t !== 'kisi') return; (nbs[o] ||= []).push(b); });
    const fy = id => Math.min(...nbs[id].map(b => yr(b.baslangic) || 9999));
    const ids = Object.keys(nbs).filter(id => fy(id) < 9999).sort((a, b) => fy(a) - fy(b) || (DEG[b] || 0) - (DEG[a] || 0));
    const perY = {}; ids.forEach(id => (perY[fy(id)] ||= []).push(id));
    // ölçek yoğunluğa göre esner: %40 doğrusal yıl + %60 kişi sırası (kalabalık yıllar daha geniş açı alır, sıra korunur)
    const cum = {}; for (let y = A0, c = 0; y <= A1; y++) { cum[y] = c; c += (perY[y] || []).length; }
    const f = y => { const y0 = Math.max(A0, Math.min(A1, Math.floor(y))), fr = y - y0; return .4 * (y - A0) / (A1 - A0) + .6 * (cum[y0] + fr * (perY[y0] || []).length) / ids.length; };
    const ang = y => -Math.PI / 2 + GAP / 2 + f(y) * (6.2832 - GAP);
    const N = ids.map((id, i) => { const y = fy(id), grp = perY[y], k = grp.indexOf(id), b = nbs[id].find(x => yr(x.baslangic) === y) || nbs[id][0];
      return {id, yil: y, b, k: i, a: ang(y + (k + .5) / grp.length), r: Math.min(9, 3.2 + Math.sqrt(DEG[id] || 1) * 1.15), col: eCol(EKOL[id]), tur: b.tur, hv: 0, x: 0, y: 0}; });
    const byDeg = [...N].sort((a, b) => (DEG[b.id] || 0) - (DEG[a.id] || 0));
    { // lejant: kadranda geçen ilişki türleri (çizgi rengi) + nokta/büyüklük açıklaması
      const say = {}; N.forEach(n => { say[n.tur] = (say[n.tur] || 0) + 1; });
      const lg = document.createElement('div'); lg.className = 'hm-leg';
      lg.innerHTML = Object.keys(say).sort((a, b) => say[b] - say[a]).map(t => `<span><i style="background:${(typeof REL !== 'undefined' && REL[t] && REL[t].renk) || '#bbb'}"></i>${(typeof REL !== 'undefined' && REL[t] && REL[t].ad) || t}</span>`).join('') + '<span class="nt">nokta rengi: ekol · büyüklük: bağlantı sayısı</span>';
      box.after(lg);
    }
    let W = 0, H = 0, DPR = 1, hover = null, vis = true, t0 = null;
    const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; DPR = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); if (W) draw(performance.now()); };
    const dk = () => document.documentElement.dataset.theme === 'dark', hexRgb = h => { const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    const relCol = t => (typeof REL !== 'undefined' && REL[t] && REL[t].renk) || '#bbb';
    function mark(x, y, r, col, a, ctr) {
      const c = hexRgb(col), edge = dk() ? c.map(v => Math.round(v + (255 - v) * .4)) : c.map(v => Math.round(v * .66));
      g.save(); g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = ctr ? `rgba(${c.join(',')},${dk() ? .22 : .17})` : `rgba(${c.join(',')},.92)`; g.fill();
      g.lineWidth = ctr ? 1.7 : 1.1; g.strokeStyle = `rgba(${edge.join(',')},.95)`; g.stroke(); g.restore();
    }
    function draw(t) {
      if (t0 == null) t0 = t;
      const p = REDUCE ? 1 : Math.min(1, (t - t0) / 3400), ep = 1 - Math.pow(1 - p, 3), Yc = A0 + ep * (A1 - A0);
      g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, R = Math.max(60, Math.min(W / 2 - 100, H / 2 - 30)), ink = dk() ? '#ede6dc' : '#2a2420', mut = dk() ? '#ab9f90' : '#7d7266', lane = Math.max(9, R * .075);
      // kadran: çember, yıl çentikleri, on yıl etiketleri
      g.strokeStyle = mut; g.globalAlpha = .45; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, ang(A0), ang(A1)); g.stroke();
      g.font = `500 11px Newsreader, Georgia, serif`; g.textAlign = 'center'; g.fillStyle = mut;
      for (let y = A0; y <= A1; y++) { const a = ang(y), dec = y % 10 === 0, L = dec ? 7 : 3; g.globalAlpha = dec ? .7 : .3; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - L), cy + Math.sin(a) * (R - L)); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke();
        if (dec && y < A1) { const rr = R - lane * 2 - 18; g.globalAlpha = .75; g.fillText(String(y), cx + Math.cos(a) * rr, cy + Math.sin(a) * rr + 4); } }
      // 1939: Freud'un ölümü
      { const a = ang(1939.5); g.globalAlpha = .6; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - lane * 2), cy + Math.sin(a) * (R - lane * 2)); g.lineTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6)); g.stroke(); g.setLineDash([]); }
      g.globalAlpha = 1;
      N.forEach(n => { const rr = R - 7 - (n.k % 2) * lane - n.r; n.x = cx + Math.cos(n.a) * rr; n.y = cy + Math.sin(n.a) * rr; n.hv += ((hover === n.id ? 1 : 0) - n.hv) * .2; n.on = Math.max(0, Math.min(1, (Yc - n.yil) / 2.5)); });
      // Freud'dan eğri çizgiler (saat yönünde hafif kıvrım; merkez dairenin kenarından başlar)
      const cr = Math.max(34, Math.min(W, H) * .1);
      N.forEach(n => { if (!n.on) return; const d = Math.hypot(n.x - cx, n.y - cy), ca = n.a - .5, qx = cx + Math.cos(ca) * d * .55, qy = cy + Math.sin(ca) * d * .55;
        g.globalAlpha = n.on * (hover ? (hover === n.id ? .95 : .1) : .38); g.strokeStyle = relCol(n.tur); g.lineWidth = hover === n.id ? 2.2 : 1.1; const sa = Math.atan2(qy - cy, qx - cx); g.beginPath(); g.moveTo(cx + Math.cos(sa) * cr, cy + Math.sin(sa) * cr); g.quadraticCurveTo(qx, qy, n.x, n.y); g.stroke(); });
      // ilerleyen akrep (yalnız açılışta)
      if (p < 1) { const a = ang(Yc); g.globalAlpha = .55 * (1 - ep * .4); g.strokeStyle = ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R + 4), cy + Math.sin(a) * (R + 4)); g.stroke(); }
      g.globalAlpha = 1; mark(cx, cy, cr, eCol(EKOL[C]), 1, true);
      g.fillStyle = ink; g.textAlign = 'center'; g.font = `600 ${Math.max(15, Math.min(W, H) * .036)}px Newsreader, Georgia, serif`; g.fillText('Freud', cx, cy);
      g.fillStyle = mut; g.font = `500 11px Newsreader, Georgia, serif`; g.fillText(p < 1 ? String(Math.floor(Yc)) : '1856–1939', cx, cy + 15);
      N.forEach(n => { if (!n.on) return; mark(n.x, n.y, n.r * (1 + n.hv * .35), n.col, n.on * (hover && hover !== n.id ? .3 : 1), false); });
      // etiketler: dışarıda, derece sırasıyla, çakışmayan çakışmayan her isim (üzerine gelinen her zaman)
      const boxes = [], lab = n => { const a = n.a, lx = cx + Math.cos(a) * (R + 10), ly = cy + Math.sin(a) * (R + 10), cs = Math.cos(a), sn = Math.sin(a), s = nm(n.id) + (hover === n.id ? ' · ' + n.yil : '');
        g.font = `${hover === n.id ? 600 : 500} 13px Newsreader, Georgia, serif`; const w = g.measureText(s).width, al = cs > .25 ? 'left' : cs < -.25 ? 'right' : 'center', x0 = al === 'left' ? lx : al === 'right' ? lx - w : lx - w / 2, by = ly + (al === 'center' ? (sn > 0 ? 12 : -4) : 4) + sn * 3;
        return {s, al, x: al === 'left' ? lx : al === 'right' ? lx : lx, y: by, b: [x0 - 2, by - 11, x0 + w + 2, by + 3]}; };
      const hit = (b, c) => b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3], put = [];
      const hn = hover && N.find(n => n.id === hover); if (hn) { const L = lab(hn); boxes.push(L.b); put.push([hn, L]); }
      byDeg.forEach(n => { if (!n.on || n === hn) return; const L = lab(n); if (L.b[0] < 2 || L.b[2] > W - 2 || L.b[1] < 2 || L.b[3] > H - 2 || boxes.some(b => hit(b, L.b))) return; boxes.push(L.b); put.push([n, L]); });
      put.forEach(([n, L]) => { g.globalAlpha = n.on * (hover && hover !== n.id ? .4 : 1); g.fillStyle = hover === n.id ? ink : mut; g.font = `${hover === n.id ? 600 : 500} 13px Newsreader, Georgia, serif`; g.textAlign = L.al; g.fillText(L.s, L.x, L.y); });
      g.globalAlpha = 1;
    }
    const pick = (px, py) => { let best = null; N.forEach(n => { if (!n.on) return; const d = Math.hypot(px - n.x, py - n.y); if (d <= n.r + 7 && (!best || d < best.d)) best = {id: n.id, d}; }); return best && best.id; };
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(), id = pick(e.clientX - r.left, e.clientY - r.top); cv.style.cursor = id ? 'pointer' : 'default';
      if (id !== hover) {
        hover = id;
        if (id) { const k = byId[id], b = N.find(n => n.id === id).b, lab = ['analiz', 'hocalik', 'supervizyon', 'tedavi'].includes(b.tur) ? (b.kaynak === C ? RIGHT : LEFT)[b.tur] : (TURAD[b.tur] || b.tur);
          tip.innerHTML = `<b>${esc(k.ad.replace(/\s*\(.*\)\s*$/, ''))}</b><span>${esc(EKOL[id] || 'Ekolsüz')} · ${esc(life(k))}</span><em>Freud'un ${esc(lab)}${b.baslangic ? ' (' + esc(yr(b.baslangic)) + ')' : ''}</em>`; tip.classList.add('on'); }
        else tip.classList.remove('on');
      }
    });
    cv.addEventListener('pointerleave', () => { hover = null; tip.classList.remove('on'); });
    cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), id = pick(e.clientX - r.left, e.clientY - r.top); if (id) openFn(id); });
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }, {threshold: .05}).observe(cv);
    const loop = t => { requestAnimationFrame(loop); if (!vis || !cv.offsetParent) return; draw(t); };
    requestAnimationFrame(loop);
  }

  function setup() {
    const DV = derive(), root = document.createElement('div'); root.id = 'home';
    const nK = D.kisiler.length, nKu = D.kurumlar.length, nB = D.baglantilar.length, nO = D.olaylar.length, nM = D.metinler.length, meta = D.meta || {};
    const ST = stream(DV), routes = ROUTES.map(([a, b]) => ({a, b, p: route(DV, a, b)})).filter(r => r.p);
    const eras = [[1880, 1914, '1880–1914'], [1914, 1933, '1914–1933'], [1933, 1945, '1933–1945'], [1945, 1970, '1945–1970'], [1970, 2001, '1970–2000'], [2001, 2027, '2000–2026']];
    const eraN = eras.map(([a, b]) => D.kisiler.filter(k => DV.first[k.id] != null && DV.first[k.id] >= a && DV.first[k.id] < b).length);
    const labels = []; ST.bands.slice().sort((a, b) => b.th - a.th).forEach(b => { if (b.th < 15) return; const fx = b.bi / NY * 100, fy = (b.top[b.bi][1] + b.bot[b.bi][1]) / 2 / ST.H * 100; if (labels.every(l => Math.abs(l.fx - fx) > 15 || Math.abs(l.fy - fy) > 11)) labels.push({fx: Math.min(Math.max(fx, 9), 91), fy, n: b.n}); });
    // Psikanalizin kadınları (metin K14, 2026-12-06): yalnız atlas kayıtlarından; giriş cümleleri kişi/olay kayıtlarının özetlerine dayanır
    // (hilferding, spielrein, hug-hellmuth, e-1927-londra-cocuk-analizi, e-bps-uc-grup-1946). Cinsiyet: Wikidata, psychoanalytikerinnen.de ya da zamir; addan tahmin yok.
    const kEn = LANG === 'en', KW = D.kisiler.filter(k => k.cinsiyet === 'kadin'), kBil = D.kisiler.filter(k => k.cinsiyet).length, kBos = D.kisiler.length - kBil;
    const kBosTr = D.kisiler.filter(k => !k.cinsiyet && (k.merkezler || []).some(m => /stanbul|Ankara|zmir|Türkiye/.test(m.sehir || ''))).length;
    const kPay = (a, b) => { const g = D.kisiler.filter(k => k.cinsiyet && yr(k.dogum) >= a && yr(k.dogum) < b); return g.length ? Math.round(g.filter(k => k.cinsiyet === 'kadin').length / g.length * 100) : 0; };
    const kP0 = Math.round(KW.length / kBil * 100), kP1 = kPay(1850, 1900), kP2 = kPay(1900, 1951), kSabit = Math.abs(kP1 - kP2) <= 5;
    const kA = id => `<a data-k="${id}" href="?v=ego&k=${id}">${esc(byId[id].ad)}</a>`;
    const kDec = []; for (let d = 1850; d <= 1950; d += 10) { const g = D.kisiler.filter(k => k.cinsiyet && Math.floor((yr(k.dogum) || 0) / 10) * 10 === d); kDec.push([d, g.filter(k => k.cinsiyet === 'kadin').length, g.length]); }
    const kMax = Math.max(...kDec.map(x => x[2]), 1);
    const kKur = {}; D.baglantilar.forEach(b => { if (b.tur === 'kurucu' && (byId[b.kaynak] || {}).cinsiyet === 'kadin' && byId[b.hedef]) { const r = kKur[b.hedef] ||= {id: b.hedef, y: yr(b.baslangic) || yr(byId[b.hedef].kurulus) || 9999, w: []}; r.w.push(b.kaynak); } });
    const kKurN = Object.keys(kKur).length, kKurL = Object.values(kKur).sort((a, b) => a.y - b.y).slice(0, 9);
    const kTop = KW.slice().sort((a, b) => (DEG[b.id] || 0) - (DEG[a.id] || 0)).slice(0, 14);
    root.innerHTML = `<div class="hm-wrap">
      <section class="hm-hero">
        <div class="hm-copy">
          <div class="hm-kicker">Etkileşimli tarih atlası · 1880–2026</div>
          <h1>${LANG === 'en' ? 'Atlas of the<br>History of Psychoanalysis' : 'Psikanaliz<br>Tarihi Atlası'}</h1>
          <p class="hm-lead">Psikanalizin kişilerini, kurumlarını ve aralarındaki hocalık, analiz, işbirliği ve kopuş bağlarını zaman ve mekân içinde inceleyin.</p>
          <div class="hm-search"><input id="hmQ" type="search" aria-label="Kişi ya da kurum ara" placeholder="Bir kişi ya da kurum ara…" autocomplete="off" spellcheck="false"><div id="hmRes"></div></div>
          <div class="hm-start"><span>Bir isimle başlayın</span><div>${START.filter(([id]) => byId[id]).map(([id, ad]) => `<button data-id="${id}">${esc(ad)}</button>`).join('')}<button data-rnd="1" class="rnd">↻ Rastgele</button></div></div>
        </div>
        <div class="hm-vis"><div class="hm-md" id="hmMd"><canvas></canvas><div class="md-tip"></div></div><div class="hm-cap">Freud'un çevresi, yıl yıl: her isim, Freud'la ilişkisinin başladığı yılda durur. Bir isme tıklayın, atlasta o isimden devam edin.</div></div>
      </section>

      <section class="hm-strip rv">${[[nK, 'kişi'], [nKu, 'kurum'], [nB, 'bağlantı'], [nO, 'olay'], [nM, 'metin']].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</section>

      <section class="hm-sec hm-views-sec">
        <div class="hm-h rv"><span>Görünümler</span><h2>Aynı veriye sekiz bakış</h2><p>Her görünüm başka bir soruya yanıt verir. Bir kişinin sayfasındaki düğmelerle aynı kişiyi radyal ağda ya da soy ağacında da açabilirsiniz.</p></div>
        <div class="hm-views"><button class="hm-view rv" data-v="ego"><span>Kişi</span><b>Kişi ağı</b><em>Bir analistin hayatı: kimden öğrendi, kime aktardı, nerelerde yaşadı, ne yazdı.</em></button><button class="hm-view rv" data-v="daire"><span>Kişi</span><b>Radyal ağ</b><em>Bir kişinin çevresi tek bakışta: kimlerle, hangi ilişkiyle, hangi yıldan beri.</em></button><button class="hm-view rv" data-v="soy"><span>Kişi</span><b>Soy ağacı</b><em>Analiz ve hocalık zinciri kuşaklar boyunca kimden kime uzanıyor.</em></button><button class="hm-view rv" data-v="kav"><span>Kavram</span><b>Kavramlar</b><em>Hangi kavram kiminle anılıyor; aynı ailedeki kavramlar ve atlastaki ilgili metinler.</em></button><button class="hm-view rv" data-v="net"><span>Zaman</span><b>Ülke şeritleri</b><em>Kim hangi ülkede, ne zaman çalıştı; bağlar sınırları nasıl aştı.</em></button><button class="hm-view rv" data-v="yil"><span>Zaman</span><b>Yıllar</b><em>Seçtiğiniz yılda neler oldu: kuruluşlar, göçler, yeni bağlar, doğumlar.</em></button><button class="hm-view rv" data-v="tl"><span>Zaman</span><b>Kronoloji</b><em>Olaylar, metinler ve kuruluşlar tarih sırasıyla, onyıl onyıl.</em></button><button class="hm-view rv" data-v="goc"><span>Mekân</span><b>Göç</b><em>Şehirden şehre yer değiştirmeler haritada; 1933 sonrası sürgün yolları.</em></button><a class="hm-view rv" href="yontem.html"><span>Kaynak</span><b>Yöntem ve sınırlar</b><em>Veri nasıl kuruldu, “doğrulandı” ne demek, neler eksik.</em></a></div>
      </section>

      <section class="hm-sec">
        <div class="hm-h rv"><span>${LANG === 'en' ? 'Guided stories' : 'Rehberli anlatılar'}</span><h2>${LANG === 'en' ? 'Four stories, step by step' : 'Adım adım dört anlatı'}</h2><p>${LANG === 'en' ? 'Each step is a short text drawn from atlas records and opens the matching view; a bar at the bottom leads to the next step.' : 'Her adım atlas kayıtlarından derlenmiş kısa bir metindir ve ilgili görünümü açar; alttaki çubuk bir sonraki adıma götürür.'}</p></div>
        <div class="hm-anl" id="hmAnl"></div>
        <p class="hm-anl-all"><a href="${LANG === 'en' ? 'anlatilar.en.html' : 'anlatilar.html'}">${LANG === 'en' ? 'All stories and their sources →' : 'Bütün anlatılar ve kaynakları →'}</a></p>
      </section>

      <section class="hm-sec">
        <div class="hm-h rv"><span>${LANG === 'en' ? 'In-depth guides' : 'Derin rehberler'}</span><h2>${LANG === 'en' ? 'One theorist, in depth' : 'Tek kuramcı, derinlemesine'}</h2><p>${LANG === 'en' ? 'Concepts, method, works and critiques, with page-level citations to the primary texts. Written in Turkish; the Klein guide is also in English.' : 'Kavramlar, yöntem, eserler ve eleştiriler; birincil metinlere sayfa künyesiyle. Her bilgi eser, yıl ve basılı sayfayla verilir.'}</p></div>
        <div class="hm-anl"><a class="hm-anl-k rv" href="${LANG === 'en' ? 'rehber/klein/en/index.html' : 'rehber/klein/index.html'}"><b>Melanie Klein</b><span>${LANG === 'en' ? 'Play technique, unconscious phantasy, the paranoid-schizoid and depressive positions, projective identification, envy: 29 concepts, chronology, successors and critiques.' : 'Oyun tekniği, bilinçdışı fantezi, paranoid-şizoid ve depresif konum, yansıtmalı özdeşim, haset: 29 kavram, eser kronolojisi, ardılları ve eleştiriler.'}</span><em>${LANG === 'en' ? 'Open the guide →' : 'Rehberi aç →'}</em></a></div>
        <p class="hm-anl-all"><a href="${LANG === 'en' ? 'rehberler.en.html' : 'rehberler.html'}">${LANG === 'en' ? 'All in-depth guides →' : 'Bütün derin rehberler →'}</a></p>
      </section>

      <section class="hm-sec">
        <div class="hm-h rv"><span>Rotalar</span><h2>Bir yolculuk seçin</h2><p>İki ismi birbirine bağlayan en kısa kayıtlı yol; her adım gerçek bir hocalık, analiz, işbirliği ya da etki bağıdır.</p></div>
        <div class="hm-routes">${routes.map(r => `<button class="hm-route rv" data-a="${r.a}" data-b="${r.b}"><span class="ttl"><b>${esc(short(byId[r.a].ad))} → ${esc(short(byId[r.b].ad))}</b><em>${r.p.length - 1} adım</em></span><span class="ch">${r.p.map((id, i) => `<span class="st${i === 0 || i === r.p.length - 1 ? ' e' : ''}"><i style="background:${eCol(EKOL[id])}"></i><u>${esc(short(byId[id].ad))}</u></span>`).join('<s></s>')}</span><span class="go">Yolu göster <i>→</i></span></button>`).join('')}</div>
      </section>

      <section class="hm-sec">
        <div class="hm-h rv"><span>Ekollerin akışı</span><h2>Ekoller yıllar içinde nasıl büyüdü</h2><p>Her şerit bir ekol; kalınlık o yıl etkin sayılan kişi sayısı. <b>Bu bir tahmindir:</b> her kişi, atlasta ilk bağının kaydedildiği yıldan ölümüne (ölüm yılı yoksa doğumdan 85 yıl sonrasına) kadar etkin sayıldı. Henüz bir ekole atanmamış ${DV.unassigned} kişi grafikte yer almaz.</p></div>
        <div class="hm-stream rv" id="hmStream"><svg viewBox="0 0 ${ST.W} ${ST.H}" preserveAspectRatio="none">${ST.bands.map((b, i) => `<path class="bd" data-i="${i}" d="${b.d}" fill="${eCol(b.n)}" fill-opacity=".92"/>`).join('')}<line id="hmGuide" x1="0" y1="0" x2="0" y2="${ST.H}" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="2 4" style="display:none"/></svg>
          <div class="hm-bl">${labels.map(l => `<span style="left:${l.fx.toFixed(1)}%;top:${l.fy.toFixed(1)}%">${esc(l.n)}</span>`).join('')}</div>
          <div class="hm-ax">${[1900, 1925, 1950, 1975, 2000].map(y => `<span style="left:${((y - Y0) / NY * 100)}%">${y}</span>`).join('')}</div><div class="hm-tip" id="hmTip"></div></div>
      </section>

      <section class="hm-sec">
        <div class="hm-h rv"><span>${kEn ? 'The women of psychoanalysis' : 'Psikanalizin kadınları'}</span><h2>${kEn ? 'Founders, theorists, pioneers' : 'Kurucular, kuramcılar, öncüler'}</h2>
          <p class="kd-in" style="margin-bottom:12px">${kEn
            ? `Women have been part of psychoanalysis since its first generation. In 1910 ${kA('hilferding')} became the first woman member of the Vienna Psychoanalytic Society; ${kA('spielrein')}’s best-known paper is regarded as a forerunner of Freud’s concept of the death drive. Child analysis is largely the work of women: ${kA('hug-hellmuth')} is considered the first child analyst, and the debate between ${kA('klein')} and ${kA('anna-freud')}, which began at the 1927 symposium on child analysis in London, ended in 1946 with the British Psychoanalytical Society dividing into three groups (Kleinians, Anna Freudians and Independents).`
            : `Kadınlar psikanalizde ilk kuşaktan beri var. ${kA('hilferding')} 1910'da Viyana Psikanaliz Cemiyeti'nin ilk kadın üyesi oldu; ${kA('spielrein')}'in en bilinen makalesi, Freud'un ölüm dürtüsü kavramının habercisi sayılır. Çocuk analizi büyük ölçüde kadınların eseridir: ${kA('hug-hellmuth')} ilk çocuk analisti kabul edilir; ${kA('klein')} ile ${kA('anna-freud')} arasında 1927'de Londra'daki çocuk analizi sempozyumunda başlayan tartışma, 1946'da İngiliz Psikanaliz Derneği'nin üç gruba (Klein'cılar, Anna Freud'cular ve Bağımsızlar) ayrılmasıyla sonuçlandı.`}</p>
          <p>${kEn
            ? `There are <b>${KW.length} women</b> in the atlas: ${kP0}% of the ${kBil} people whose gender is stated in sources. ${kSabit ? 'The share hardly changes across generations' : 'The share changes across generations'}: ${kP1}% of those born before 1900, ${kP2}% of those born 1900–1950.`
            : `Atlasta <b>${KW.length} kadın</b> var; cinsiyeti kaynaklarda belirtilen ${kBil} kişi içinde payları yüzde ${kP0}. ${kSabit ? 'Bu pay kuşaklar boyunca pek değişmez' : 'Bu pay kuşaktan kuşağa değişir'}: 1900'den önce doğanlarda yüzde ${kP1}, 1900–1950 arasında doğanlarda yüzde ${kP2}.`}</p></div>
        <div class="hm-kd rv">
          <div class="kd-ch"><div class="kd-t">${kEn ? 'Women and men by decade of birth' : 'Doğum onyılına göre kadınlar ve erkekler'}</div><div class="kd-bars">${kDec.map(([d, w, n]) => `<div title="${d}: ${w} / ${n}"><u style="height:${(n / kMax * 100).toFixed(1)}%"><i style="height:${n ? (w / n * 100).toFixed(1) : 0}%"></i></u><span>${d % 50 ? '' : d}</span></div>`).join('')}</div><div class="kd-lg"><span><i class="w"></i>${kEn ? 'women' : 'kadın'}</span><span><i></i>${kEn ? 'men' : 'erkek'}</span></div>
            <p class="kd-oku">${kEn ? 'Each column is a decade of birth: its height shows how many people in the atlas were born in that decade, the coloured part shows the women. Hover over a column for the figures.' : 'Her sütun bir doğum onyılıdır: sütunun boyu atlasta o onyılda doğan kişi sayısını, renkli kısmı kadınları gösterir. Sayılar için sütunun üzerine gelin.'}</p></div>
          <div class="kd-kur"><div class="kd-t">${kEn ? 'The earliest institutions with women among their founders' : 'Kurucuları arasında kadın olan ilk kurumlar'}</div><p class="kd-oku" style="margin:0 0 6px">${kEn ? `Women are among the founders of ${kKurN} institutions in the atlas; these are the ${kKurL.length} earliest, with the year of founding and the women founders.` : `Kadınlar atlastaki ${kKurN} kurumun kurucuları arasında. Burada en erken kurulan ${kKurL.length} kurum, kuruluş yılı ve kurucu kadınlarla birlikte yer alıyor.`}</p>${kKurL.map(r => `<div class="kd-r"><b>${r.y < 9999 ? r.y : ''}</b><span>${esc((kEn && byId[r.id].ad_en) || byId[r.id].ad)}<em>${r.w.map(i => `<a data-k="${esc(i)}" href="?v=ego&k=${esc(i)}">${esc(byId[i].ad)}</a>`).join(', ')}</em></span></div>`).join('')}</div>
        </div>
        <div class="kd-top rv"><div class="kd-t">${kEn ? 'The women with the most ties in the atlas' : 'Atlasta en çok bağı olan kadınlar'}</div><div>${kTop.map(k => `<a data-k="${esc(k.id)}" href="?v=ego&k=${esc(k.id)}"><i style="background:${eCol(EKOL[k.id])}"></i>${esc(k.ad)}<em>${life(k)}</em></a>`).join('')}</div>
        <p class="kd-oku">${kEn ? 'Ranked by the number of ties the atlas records for each person; this is not a ranking of importance.' : 'Sıra, atlasın her kişi için kaydettiği bağ sayısına göredir; bir önem sıralaması değildir.'}</p>
        <button type="button" class="kd-all">${kEn ? 'List all women in the person network' : 'Tüm kadınları kişi ağında listele'} <i>→</i></button></div>
        <p class="hm-note rv">${kEn
          ? `The figures reflect the atlas’s selection, not the actual make-up of the field: the atlas concentrates on the main centres and on people whose relationships are recorded in sources, so women who are rarely mentioned in sources may be missing here. Gender is taken from Wikidata, from <a href="https://www.psychoanalytikerinnen.de/" target="_blank" rel="noopener">psychoanalytikerinnen.de</a> (a biographical dictionary of women psychoanalysts) or from the pronouns in a source text; it is never guessed from the name. Gender is blank for ${kBos} people${kBosTr * 2 > kBos ? ', most of them Turkish records, because Turkish has no gendered pronouns' : ''}. The chart shows only people with a recorded year of birth.`
          : `Sayılar alanın gerçek dağılımını değil, atlasın seçimini yansıtır: atlas ana merkezlere ve ilişkileri kaynaklarda kayıtlı kişilere ağırlık verir; kaynaklarda az anılan kadınlar burada eksik kalmış olabilir. Cinsiyet; Wikidata kaydından, kadın psikanalistlerin biyografi sözlüğü <a href="https://www.psychoanalytikerinnen.de/" target="_blank" rel="noopener">psychoanalytikerinnen.de</a>'den ya da kaynak metindeki zamirlerden alınır; addan tahmin yapılmaz. ${kBos} kişinin cinsiyeti boş${kBosTr * 2 > kBos ? '; bunların çoğu Türkiye kayıtlarıdır, çünkü Türkçe kaynaklar cinsiyeti zamirle belli etmez' : ''}. Grafik yalnız doğum yılı kayıtlı kişileri gösterir.`}</p>
      </section>

      <section class="hm-sec">
        <div class="hm-h rv"><span>Veri ve kaynaklar</span><h2>Neye dayanıyor</h2></div>
        <div class="hm-era rv"><div class="bar">${eraN.map((n, i) => `<u style="flex:${Math.max(n, 1)}"><i style="opacity:${.25 + i * .15}"></i></u>`).join('')}</div><div class="lb">${eras.map(([, , l], i) => `<span style="flex:${Math.max(eraN[i], 1)}"><b>${eraN[i]}</b> ${l}</span>`).join('')}</div></div>
        <p class="hm-note rv">Çubuk, kişilerin atlasta ilk kayıt dönemine göre dağılımıdır. Sürüm ${esc(meta.surum || '')}. Kayıtların neredeyse tamamı en az bir ikincil kaynak sayfasında kontrol edilmiştir; bu, birincil kaynakla sayfa düzeyinde doğrulama değildir. Durum ve güven bilgisi her kaydın kartında görünür. <a href="${LANG === 'en' ? 'yontem.en.html' : 'yontem.html'}">Yöntem ve sınırlar</a></p>
        <div class="hm-data rv">
          <div><span>Veriyi indirin</span><p>Bütün kayıtlar açık veridir (CC BY 4.0).</p><a href="../data/atlas.json" download>atlas.json</a><a href="yontem.html#veri">CSV tabloları ve veri sözlüğü</a></div>
          <div><span>Atıf</span><p>${esc(meta.atif || '')}</p>${meta.doi ? `<a href="https://doi.org/${esc(meta.doi)}">DOI ${esc(meta.doi)}</a>` : ''}<button type="button" class="hm-cp" data-t="${esc(meta.atif || '')}">Atıfı kopyala</button></div>
          <div><span>Hata mı gördünüz?</span><p>Yanlış bir tarih, eksik bir ilişki ya da kaldırılmasını istediğiniz bir kayıt için yazın.</p><a href="https://github.com/duyguluna/psikanaliz-atlasi/issues/new/choose">Düzeltme formu</a><a href="mailto:duygubgun@gmail.com">duygubgun@gmail.com</a></div>
        </div>
      </section>

      <footer class="hm-foot"><span>Psikanaliz Tarihi Atlası</span><a href="#" lang="${LANG === 'en' ? 'tr' : 'en'}" onclick="langToggle();return false">${LANG === 'en' ? 'Türkçe' : 'English'}</a><a data-v="tl" href="?v=tl${LANG === 'en' ? '&lang=en' : ''}">Kronoloji</a><a data-v="yil" href="?v=yil${LANG === 'en' ? '&lang=en' : ''}">Yıllar</a><a data-v="net" href="?v=net${LANG === 'en' ? '&lang=en' : ''}">Ülke şeritleri</a><a data-v="ego" href="?v=ego${LANG === 'en' ? '&lang=en' : ''}">Kişi ağı</a><a data-v="goc" href="?v=goc${LANG === 'en' ? '&lang=en' : ''}">Göç</a><a data-v="soy" href="?v=soy${LANG === 'en' ? '&lang=en' : ''}">Soy ağacı</a><a href="${LANG === 'en' ? 'yontem.en.html' : 'yontem.html'}">Yöntem ve sınırlar</a><a href="${LANG === 'en' ? 'hakkinda.en.html' : 'hakkinda.html'}">${LANG === 'en' ? 'About' : 'Hakkında'}</a></footer>
    </div>`;
    document.body.appendChild(root);

    const go = v => window.view(v), open = id => { if (window.openDaire) window.openDaire(id); else go('daire'); };
    root.querySelectorAll('.hm-foot a[data-v], .hm-view[data-v]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.v); });   // href tarayıcılar için (inceleme C10), tıklama yerinde açar
    root.querySelectorAll('.hm-cp').forEach(b => b.onclick = () => { const t0 = b.textContent; (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.t) : Promise.reject()).then(() => { b.textContent = 'Kopyalandı ✓'; }, () => { b.textContent = 'Kopyalanamadı'; }).finally(() => setTimeout(() => { b.textContent = t0; }, 1800)); });
    root.querySelectorAll('.kd-in [data-k], .hm-kd [data-k], .kd-top [data-k]').forEach(a => a.onclick = e => { e.preventDefault(); go('ego'); if (window.egoGo) window.egoGo(a.dataset.k); });
    root.querySelector('.kd-all').onclick = () => { go('ego'); if (window.egoFilter) window.egoFilter('__kadin'); };
    root.querySelectorAll('.hm-route').forEach(b => b.onclick = () => { go('ego'); if (window.egoPathAB) window.egoPathAB(b.dataset.a, b.dataset.b); });
    fetch('anlatilar.json').then(r => r.json()).then(N => {   // rehberli anlatılar (scripts/anlatilar_yap.py)
      const en = LANG === 'en', box = root.querySelector('#hmAnl'); if (!box) return;
      box.innerHTML = Object.keys(N).map(id => { const a = N[id]; return `<a class="hm-anl-k" href="index.html?${a.a[0].g}&anl=${id}.1&lang=${en ? 'en' : 'tr'}"><b>${esc(en ? a.ad_en : a.ad)}</b><span>${esc(en ? a.oz_en : a.oz)}</span><em>${a.a.length} ${en ? 'steps' : 'adım'} · ${en ? 'Start' : 'Başla'} →</em></a>`; }).join('');
    }).catch(() => {});
    root.querySelectorAll('.hm-start button').forEach(b => b.onclick = () => {
      if (b.dataset.rnd) { const pool = D.kisiler.filter(k => (DEG[k.id] || 0) >= 6); open(pool[Math.floor(Math.random() * pool.length)].id); } else open(b.dataset.id);
    });
    const q = root.querySelector('#hmQ'), res = root.querySelector('#hmRes');
    q.oninput = () => {
      const t = q.value.trim().toLocaleLowerCase('tr'); if (t.length < 2) { res.innerHTML = ''; return; }
      const hit = Object.values(byId).filter(k => k.ad.toLocaleLowerCase('tr').includes(t)).sort((a, b) => (DEG[b.id] || 0) - (DEG[a.id] || 0)).slice(0, 7);
      res.innerHTML = hit.map(k => `<a data-id="${esc(k.id)}">${esc(k.ad)}<span>${k._t === 'kurum' ? 'kurum' : life(k)}</span></a>`).join('');
      res.querySelectorAll('a').forEach(a => a.onclick = () => { open(a.dataset.id); q.value = ''; res.innerHTML = ''; });
    };
    q.onkeydown = e => { if (e.key === 'Enter') { const a = res.querySelector('a'); if (a) a.click(); } };
    miniDaire(root.querySelector('#hmMd'), open);

    // akış grafiği: üzerine gelince / dokununca ekol ve yıl
    const box = root.querySelector('#hmStream'), svg = box.querySelector('svg'), tip = box.querySelector('#hmTip'), guide = box.querySelector('#hmGuide'), paths = [...svg.querySelectorAll('.bd')];
    const hl = i => paths.forEach((p, j) => p.style.opacity = i == null ? '' : (j === i ? 1 : .3));
    const mv = e => {
      const r = svg.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
      const yi = Math.round(fx * NY), y = fy * ST.H; let hit = null; ST.bands.forEach((b, i) => { if (y >= b.top[yi][1] && y <= b.bot[yi][1]) hit = i; });
      guide.style.display = ''; guide.setAttribute('x1', fx * ST.W); guide.setAttribute('x2', fx * ST.W);
      if (hit == null) { hl(null); tip.style.opacity = 0; return; }
      hl(hit); const b = ST.bands[hit], n = DV.cnt[b.n][yi];
      tip.innerHTML = `<b>${esc(b.n)}</b><span>${Y0 + yi} · yaklaşık ${Math.round(n)} etkin kişi</span>`; tip.style.opacity = 1; tip.style.left = Math.min(Math.max(fx * 100, 12), 88) + '%'; tip.style.top = (fy * 100) + '%';
    };
    box.addEventListener('pointermove', mv); box.addEventListener('pointerdown', mv);
    box.addEventListener('pointerleave', () => { hl(null); tip.style.opacity = 0; guide.style.display = 'none'; });

    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {root, threshold: .12}) : null;
    root.querySelectorAll('.rv').forEach((el, i) => { el.style.setProperty('--d', (i % 5) * 60 + 'ms'); if (io) io.observe(el); else el.classList.add('in'); });

    const btn = document.createElement('button'); btn.id = 'vHome'; btn.textContent = 'Ana sayfa';
    document.querySelector('.seg').prepend(btn); btn.onclick = () => go('home');
    const brand = document.querySelector('.brand'); brand.style.cursor = 'pointer'; brand.onclick = () => go('home');
    const _view = window.view;
    window.view = v => {
      const on = v === 'home';
      root.classList.toggle('on', on); btn.classList.toggle('on', on);
      if (on) {
        _view('home');
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        ['vNet', 'vTl', 'vEgo', 'vYil', 'vDaire'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        const u = new URL(location.href); u.searchParams.set('v', 'home'); ['k', 'k2', 'e', 'yol', 't', 'y', 'm', 'z', 'd'].forEach(p => u.searchParams.delete(p)); history.replaceState(null, '', u);
        root.scrollTop = 0;
      } else _view(v);
    };
    if (!Q0.get('v') || Q0.get('v') === 'home') window.view('home');
  }
  const t = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length && typeof EKOL !== 'undefined' && Object.keys(EKOL).length && document.getElementById('vDaire') && document.getElementById('vYil') && document.getElementById('vEgo') && document.getElementById('vSoy')) { clearInterval(t); setup(); } }, 80);
})();
