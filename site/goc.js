// Göç görünümü (goc.js): coğrafi, hareketli harita. Veri atlas.json'daki `merkezler` kayıtlarından türetilir; yeni veri yazılmaz.
//  - Şehir daireleri: o yıl o şehirde bulunan kişi sayısı. Ülke düzeyindeki merkezler (örn. 'ABD') ülke ortasında kesikli daire olarak gösterilir (yaklaşık konum).
//  - Yaylar: bir kişinin ardışık iki merkezi arasındaki yer değiştirme (yay, yeni merkezin başladığı yılda çizilir).
//  - Kıyı çizgileri: günümüz sınırları (world-atlas, CDN'den yüklenir); tarihsel sınırlar gösterilmez.
(() => {
  const Q0 = new URL(location.href).searchParams;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const Y_MIN = 1880, Y_MAX = 2026, DUR = 1.4, NS = 'http://www.w3.org/2000/svg';
  // [enlem, boylam]. Ülke düzeyi (A) yaklaşık orta nokta, şehir değildir.
  const G = {
    'Amsterdam':[52.37,4.90],'Ankara':[39.93,32.86],'Baden-Baden':[48.76,8.24],'Bakü':[40.41,49.87],'Baltimore':[39.29,-76.61],'Basel':[47.56,7.59],'Belvedere':[37.87,-122.46],
    'Bergen-Belsen':[52.76,9.91],'Berlin':[52.52,13.40],'Bern':[46.95,7.45],'Bilbao':[43.26,-2.93],'Binghamton':[42.10,-75.91],'Bizerte':[37.27,9.87],'Bordeaux':[44.84,-0.58],
    'Boston':[42.36,-71.06],'Budapeşte':[47.50,19.04],'Buenos Aires':[-34.60,-58.38],'Buffalo':[42.89,-78.88],'Cambridge':[52.21,0.12],'Cambridge (Massachusetts)':[42.37,-71.11],
    'Cape Town':[-33.92,18.42],'Cenevre':[46.20,6.14],'Charlottesville':[38.03,-78.48],'Cincinnati':[39.10,-84.51],'Chicago':[41.88,-87.63],'Darlington':[54.52,-1.55],'Denver':[39.74,-104.99],'Detroit':[42.33,-83.05],
    'Edinburgh':[55.95,-3.19],'Elberfeld':[51.26,7.15],'Exeter':[50.72,-3.53],'Frankfurt':[50.11,8.68],'Freiburg':[47.999,7.85],'Gießen':[50.58,8.68],'Godalming':[51.19,-0.61],
    'Graz':[47.07,15.44],'Göttingen':[51.54,9.93],'Hamburg':[53.55,9.99],'Heidelberg':[49.40,8.67],'Herisau':[47.39,9.28],'Hoerdt':[48.67,7.79],'Hucknall':[53.03,-1.20],
    'Innsbruck':[47.27,11.39],'Johannesburg':[-26.20,28.05],'Kalküta':[22.57,88.36],'Kankakee':[41.12,-87.86],'Kassa':[48.72,21.26],'Kazablanka':[33.57,-7.59],'Kaliforniya':[36.8,-119.4],
    'Krakov':[50.06,19.94],'Kreuzlingen':[47.65,9.17],'Kudüs':[31.77,35.21],'Tel Aviv':[32.08,34.78],'Trieste':[45.65,13.78],'Küsnacht':[47.32,8.58],'Lahey':[52.08,4.31],'Leipzig':[51.34,12.37],'Londra':[51.51,-0.13],
    'Los Angeles':[34.05,-118.24],'Lozan':[46.52,6.63],'Madagaskar':[-18.88,47.51],'Madrid':[40.42,-3.70],'Malmö':[55.60,13.00],'Manchester':[53.48,-2.24],'Martinik':[14.64,-61.02],
    'Maryland':[39.40,-76.60],'Massachusetts':[42.26,-71.80],'Meksiko':[19.43,-99.13],'Montagnola':[46.00,8.92],'Montevideo':[-34.90,-56.19],'Montpellier':[43.61,3.88],'Moskova':[55.76,37.62],
    'Mostar':[43.34,17.81],'Münih':[48.14,11.58],'Münsingen':[46.88,7.56],'New Haven':[41.31,-72.92],'New York':[40.71,-74.01],'Northfield':[52.40,-1.98],'Novorossiysk':[44.72,37.77],
    'Osawatomie':[38.50,-94.95],'Oslo':[59.91,10.75],'Oxford':[51.75,-1.26],'Padova':[45.41,11.88],'Paris':[48.86,2.35],'Philadelphia':[39.95,-75.17],'Poznań':[52.41,16.93],
    'Prag':[50.08,14.44],'Przemyśl':[49.78,22.77],'Rheinau':[47.64,8.61],'Rio de Janeiro':[-22.91,-43.17],'Rockville':[39.08,-77.15],'Roma':[41.90,12.50],'Rosenberg':[49.08,19.31],
    'Rostov-na-Donu':[47.24,39.71],'Réunion':[-21.12,55.53],'Saint Petersburg':[59.93,30.34],'San Francisco':[37.77,-122.42],'Santiago':[-33.45,-70.67],'Schaffhausen':[47.70,8.63],
    'Silver Spring':[38.99,-77.03],'Stockbridge':[42.28,-73.32],'Strazburg':[48.57,7.75],'Alsace-Lorraine':[48.58,7.75],'Stuttgart':[48.78,9.18],'São Paulo':[-23.55,-46.63],'Topeka':[39.05,-95.68],
    'Toulon':[43.12,5.93],'Ulm':[48.40,9.99],'Varşova':[52.23,21.01],'Viyana':[48.21,16.37],'Washington':[38.91,-77.04],'Weisser Hirsch':[51.05,13.80],'Worcester':[42.26,-71.80],
    'Zürih':[47.38,8.54],'Pavia':[45.19,9.16],'Lyon':[45.76,4.84],'Porto Alegre':[-30.03,-51.23],'Lambertville':[40.37,-74.94],'Tokyo':[35.68,139.69],'İstanbul':[41.01,28.98],'İzmir':[38.42,27.14]
  };
  const A = {   // ülke düzeyi
    'ABD':[39.8,-98.6],'Almanya':[51.2,10.4],'Arjantin':[-34,-64],'Avusturya':[47.5,14.5],'Belçika':[50.6,4.7],'Brezilya':[-10,-52],'Danimarka':[56,10],'Fransa':[46.6,2.4],
    'Filistin':[31.9,35.2],'Güney Afrika':[-29,24],'Hindistan':[22,79],'Hollanda':[52.2,5.3],'İngiltere':[52.5,-1.5],'İsviçre':[46.8,8.2],'İtalya':[42.8,12.5],'Japonya':[36.5,138],
    'Kanada':[52,-96],'Norveç':[61,9],'Polonya':[52,19.4],'Türkiye':[39,35],'Şili':[-35.7,-71.5],'Yeni Zelanda':[-41,174]
  };
  const REG = {   // bölge: [[boylam, enlem], ...] sınır noktaları
    kuzey: {ad: 'Avrupa ve Kuzey Amerika', p: [[-124,24],[40,61]]},
    atlantik: {ad: 'Avrupa ve Amerikalar', p: [[-128,-36],[44,60]]},
    avrupa: {ad: 'Avrupa', p: [[-10,36],[40,60]]},
    abd: {ad: 'Kuzey Amerika', p: [[-124,25],[-66,50]]},
    dunya: {ad: 'Dünya', p: [[-170,-55],[170,76]]}
  };
  const geoKey = (s, id) => {
    if (s === 'Cambridge' && id === 'stern-daniel') return 'Cambridge (Massachusetts)';
    if (s === 'Cambridge (Massachusetts)') return s;
    return s.replace(/\s*\(.*\)\s*$/, '').trim();
  };
  const locOf = (s, id) => {
    const k = geoKey(s, id);
    if (G[k]) return {key: k, ll: G[k], approx: false};
    if (A[k]) return {key: k, ll: A[k], approx: true};
    return null;
  };
  const km = (a, b) => { const r = Math.PI / 180, dl = (b[1] - a[1]) * r, f = Math.cos(a[0] * r) * Math.cos(b[0] * r); return 6371 * Math.acos(Math.min(1, Math.sin(a[0] * r) * Math.sin(b[0] * r) + f * Math.cos(dl))); };
  const ekolOf = id => (typeof EKOL !== 'undefined' && EKOL[id]) || null;
  const ekolRenk = id => (ekolOf(id) && typeof EKOL_RENK !== 'undefined' && EKOL_RENK[ekolOf(id)]) || '#948a7f';

  let root, svg, gLand, gArcs, gHeads, gCity, W = 800, H = 500;
  let P = [], MOVES = [], PER_YEAR = [], MAXMV = 1;
  let t = 1933, playing = false, speed = 4, region = 'kuzey', trail = false, selCity = null, lastY = null, raf = 0, last = 0;
  let proj = null, land = null, libs = null, geoOK = false;

  function build() {
    P = []; MOVES = [];
    D.kisiler.forEach(k => {
      const st = (k.merkezler || []).filter(m => !m.kisa).map(m => {
        const l = locOf(m.sehir, k.id); if (!l) return null;
        return Object.assign({s: m.baslangic ? yr(m.baslangic) : -1e9, e: m.bitis ? yr(m.bitis) : 1e9, ad: m.sehir}, l);
      }).filter(Boolean).sort((a, b) => a.s - b.s);
      for (let i = st.length - 1; i > 0; i--) if (st[i].approx && !st[i - 1].approx && km(st[i].ll, st[i - 1].ll) < 450) st.splice(i, 1);   // şehirden sonra aynı ülkenin düzey etiketi: yer değiştirme değil
      if (!st.length) return;
      const dg = yr(k.dogum), ol = yr(k.olum), lastS = Math.max(...st.map(x => x.s > -1e9 ? x.s : -1e9));
      const from = st[0].s > -1e9 ? st[0].s : (dg ? Math.max(dg + 20, Y_MIN) : Y_MIN);
      const end = Math.max(ol || (dg ? dg + 85 : (lastS > -1e9 ? lastS + 40 : from + 40)), lastS);
      const p = {id: k.id, ad: k.ad, st, from, end};
      P.push(p);
      for (let i = 1; i < st.length; i++) {
        const a = st[i - 1], b = st[i];
        if (a.key === b.key || km(a.ll, b.ll) < (a.approx || b.approx ? 450 : 40)) continue;
        const y = b.s > -1e9 ? b.s : (a.e < 1e9 ? a.e : null);
        if (y == null || y < Y_MIN || y > Y_MAX) continue;
        MOVES.push({id: k.id, ad: k.ad, a, b, y, col: ekolRenk(k.id), el: null, len: 0});
      }
    });
    MOVES.sort((x, y) => x.y - y.y);
    PER_YEAR = new Array(Y_MAX + 1).fill(0); MOVES.forEach(m => PER_YEAR[m.y]++); MAXMV = Math.max(...PER_YEAR);
  }

  const placeAt = (p, y) => {   // kişinin o yılki konumu (yoksa null)
    if (y < p.from || y > p.end) return null;
    let c = null; for (const s of p.st) { if (s.s <= y) c = s; else break; }
    return c || p.st[0];
  };

  function loadScript(u) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => no(new Error(u)); document.head.appendChild(s); }); }
  async function loadLibs() {
    if (libs) return libs;
    libs = (async () => {
      await loadScript('vendor/d3-array-3.2.4.min.js');
      await loadScript('vendor/d3-geo-3.1.1.min.js');
      await loadScript('vendor/topojson-client-3.1.0.min.js');
      const w = await (await fetch('vendor/world-atlas-2.0.2-countries-110m.json')).json();
      land = topojson.feature(w, w.objects.countries);
      geoOK = true;
    })().catch(() => { geoOK = false; });
    return libs;
  }

  function setProj() {
    const r = REG[region].p, pad = Math.max(14, Math.min(W, H) * .04);
    if (geoOK) {
      proj = d3.geoNaturalEarth1();
      proj.fitExtent([[pad, pad], [W - pad, H - pad]], {type: 'Feature', geometry: {type: 'MultiPoint', coordinates: [r[0], [r[0][0], r[1][1]], r[1], [r[1][0], r[0][1]], [(r[0][0] + r[1][0]) / 2, r[0][1]], [(r[0][0] + r[1][0]) / 2, r[1][1]]]}});
      if (region === 'dunya') proj.fitExtent([[pad, pad], [W - pad, H - pad]], {type: 'Feature', geometry: {type: 'MultiPoint', coordinates: [[-165, -56], [175, -56], [-165, 76], [175, 76], [0, 0]]}});
    } else {   // yedek: düz eşdikdörtgen (kıyı çizgisi yok)
      const sx = (W - 2 * pad) / (r[1][0] - r[0][0]), sy = (H - 2 * pad) / (r[1][1] - r[0][1]), s = Math.min(sx, sy);
      const cx = (r[0][0] + r[1][0]) / 2, cy0 = (r[0][1] + r[1][1]) / 2;
      proj = ([lo, la]) => [W / 2 + (lo - cx) * s, H / 2 - (la - cy0) * s];
    }
  }
  const pt = ll => { const q = proj([ll[1], ll[0]]); return q || [-999, -999]; };

  function paintStatic() {
    const rect = svg.getBoundingClientRect(); W = Math.max(320, rect.width); H = Math.max(240, rect.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    setProj();
    gLand.innerHTML = '';
    if (geoOK) {
      const path = d3.geoPath(proj);
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', path(land)); p.setAttribute('class', 'gc-land'); gLand.appendChild(p);
    } else {
      const t0 = document.createElementNS(NS, 'text'); t0.setAttribute('x', 12); t0.setAttribute('y', 22); t0.setAttribute('class', 'gc-note'); t0.textContent = 'Kıyı çizgileri yüklenemedi (çevrimdışı); şehirler düz enlem–boylam üzerinde.'; gLand.appendChild(t0);
    }
    MOVES.forEach(m => {
      if (!m.el) { m.el = document.createElementNS(NS, 'path'); m.el.setAttribute('class', 'gc-arc'); m.el.style.stroke = m.col; m.el.style.display = 'none'; const ti = document.createElementNS(NS, 'title'); ti.textContent = `${m.ad}: ${m.a.key} → ${m.b.key} (${m.y})`; m.el.appendChild(ti); gArcs.appendChild(m.el); }
      const a = pt(m.a.ll), b = pt(m.b.ll), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
      const cx = (a[0] + b[0]) / 2 - dy * .22, cy = (a[1] + b[1]) / 2 + dx * .22 - d * .06;
      m.el.setAttribute('d', `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
      m.len = m.el.getTotalLength() || 1;
      const out = q => q[0] < -4 || q[0] > W + 4 || q[1] < -4 || q[1] > H + 4; m.off = out(a) || out(b);   // ucu çerçeve dışında: bu bölgede çizilmez
      m.el.style.strokeDasharray = `${m.len} ${m.len}`;
    });
    lastY = null;
    frame(true);
  }

  function citiesAt(y) {
    const C = {};
    P.forEach(p => { const s = placeAt(p, y); if (s) { const c = (C[s.key] ||= {key: s.key, ll: s.ll, approx: s.approx, people: []}); c.people.push(p); } });
    return Object.values(C);
  }

  function frame(force) {
    if (!proj) return;
    const y = Math.floor(t);
    if (force || y !== lastY) {
      lastY = y;
      const cs = citiesAt(y); gCity.innerHTML = '';
      cs.sort((a, b) => b.people.length - a.people.length);
      // etiket çakışması: büyükten küçüğe yerleşir; sağda yer yoksa sola, o da yoksa etiket yazılmaz (adı daire başlığında durur)
      const boxes = cs.map(c => { const [x, yy] = pt(c.ll), n = c.people.length, r = c.approx ? 5 + 2.6 * Math.sqrt(n) : 3.5 + 2.5 * Math.sqrt(n); return [x - r, yy - r, x + r, yy + r]; });
      // en kalabalık 6 şehir (Viyana, Berlin, Londra…) dairelerin üstüne de yazılabilir; yalnız başka etiketlerle çakışmamalı
      const LB = [], PRI = c => cs.indexOf(c) < 6;
      const hit = (b, pri) => (pri ? LB : boxes).some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      const labAt = (x, yy, r, c, n) => { const tw = (c.key.length + String(n).length + 1) * 6.3, pri = PRI(c); let b = [x + r + 3, yy - 7, x + r + 3 + tw, yy + 6];
        if (!hit(b, pri)) { boxes.push(b); LB.push(b); return `<text x="${(x + r + 3).toFixed(1)}" y="${(yy + 3.5).toFixed(1)}">${esc(c.key)} <tspan>${n}</tspan></text>`; }
        b = [x - r - 3 - tw, yy - 7, x - r - 3, yy + 6];
        if (!hit(b, pri)) { boxes.push(b); LB.push(b); return `<text text-anchor="end" x="${(x - r - 3).toFixed(1)}" y="${(yy + 3.5).toFixed(1)}">${esc(c.key)} <tspan>${n}</tspan></text>`; }
        return ''; };
      const labs = [];
      cs.forEach((c, ci) => {
        const [x, yy] = pt(c.ll), n = c.people.length, r = c.approx ? 5 + 2.6 * Math.sqrt(n) : 3.5 + 2.5 * Math.sqrt(n);
        const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'gc-city' + (c.approx ? ' ap' : '') + (selCity === c.key ? ' sel' : '')); g.dataset.k = c.key;
        g.innerHTML = `<title>${esc(c.key)}${c.approx ? ' (ülke düzeyi, yaklaşık)' : ''}: ${n} kişi</title><circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r.toFixed(1)}"/>`;
        if ((n >= 3 || selCity === c.key) && !c.approx) { const me = boxes.splice(ci, 1, [0, 0, 0, 0])[0]; const l = labAt(x, yy, r, c, n); boxes[ci] = me; if (l) labs.push(l); }   // etiketler tüm dairelerin üstünde, ayrı katmanda
        g.onclick = () => { selCity = selCity === c.key ? null : c.key; lastY = null; frame(true); };
        gCity.appendChild(g);
      });
      root.querySelector('#gcLabs').innerHTML = labs.join('');   // hareketli noktaların da üstünde
      side(y, cs);
      const lab = root.querySelector('#gcYear'); lab.textContent = y;
      root.querySelector('#gcSl').value = y;
      root.querySelectorAll('#gcSpark .sb').forEach(b => b.classList.toggle('on', +b.dataset.y === y));
      urlSync();
    }
    gHeads.innerHTML = '';
    let nOff = 0;
    MOVES.forEach(m => {
      const age = t - m.y;
      if (m.off && age >= 0 && age <= DUR + 12) nOff++;
      if (m.off || age < 0 || (!trail && age > DUR + 12)) { if (m.el.style.display !== 'none') m.el.style.display = 'none'; return; }
      const p = Math.min(1, age / DUR);
      m.el.style.display = '';
      m.el.style.strokeDashoffset = (m.len * (1 - p)).toFixed(1);
      m.el.style.opacity = age <= DUR ? .95 : (trail ? .2 : Math.max(.04, .7 * (1 - (age - DUR) / 12)));
      if (p < 1) {
        const q = m.el.getPointAtLength(m.len * p), h = document.createElementNS(NS, 'circle');
        h.setAttribute('cx', q.x.toFixed(1)); h.setAttribute('cy', q.y.toFixed(1)); h.setAttribute('r', 4.2); h.style.fill = m.col; h.setAttribute('class', 'gc-head'); gHeads.appendChild(h);
      }
    });
    if (nOff) { const n = document.createElementNS(NS, 'text'); n.setAttribute('x', 14); n.setAttribute('y', H - 14); n.setAttribute('class', 'gc-note'); n.textContent = `${nOff} yer değiştirme bu çerçevenin dışına uzanıyor; tamamı için “Dünya”.`; gHeads.appendChild(n); }
  }

  function side(y, cs) {
    const box = root.querySelector('#gcSide');
    const lk = p => `<a onclick="openEgo('${esc(p.id)}')">${esc(p.ad)}</a>`;
    let h = `<h3>${y}</h3><div class="gc-sum">${cs.reduce((a, c) => a + c.people.length, 0)} kişi haritada · ${cs.length} yer</div>`;
    if (selCity) {
      const c = cs.find(x => x.key === selCity);
      h += `<div class="gc-sel"><b>${esc(selCity)}</b>${c ? ` — ${c.people.length} kişi` : ' — bu yıl kimse yok'} <button onclick="gocClear()">×</button>` + (c ? `<div class="gc-names">${c.people.map(lk).join(', ')}</div>` : '') + '</div>';
    }
    const mv = MOVES.filter(m => m.y <= y && y - m.y < 5).sort((a, b) => b.y - a.y);
    h += `<h4>Son 5 yılın yer değiştirmeleri</h4>`;
    let ly = null;
    h += mv.length ? mv.map(m => { const hd = m.y !== ly ? `<div class="gc-yh">${m.y}</div>` : ''; ly = m.y; return hd + `<div class="gc-mv"><i style="background:${m.col}"></i><div><a onclick="openEgo('${esc(m.id)}')">${esc(m.ad)}</a><span>${esc(m.a.key)} → ${esc(m.b.key)}</span></div></div>`; }).join('') : '<p class="gc-none">Bu aralıkta kayıtlı yer değiştirme yok.</p>';
    box.innerHTML = h;
  }
  window.gocClear = () => { selCity = null; lastY = null; frame(true); };

  function spark() {
    const w = 1000, h = 40, bw = w / (Y_MAX - Y_MIN + 1);
    let s = `<svg id="gcSpark" viewBox="0 0 ${w} ${h + 12}" preserveAspectRatio="none">`;
    for (let y = Y_MIN; y <= Y_MAX; y++) { const v = PER_YEAR[y] || 0, bh = v ? Math.max(2, v / MAXMV * h) : 0; s += `<rect class="sb" data-y="${y}" x="${((y - Y_MIN) * bw).toFixed(1)}" y="${(h - bh).toFixed(1)}" width="${Math.max(1, bw - .6).toFixed(1)}" height="${bh.toFixed(1)}"><title>${y}: ${v} yer değiştirme</title></rect>`; }
    return s + '</svg>';
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!playing) { last = 0; return; }
    if (last) { t += (now - last) / 1000 * speed; if (t >= Y_MAX + .99) { t = Y_MAX + .99; setPlay(false); } }
    last = now; frame();
  }
  function setPlay(on) { playing = on; root.querySelector('#gcPlay').textContent = on ? '❚❚' : '▶'; if (on && t >= Y_MAX + .9) t = Y_MIN; last = 0; }
  function seek(y) { t = Math.max(Y_MIN, Math.min(Y_MAX, +y)) + .0; lastY = null; frame(true); }
  function setRegion(r) { region = r; root.querySelectorAll('.gc-reg button').forEach(b => b.classList.toggle('on', b.dataset.r === r)); paintStatic(); }
  function urlSync() {
    const u = new URL(location.href); if (u.searchParams.get('v') !== 'goc') return;
    u.searchParams.set('y', Math.floor(t)); u.searchParams.set('b', region); ['k', 'k2', 'e', 'yol', 't', 'm', 'z', 'd'].forEach(p => u.searchParams.delete(p)); history.replaceState(null, '', u);
  }

  async function open() {
    if (!root.dataset.ready) {
      root.dataset.ready = 1;
      root.querySelector('#gcMap').insertAdjacentHTML('afterbegin', '<div class="gc-load" id="gcLoad">Harita yükleniyor…</div>');
      await loadLibs();
      const l = root.querySelector('#gcLoad'); if (l) l.remove();
      new ResizeObserver(() => { if (root.classList.contains('on')) paintStatic(); }).observe(svg);
    }
    paintStatic();
  }

  function setup() {
    build();
    root = document.createElement('div'); root.id = 'goc';
    root.innerHTML = `<div class="gc-top"><div class="gc-reg">${Object.entries(REG).map(([k, v]) => `<button data-r="${k}">${v.ad}</button>`).join('')}</div>
      <label class="gc-tr"><input type="checkbox" id="gcTr"> Eski yayları soluk bırak</label>
      <div class="gc-sp">Hız <select id="gcSpd" aria-label="Oynatma hızı"><option value="2">yavaş</option><option value="4" selected>orta</option><option value="9">hızlı</option></select></div></div>
      <div class="gc-main"><div id="gcMap"><svg id="gcSvg" role="img" aria-label="Göç haritası"><g id="gcLand"></g><g id="gcArcs"></g><g id="gcCity"></g><g id="gcHeads"></g><g id="gcLabs" class="gc-city gc-labs"></g></svg></div>
      <aside id="gcSide"></aside></div>
      <div class="gc-ctl"><button id="gcPlay" title="Oynat / durdur (boşluk)">▶</button><div id="gcYear" class="gc-yr">1933</div>
      <div class="gc-sl"><input type="range" id="gcSl" aria-label="Yıl" min="${Y_MIN}" max="${Y_MAX}" value="1933" step="1">${spark()}</div></div>
      <div class="gc-foot">Yaylar, bir kişinin atlastaki ardışık iki merkezi arasındaki yer değiştirmedir; renk kişinin ekolüdür (renksiz gri: ekolü atanmamış). Kesikli daire: yalnız ülkesi bilinen kişiler. Kıyı çizgileri günümüzün sınırlarıdır.</div>`;
    document.body.appendChild(root);
    svg = root.querySelector('#gcSvg'); gLand = svg.querySelector('#gcLand'); gArcs = svg.querySelector('#gcArcs'); gCity = svg.querySelector('#gcCity'); gHeads = svg.querySelector('#gcHeads');
    root.querySelectorAll('.gc-reg button').forEach(b => b.onclick = () => setRegion(b.dataset.r));
    root.querySelector('#gcPlay').onclick = () => setPlay(!playing);
    root.querySelector('#gcSl').oninput = e => { setPlay(false); seek(e.target.value); };
    root.querySelector('#gcTr').onchange = e => { trail = e.target.checked; frame(true); };
    root.querySelector('#gcSpd').onchange = e => { speed = +e.target.value; };
    const sp = root.querySelector('#gcSpark');
    const pick = ev => { const r = sp.getBoundingClientRect(); seek(Y_MIN + Math.floor(Math.max(0, Math.min(.9999, (ev.clientX - r.left) / r.width)) * (Y_MAX - Y_MIN + 1))); };
    let drag = false; sp.onpointerdown = ev => { drag = true; setPlay(false); sp.setPointerCapture(ev.pointerId); pick(ev); }; sp.onpointermove = ev => { if (drag) pick(ev); }; sp.onpointerup = () => { drag = false; };
    const btn = document.createElement('button'); btn.id = 'vGoc'; btn.textContent = 'Göç';
    document.querySelector('.seg').appendChild(btn); btn.onclick = () => view('goc');
    const OTHERS = ['vNet', 'vTl', 'vEgo', 'vYil', 'vDaire', 'vSoy'];
    const _view = window.view;
    window.view = v => {
      const on = v === 'goc';
      root.classList.toggle('on', on); btn.classList.toggle('on', on);
      if (on) {
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        ['ego', 'yil', 'daire', 'home', 'soy'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        OTHERS.concat(['vHome']).forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        open();
      } else { setPlay(false); _view(v); }
    };
    window.addEventListener('keydown', e => {
      if (!root.classList.contains('on') || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.code === 'Space') { e.preventDefault(); setPlay(!playing); }
      else if (e.key === 'ArrowLeft') { setPlay(false); seek(Math.floor(t) - 1); } else if (e.key === 'ArrowRight') { setPlay(false); seek(Math.floor(t) + 1); }
    });
    if (REG[Q0.get('b')]) region = Q0.get('b');
    const y0 = parseInt(Q0.get('y')); t = y0 >= Y_MIN && y0 <= Y_MAX ? y0 : 1933;
    root.querySelectorAll('.gc-reg button').forEach(b => b.classList.toggle('on', b.dataset.r === region));
    raf = requestAnimationFrame(tick);
    if (Q0.get('v') === 'goc') window.view('goc');
    if (Q0.get('play') === '1') setTimeout(() => setPlay(true), 800);
  }
  const iv = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length && document.getElementById('vDaire') && document.getElementById('vYil')) { clearInterval(iv); setup(); } }, 80);
})();
