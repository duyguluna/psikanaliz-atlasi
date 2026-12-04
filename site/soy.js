// Soy ağacı görünümü (soy.js): analitik soy. Seçilen kişinin hocaları/analistleri yukarıda, öğrencileri/analizanları aşağıda.
// Veri atlas.json'daki `analiz` ve `hocalik` bağlantılarından türetilir (yön: analist/hoca → analizan/öğrenci); yeni veri yazılmaz.
// Bağlantı yönü bir döngü ya da çapraz kuşak oluşturuyorsa (örn. karşılıklı analiz) kenar noktalı çizilir.
(() => {
  const Q0 = new URL(location.href).searchParams;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const NS = 'http://www.w3.org/2000/svg', ROW = 124, NH = 44, GAP = 16, PADX = 90;
  let cross = false, auto = true, root, wrap, svg, cur = 'freud', up = 2, dn = 2, tur = 'hepsi', k = 1, hist = [], histI = -1, EDG = [], PAR = {}, CHI = {}, LAYOUT = null;

  const ekolOf = id => (typeof EKOL !== 'undefined' && EKOL[id]) || null;
  const ekolRenk = id => (ekolOf(id) && typeof EKOL_RENK !== 'undefined' && EKOL_RENK[ekolOf(id)]) || '#9a9ca6';
  const yil = s => s ? String(s).replace('~', '').slice(0, 4) : '';
  const life = p => { const a = yil(p.dogum), b = yil(p.olum); return a || b ? `${a || '?'}–${b}` : ''; };
  const short = ad => ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();

  function buildEdges() {
    const m = {};
    D.baglantilar.forEach(b => {
      if ((b.tur !== 'analiz' && b.tur !== 'hocalik') || !byId[b.kaynak] || !byId[b.hedef] || b.kaynak === b.hedef) return;
      const key = b.kaynak + '>' + b.hedef;
      (m[key] ||= {s: b.kaynak, t: b.hedef, turler: new Set(), y: yil(b.baslangic)}).turler.add(b.tur);
    });
    EDG = Object.values(m);
  }
  const edgesOf = () => EDG.filter(e => tur === 'hepsi' || e.turler.has(tur));

  function lineage(root0) {   // BFS yukarı/aşağı; kuşak = işaretli uzaklık
    const E = edgesOf(); PAR = {}; CHI = {};
    E.forEach(e => { (PAR[e.t] ||= []).push(e.s); (CHI[e.s] ||= []).push(e.t); });
    const g = {[root0]: 0};
    let fr = [root0];
    for (let d = 1; d <= up; d++) { const n = []; fr.forEach(x => (PAR[x] || []).forEach(y => { if (!(y in g)) { g[y] = -d; n.push(y); } })); fr = n; }
    fr = [root0];
    for (let d = 1; d <= dn; d++) { const n = []; fr.forEach(x => (CHI[x] || []).forEach(y => { if (!(y in g)) { g[y] = d; n.push(y); } })); fr = n; }
    return {g, E: E.filter(e => e.s in g && e.t in g)};
  }

  function layout() {
    const {g, E} = lineage(cur);
    const layers = {}; Object.entries(g).forEach(([id, l]) => (layers[l] ||= []).push(id));
    const ls = Object.keys(layers).map(Number).sort((a, b) => a - b);
    const fwd = E.filter(e => g[e.s] < g[e.t]);
    const nbr = {}; fwd.forEach(e => { (nbr[e.s] ||= []).push(e.t); (nbr[e.t] ||= []).push(e.s); });
    // başlangıç sırası: önem (bağ sayısı) azalan, sonra ad
    const deg = id => (nbr[id] || []).length;
    ls.forEach(l => layers[l].sort((a, b) => deg(b) - deg(a) || byId[a].ad.localeCompare(byId[b].ad, 'tr')));
    const pos = {}; const setPos = () => ls.forEach(l => layers[l].forEach((id, i) => pos[id] = i));
    setPos();
    const bary = (id, l2) => { const o = (nbr[id] || []).filter(x => g[x] === l2); return o.length ? o.reduce((a, x) => a + pos[x], 0) / o.length : null; };
    for (let it = 0; it < 6; it++) {   // barycenter süpürmeleri
      ls.slice(1).forEach(l => { const q = layers[l]; const key = id => { const b = bary(id, ls[ls.indexOf(l) - 1]); return b == null ? pos[id] : b; }; q.sort((a, b) => key(a) - key(b)); q.forEach((id, i) => pos[id] = i); });
      ls.slice(0, -1).reverse().forEach(l => { const q = layers[l]; const key = id => { const b = bary(id, ls[ls.indexOf(l) + 1]); return b == null ? pos[id] : b; }; q.sort((a, b) => key(a) - key(b)); q.forEach((id, i) => pos[id] = i); });
    }
    // genişlik ve x
    const w = {}; Object.keys(g).forEach(id => w[id] = Math.max(92, Math.min(190, short(byId[id].ad).length * 6.6 + 30)));
    // Kalabalık kuşak alt satırlara sarılır: ağaç yatayda ekran genişliğini aşmaz (açılışta okunur kalır)
    const TW = Math.max(900, ((wrap && wrap.clientWidth) || 1200) - 2 * PADX);
    const rows = [], rowOf = {}, genRows = {};
    ls.forEach(l => { let cur = [], cw = 0; genRows[l] = [];
      const push = () => { if (cur.length) { genRows[l].push(rows.length); rows.push({l, ids: cur}); } };
      layers[l].forEach(id => { if (cur.length && cw + GAP + w[id] > TW) { push(); cur = []; cw = 0; } cw += (cur.length ? GAP : 0) + w[id]; cur.push(id); });
      push(); });
    rows.forEach((r, i) => r.ids.forEach(id => rowOf[id] = i));
    const rowW = r => r.ids.reduce((a, id) => a + w[id] + GAP, -GAP);
    const maxW = Math.max(...rows.map(rowW)), cx = {};
    rows.forEach(r => { let x = PADX + (maxW - rowW(r)) / 2; r.ids.forEach(id => { cx[id] = x + w[id] / 2; x += w[id] + GAP; }); });
    // satır içi iyileştirme: ebeveyn/çocuk ortalamasına doğru kaydır (çakışmayı koruyarak)
    for (let it = 0; it < 4; it++) rows.forEach(r => {
      const q = r.ids;
      q.forEach(id => { const o = (nbr[id] || []); if (!o.length) return; const m = o.reduce((a, x) => a + cx[x], 0) / o.length; cx[id] += (m - cx[id]) * .5; });
      for (let i = 1; i < q.length; i++) { const min = cx[q[i - 1]] + w[q[i - 1]] / 2 + GAP + w[q[i]] / 2; if (cx[q[i]] < min) cx[q[i]] = min; }
      const mn = cx[q[0]] - w[q[0]] / 2; if (mn < PADX) q.forEach(id => cx[id] += PADX - mn);
      // sağ sınır: satır ağacın genişliğini aşmasın (geriye doğru sıkıştır)
      const R = PADX + maxW, L = q.length - 1; if (cx[q[L]] + w[q[L]] / 2 > R) cx[q[L]] = R - w[q[L]] / 2;
      for (let i = L - 1; i >= 0; i--) { const mx = cx[q[i + 1]] - w[q[i + 1]] / 2 - GAP - w[q[i]] / 2; if (cx[q[i]] > mx) cx[q[i]] = mx; }
    });
    const W = Math.max(...Object.keys(g).map(id => cx[id] + w[id] / 2)) + PADX;
    const ry = []; let yy0 = 30; rows.forEach((r, i) => { if (i) yy0 += r.l === rows[i - 1].l ? NH + 22 : ROW; ry.push(yy0); });
    const y = id => ry[rowOf[id]];
    LAYOUT = {g, E, cx, w, y, W, Hh: ry[ry.length - 1] + NH + 40, ls, layers, H0: ls[0]};
  }

  function draw() {
    layout();
    const {g, E, cx, w, y, W, Hh, ls, layers} = LAYOUT;
    let s = '';
    // Kuşak bandı: kalabalık kuşak birkaç satıra sarılsa da tek kuşak olduğu görünsün
    ls.forEach((l, i) => { const ys = layers[l].map(y), y0 = Math.min(...ys) - 14, y1 = Math.max(...ys) + NH + 14, n = layers[l].length;
      s += `<rect class="sy-band${i % 2 ? ' alt' : ''}${l === 0 ? ' cur' : ''}" x="8" y="${y0}" width="${W - 16}" height="${y1 - y0}" rx="12"/><text class="sy-lab" x="20" y="${y0 + 20}">${l === 0 ? 'seçilen' : l < 0 ? `${-l}. kuşak yukarı` : `${l}. kuşak aşağı`}</text>${l ? `<text class="sy-lab n" x="20" y="${y0 + 34}">${n} kişi</text>` : ''}`; });
    let nCross = 0;
    // ileri bağlar kurum şeması gibi çizilir: ebeveynden dik iniş → kuşak bandının üstündeki yatay hat → çocuğa dik iniş.
    // Aynı kuşağa inen ebeveynlerin yatay hatları birkaç piksel kaydırılır (hatlar üst üste binmesin).
    const bandTop = {}; ls.forEach(l => { bandTop[l] = Math.min(...layers[l].map(y)) - 14; });
    const slot = {}; ls.forEach(l => { const ps = [...new Set(E.filter(e => g[e.t] === l && g[e.s] < l).map(e => e.s))].sort((a, b) => cx[a] - cx[b]); ps.forEach((p, k) => { slot[p + '|' + l] = k % 6; }); });
    const elbow = (x1, y1, x2, y2, by) => {
      if (Math.abs(x2 - x1) < 1) return `M${x1.toFixed(1)} ${y1} V${y2}`;
      const sx = x2 > x1 ? 1 : -1, r = Math.min(7, Math.abs(x2 - x1) / 2);
      return `M${x1.toFixed(1)} ${y1} V${(by - r).toFixed(1)} Q${x1.toFixed(1)} ${by.toFixed(1)} ${(x1 + sx * r).toFixed(1)} ${by.toFixed(1)} H${(x2 - sx * r).toFixed(1)} Q${x2.toFixed(1)} ${by.toFixed(1)} ${x2.toFixed(1)} ${(by + r).toFixed(1)} V${y2}`;
    };
    E.forEach((e, i) => {
      if (g[e.s] >= g[e.t] && !cross) { nCross++; return; }   // aynı/ters kuşak bağları varsayılan gizli
      const x1 = cx[e.s], y1 = y(e.s) + NH, x2 = cx[e.t], y2 = y(e.t), fw = g[e.s] < g[e.t];
      const d = fw ? elbow(x1, y1, x2, y2, bandTop[g[e.t]] - 8 - (slot[e.s + '|' + g[e.t]] || 0) * 6)
        : `M${(x1 + w[e.s] / 2).toFixed(1)} ${y(e.s) + NH / 2} C${(x1 + w[e.s] / 2 + 40).toFixed(1)} ${y(e.s) + NH / 2 - 30} ${(x2 + w[e.t] / 2 + 40).toFixed(1)} ${y(e.t) + NH / 2 + 30} ${(x2 + w[e.t] / 2).toFixed(1)} ${y(e.t) + NH / 2}`;
      const tt = [...e.turler].map(t => t === 'analiz' ? 'analiz' : 'hocalık').join(' + ');
      const near = e.s === cur || e.t === cur;
      s += `<path class="sy-e${e.turler.has('analiz') ? '' : ' hoc'}${fw ? '' : ' back'}${near ? ' near' : ''}" data-s="${esc(e.s)}" data-t="${esc(e.t)}" d="${d}"><title>${esc(short(byId[e.s].ad))} → ${esc(short(byId[e.t].ad))} (${tt}${e.y ? ', ' + e.y : ''})</title></path>`;
    });
    Object.keys(g).forEach(id => {
      const p = byId[id], x = cx[id] - w[id] / 2, yy = y(id), c = ekolRenk(id);
      const nUp = (PAR[id] || []).filter(a => !(a in g)).length, nDn = (CHI[id] || []).filter(a => !(a in g)).length;
      s += `<g class="sy-n${id === cur ? ' cur' : ''}" data-id="${esc(id)}" transform="translate(${x.toFixed(1)} ${yy})"><rect width="${w[id].toFixed(1)}" height="${NH}" rx="9"/><rect class="bar" width="4" height="${NH}" rx="2" style="fill:${c}"/>
        <text x="14" y="19" class="nm">${esc(short(p.ad))}</text><text x="14" y="34" class="yr">${esc(life(p))}</text>` +
        (nUp ? `<text class="more" x="${(w[id] / 2).toFixed(1)}" y="-5" text-anchor="middle">▲ ${nUp}</text>` : '') + (nDn ? `<text class="more" x="${(w[id] / 2).toFixed(1)}" y="${NH + 13}" text-anchor="middle">▼ ${nDn}</text>` : '') + '</g>';
    });
    svg.innerHTML = s;
    if (auto && innerWidth < 820) { const r = wrap.getBoundingClientRect(); k = Math.max(.5, Math.min(1, (r.width - 8) / LAYOUT.W)); }   // dar ekranda kendiliğinden sığdır (en çok %50'ye kadar)
    zoom(k, true);
    svg.querySelectorAll('.sy-n').forEach(n => {
      n.onclick = () => go(n.dataset.id);
      n.onmouseenter = () => hl(n.dataset.id, true); n.onmouseleave = () => hl(n.dataset.id, false);
    });
    const nn = Object.keys(g).length;
    root.querySelector('#syInfo').innerHTML = `<b>${esc(byId[cur].ad)}</b> <span>${nn} kişi · ${E.length} bağ</span>${nCross || cross ? `<button class="sy-cross${cross ? ' on' : ''}" onclick="soyCross()">${cross ? 'Çapraz bağları gizle' : `Çapraz bağları göster (${nCross})`}</button>` : ''} <a onclick="openEgo('${esc(cur)}')">Kişi kartı →</a>`;
    root.querySelector('#syEmpty').style.display = nn === 1 ? 'block' : 'none';
    // seçiliyi görünür kıl
    requestAnimationFrame(() => { const c = svg.querySelector('.sy-n.cur'); if (c && wrap) { const r = c.getBoundingClientRect(), wr = wrap.getBoundingClientRect(); wrap.scrollLeft += r.left - wr.left - wr.width / 2 + r.width / 2; wrap.scrollTop += r.top - wr.top - wr.height * .35; } });
  }

  function hl(id, on) {
    const {g} = LAYOUT, rel = new Set([id]);
    if (on) { let st = [id]; while (st.length) { const x = st.pop(); LAYOUT.E.forEach(e => { if (e.t === x && !rel.has(e.s) && g[e.s] < g[x]) { rel.add(e.s); st.push(e.s); } }); }
      st = [id]; while (st.length) { const x = st.pop(); LAYOUT.E.forEach(e => { if (e.s === x && !rel.has(e.t) && g[e.t] > g[x]) { rel.add(e.t); st.push(e.t); } }); } }
    svg.classList.toggle('hl', on);
    svg.querySelectorAll('.sy-e').forEach(p => p.classList.toggle('lit', on && rel.has(p.dataset.s) && rel.has(p.dataset.t)));
    svg.querySelectorAll('.sy-n').forEach(n => n.classList.toggle('lit', on && rel.has(n.dataset.id)));
  }

  function zoom(nk, quiet) {
    k = Math.max(.25, Math.min(2, nk));
    svg.setAttribute('viewBox', `0 0 ${LAYOUT.W} ${LAYOUT.Hh}`);
    svg.setAttribute('width', (LAYOUT.W * k).toFixed(0)); svg.setAttribute('height', (LAYOUT.Hh * k).toFixed(0));
    if (!quiet) url();
  }
  function fit() { const r = wrap.getBoundingClientRect(); zoom(Math.min(1, (r.width - 8) / LAYOUT.W, (r.height - 8) / LAYOUT.Hh)); }

  function url() {
    const u = new URL(location.href); if (!root.classList.contains('on')) return; u.searchParams.set('v', 'soy');
    u.searchParams.set('k', cur); u.searchParams.set('u', up); u.searchParams.set('a', dn); u.searchParams.set('m', tur); ['k2', 'e', 'yol', 't', 'y', 'z', 'd', 'b'].forEach(p => u.searchParams.delete(p));
    history.replaceState(null, '', u);
  }
  function go(id, noHist) {
    if (!byId[id]) return;
    if (!noHist && id !== cur) { hist = hist.slice(0, histI + 1); hist.push(id); if (hist.length > 60) hist.shift(); histI = hist.length - 1; }
    cur = id; root.querySelector('#syQ').value = ''; root.querySelector('#syRes').style.display = 'none';
    draw(); url(); btns();
  }
  const btns = () => { root.querySelector('#syBack').disabled = histI <= 0; root.querySelector('#syFwd').disabled = histI >= hist.length - 1; };
  function step(d) { const n = histI + d; if (n < 0 || n >= hist.length) return; histI = n; go(hist[n], true); }

  function search(q) {
    const res = root.querySelector('#syRes'); q = q.trim().toLocaleLowerCase('tr');
    if (!q) { res.style.display = 'none'; return; }
    const hasE = new Set(); EDG.forEach(e => { hasE.add(e.s); hasE.add(e.t); });
    const m = D.kisiler.filter(p => p.ad.toLocaleLowerCase('tr').includes(q)).sort((a, b) => (hasE.has(b.id) - hasE.has(a.id)) || a.ad.localeCompare(b.ad, 'tr')).slice(0, 8);
    res.innerHTML = m.length ? m.map(p => `<div class="qi" data-id="${esc(p.id)}">${esc(p.ad)}<small>${hasE.has(p.id) ? '' : ' · soy bağı yok'}</small></div>`).join('') : '<div class="qn">Sonuç yok</div>';
    res.style.display = 'block';
    res.querySelectorAll('.qi').forEach(e => e.onclick = () => go(e.dataset.id));
  }

  function setup() {
    buildEdges();
    root = document.createElement('div'); root.id = 'soy';
    const opt = (n, v) => [1, 2, 3, 4, 5].map(i => `<option value="${i}"${i === v ? ' selected' : ''}>${i}</option>`).join('');
    root.innerHTML = `<div class="sy-top"><div class="sy-hb"><button id="syBack" title="Geri">‹</button><button id="syFwd" title="İleri">›</button></div>
      <div class="sy-search"><input id="syQ" type="search" aria-label="Kişi seç" placeholder="Kişi seç…" autocomplete="off" spellcheck="false"><div id="syRes"></div></div>
      <label>Yukarı <select id="syUp">${opt('u', up)}</select></label><label>Aşağı <select id="syDn">${opt('a', dn)}</select></label>
      <div class="sy-seg" id="syTur"><button data-m="hepsi" class="on">Analiz + hocalık</button><button data-m="analiz">Analiz</button><button data-m="hocalik">Hocalık</button></div>
      <div class="sy-z"><button id="syZm">−</button><button id="syFit">Sığdır</button><button id="syZp">+</button></div></div>
      <div id="syInfo" class="sy-info"></div>
      <div id="syWrap"><svg id="sySvg"></svg><div id="syEmpty">Bu kişinin atlasta kayıtlı analiz ya da hocalık bağı yok.</div></div>
      <div class="sy-foot">Kutuya tıklayınca o kişi merkeze gelir. ▲/▼ sayıları, derinlik sınırı yüzünden gösterilmeyen yakınlardır (üstteki sayılarla artır). Düz çizgi analiz, kesikli çizgi hocalık, kıvrık noktalı çizgi aynı kuşaktaki ya da ters yöndeki (çapraz) bağdır, varsayılan gizlidir. Bir kutunun üstüne gelince o kişinin soyu öne çıkar. Renk ekoldür.</div>`;
    document.body.appendChild(root);
    wrap = root.querySelector('#syWrap'); svg = root.querySelector('#sySvg');
    const b0 = document.createElement('button'); b0.id = 'vSoy'; b0.textContent = 'Soy ağacı';
    document.querySelector('.seg').appendChild(b0); b0.onclick = () => view('soy');
    root.querySelector('#syBack').onclick = () => step(-1); root.querySelector('#syFwd').onclick = () => step(1);
    root.querySelector('#syQ').oninput = e => search(e.target.value);
    root.querySelector('#syUp').onchange = e => { up = +e.target.value; draw(); url(); };
    root.querySelector('#syDn').onchange = e => { dn = +e.target.value; draw(); url(); };
    root.querySelectorAll('#syTur button').forEach(b => b.onclick = () => { tur = b.dataset.m; root.querySelectorAll('#syTur button').forEach(x => x.classList.toggle('on', x === b)); draw(); url(); });
    root.querySelector('#syZp').onclick = () => { auto = false; zoom(k * 1.25); }; root.querySelector('#syZm').onclick = () => { auto = false; zoom(k / 1.25); }; root.querySelector('#syFit').onclick = () => { auto = false; fit(); };
    let pan = null;
    wrap.onpointerdown = e => { if (e.target.closest('.sy-n')) return; pan = {x: e.clientX, y: e.clientY, l: wrap.scrollLeft, t: wrap.scrollTop}; wrap.classList.add('pan'); wrap.setPointerCapture(e.pointerId); };
    wrap.onpointermove = e => { if (pan) { wrap.scrollLeft = pan.l - (e.clientX - pan.x); wrap.scrollTop = pan.t - (e.clientY - pan.y); } };
    wrap.onpointerup = () => { pan = null; wrap.classList.remove('pan'); };
    const _view = window.view;
    window.view = v => {
      const on = v === 'soy';
      root.classList.toggle('on', on); b0.classList.toggle('on', on);
      if (on) {
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        ['ego', 'yil', 'daire', 'home', 'goc'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        ['vNet', 'vTl', 'vEgo', 'vYil', 'vDaire', 'vGoc', 'vHome'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        if (!root.dataset.ready) { root.dataset.ready = 1; hist = [cur]; histI = 0; draw(); btns(); }
        else if (startId && startId !== cur) go(startId);
        startId = null;
      } else _view(v);
    };
    let startId = null;
    window.soyCross = () => { cross = !cross; draw(); };
    window.openSoy = id => { startId = id; window.view('soy'); };
    if (byId[Q0.get('k')] && Q0.get('v') === 'soy') cur = Q0.get('k');
    if (Q0.get('v') === 'soy') { const u = +Q0.get('u'), a = +Q0.get('a'); if (u >= 1 && u <= 5) up = u; if (a >= 1 && a <= 5) dn = a; if (['analiz', 'hocalik', 'hepsi'].includes(Q0.get('m'))) tur = Q0.get('m'); root.querySelector('#syUp').value = up; root.querySelector('#syDn').value = dn; root.querySelectorAll('#syTur button').forEach(x => x.classList.toggle('on', x.dataset.m === tur)); }
    new ResizeObserver(() => {}).observe(wrap);
    if (Q0.get('v') === 'soy') window.view('soy');
  }
  const iv = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length && document.getElementById('vDaire') && document.getElementById('vYil') && document.getElementById('vGoc')) { clearInterval(iv); setup(); } }, 80);
})();
