// Yıllar görünümü (yil.js): iki sekme.
//  1) 'Yıl yıl': kaydırıcı + oynat düğmesi; seçili yılın olayları, kuruluşları, metinleri, göçleri, yeni bağlantıları, doğum/ölümleri
//     ve o yıl hangi ülkede kaç etkin kişi olduğu. Her şey atlas.json'daki kayıtlardan türetilir, yeni veri yazılmaz.
//  2) 'Ekol akışı': yıllara göre ekol büyüklüğü (yığılmış / oran / akış). 'Etkin kişi' = o yıl hayatta olan ve atlastaki ilk kaydı
//     (bağlantı, olay ya da merkez) o yıldan önce başlamış kişi. Bu, tarihteki gerçek büyüklüğü değil atlasın kapsamını gösterir.
(() => {
  const Q0 = new URL(location.href).searchParams;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const Y_MIN = 1880, Y_MAX = 2026, NOEKOL = 'Ekolsüz / diğer';
  const TUR = {analiz:'analiz', hocalik:'hocalık', supervizyon:'süpervizyon', aile:'aile', tedavi:'tedavi', isbirligi:'işbirliği', kopus:'kopuş', etki:'etki', ceviri:'çeviri', kurucu:'kurucu', uyelik:'üyelik'};
  let year = 1910, tab = 'yil', playing = false, timer = null, skip = true, speed = 1, mode = 'stack';
  let ACT = [], EV = {}, SPARK = [], CH = null, root = null;

  const ekolOf = id => (typeof EKOL !== 'undefined' && EKOL[id]) || NOEKOL;
  const ekolRenk = n => n === NOEKOL ? '#cfcfcf' : ((typeof EKOL_RENK !== 'undefined' && EKOL_RENK[n]) || '#9a9a9a');
  const lk = id => byId[id] ? `<a class="yl-l" onclick="openEgo('${esc(id)}')">${esc(byId[id].ad)}</a>` : esc(id);
  const ctry = c => (typeof ulke0 === 'function' && ulke0(c)) || null;

  function build() {
    const FIRST = {};
    const add = (id, y) => { if (id && y) (FIRST[id] ||= []).push(y); };
    D.baglantilar.forEach(b => { if (b.tur === 'aile') return; const y = yr(b.baslangic); add(b.kaynak, y); add(b.hedef, y); });   // aile bağı psikanalize giriş yılı sayılmaz
    D.olaylar.forEach(o => { const y = yr(o.tarih); (o.katilimcilar || []).forEach(id => add(id, y)); });
    const E = y => (EV[y] ||= {olay:[], suren:[], kurulus:[], kapanis:[], metin:[], goc:[], bag:[], dogum:[], olum:[]});
    ACT = [];
    D.kisiler.forEach(k => {
      const ms = (k.merkezler || []).filter(m => !m.kisa).map(m => ({c: m.sehir, s: m.baslangic ? yr(m.baslangic) : -1e9, e: m.bitis ? yr(m.bitis) : 1e9}));
      ms.forEach(m => m.s > -1e9 && add(k.id, m.s));
      const dg = yr(k.dogum), ol = yr(k.olum);
      const f = FIRST[k.id] ? Math.min(...FIRST[k.id]) : (dg ? dg + 25 : null);
      if (dg && dg >= Y_MIN && dg <= Y_MAX) E(dg).dogum.push(k.id);
      if (ol && ol >= Y_MIN && ol <= Y_MAX) E(ol).olum.push(k.id);
      if (!f) return;
      const s = dg ? Math.max(f, dg) : f, e = ol || (dg ? dg + 85 : s + 60);
      ACT.push({id: k.id, s, e, ms, ekol: ekolOf(k.id)});
      for (let i = 1; i < ms.length; i++) {   // göç: iki ardışık merkez farklı ülkede
        const a = ctry(ms[i-1].c), b = ctry(ms[i].c);
        if (ms[i].s > -1e9 && a && b && a !== b && ms[i].s >= Y_MIN && ms[i].s <= Y_MAX) E(ms[i].s).goc.push({id: k.id, from: ms[i-1].c, to: ms[i].c});
      }
    });
    D.olaylar.forEach(o => {
      const s = yr(o.tarih), e = yr(o.bitis) || s; if (!s) return;
      if (s >= Y_MIN && s <= Y_MAX) E(s).olay.push(o);
      for (let y = s + 1; y <= Math.min(e, Y_MAX); y++) E(y).suren.push(o);
    });
    D.kurumlar.forEach(k => {
      const s = yr(k.kurulus), e = yr(k.kapanis);
      if (s >= Y_MIN && s <= Y_MAX) E(s).kurulus.push(k);
      if (e >= Y_MIN && e <= Y_MAX) E(e).kapanis.push(k);
    });
    D.metinler.forEach(m => { const y = yr(m.yil); if (y >= Y_MIN && y <= Y_MAX) E(y).metin.push(m); });
    D.baglantilar.forEach(b => { const y = yr(b.baslangic); if (y >= Y_MIN && y <= Y_MAX && byId[b.kaynak] && byId[b.hedef]) E(y).bag.push(b); });
    for (let y = Y_MIN; y <= Y_MAX; y++) { const v = EV[y] || {}; SPARK[y] = (v.olay||[]).length + (v.kurulus||[]).length + (v.kapanis||[]).length + (v.metin||[]).length + (v.goc||[]).length + (v.bag||[]).length; }
  }

  const where = (a, y) => {   // kişinin o yılki yeri
    const c = a.ms.filter(m => m.s <= y && y <= m.e).sort((p, q) => q.s - p.s)[0] || a.ms.filter(m => m.s <= y).sort((p, q) => q.s - p.s)[0] || a.ms[0];
    return c ? c.c : null;
  };

  // ---------- Sekme 1: yıl yıl ----------
  function sec(title, n, body) { return n ? `<div class="yl-sec"><h4>${title} <i>${n}</i></h4>${body}</div>` : ''; }
  const more = (arr, fn, lim) => arr.slice(0, lim).map(fn).join('') + (arr.length > lim ? `<details><summary>${arr.length - lim} tane daha</summary>${arr.slice(lim).map(fn).join('')}</details>` : '');

  function cardHtml(y) {
    const v = EV[y] || {olay:[], suren:[], kurulus:[], kapanis:[], metin:[], goc:[], bag:[], dogum:[], olum:[]};
    const people = (o) => (o.katilimcilar || []).filter(id => byId[id]).slice(0, 5).map(lk).join(', ');
    let h = '';
    h += sec('Olaylar', v.olay.length + v.suren.length,
      v.olay.map(o => `<div class="yl-it"><b>${esc(L(o, 'ad'))}</b>${o.sehir ? ` <span class="m">· ${esc(o.sehir)}</span>` : ''}${o.bitis && yr(o.bitis) > y ? ` <span class="m">· ${yr(o.bitis)}'a kadar</span>` : ''}<div class="m">${people(o)}</div></div>`).join('') +
      v.suren.map(o => `<div class="yl-it dim"><b>${esc(L(o, 'ad'))}</b> <span class="m">· sürüyor (${yr(o.tarih)}–${yr(o.bitis) || ''})</span></div>`).join(''));
    h += sec('Kuruluşlar', v.kurulus.length, v.kurulus.map(k => `<div class="yl-it">${lk(k.id)} <span class="m">· ${esc(k.tur || '')}${k.sehir ? ', ' + esc(k.sehir) : ''}</span></div>`).join(''));
    h += sec('Kapanışlar', v.kapanis.length, v.kapanis.map(k => `<div class="yl-it">${lk(k.id)}</div>`).join(''));
    h += sec('Metinler', v.metin.length, v.metin.map(m => `<div class="yl-it"><b>${esc(L(m, 'baslik'))}</b> <span class="m">— ${(m.yazarlar || []).map(lk).join(', ')}</span></div>`).join(''));
    h += sec('Göçler', v.goc.length, more(v.goc, g => `<div class="yl-it">${lk(g.id)} <span class="m">· ${esc(g.from)} → ${esc(g.to)}</span></div>`, 8));
    h += sec('Yeni bağlantılar', v.bag.length, more(v.bag, b => `<div class="yl-it">${lk(b.kaynak)} <span class="m">${b.tur === 'kopus' ? '✕' : '→'}</span> ${lk(b.hedef)} <span class="m">· ${TUR[b.tur] || esc(b.tur)}</span></div>`, 8));
    h += sec('Doğumlar', v.dogum.length, `<div class="yl-chips">${v.dogum.map(lk).join(', ')}</div>`);
    h += sec('Ölümler', v.olum.length, `<div class="yl-chips">${v.olum.map(lk).join(', ')}</div>`);
    if (!h) h = `<div class="yl-empty">${y} için kayıtlı olay yok. Atlas bu yılı boş bırakıyor; kaynaklarımızın seyrek olduğu yıllardan biri olabilir.</div>`;
    return h;
  }

  function worldHtml(y) {
    const by = {}; let n = 0;
    ACT.forEach(a => { if (a.s <= y && y <= a.e) { n++; const c = where(a, y); const k = (c && ctry(c)) || 'Yer belirsiz'; (by[k] ||= []).push({id: a.id, c}); } });
    const nk = D.kurumlar.filter(k => yr(k.kurulus) <= y && (!yr(k.kapanis) || yr(k.kapanis) >= y)).length;
    const rows = Object.entries(by).sort((a, b) => b[1].length - a[1].length);
    const mx = rows.length ? rows[0][1].length : 1;
    return `<div class="yl-wh"><b>${n}</b> etkin kişi · <b>${nk}</b> kurum açık</div>` + rows.map(([k, arr]) =>
      `<details class="yl-c"><summary><span class="nm">${esc(k)}</span><span class="bar"><i style="width:${Math.max(3, arr.length / mx * 100)}%"></i></span><span class="ct">${arr.length}</span></summary>
       <div class="yl-chips">${arr.sort((a, b) => (DEG[b.id] || 0) - (DEG[a.id] || 0)).map(p => `${lk(p.id)}<span class="m"> ${esc(p.c || '')}</span>`).join(' · ')}</div></details>`).join('') +
      `<div class="yl-note">Kişi, o yıl hayatta olan ve atlastaki ilk kaydı o yıldan önce başlamış kişidir. Yer, kişinin kayıtlı merkezlerinden alınır; kısa kalışlar sayılmaz.</div>`;
  }

  function sparkSvg() {
    const w = 1000, h = 46, mx = Math.max(...SPARK.filter(Boolean), 1), bw = w / (Y_MAX - Y_MIN + 1);
    let s = `<svg id="ylSpark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">`;
    for (let y = Y_MIN; y <= Y_MAX; y++) {
      const v = SPARK[y] || 0, bh = v ? Math.max(2, v / mx * h) : 0;
      s += `<rect class="sb" data-y="${y}" x="${(y - Y_MIN) * bw + .6}" y="${h - bh}" width="${bw - 1.2}" height="${bh}" rx="1"/>`;
    }
    let ax = '';
    for (let y = 1880; y <= 2020; y += 20) ax += `<span style="left:${(y - Y_MIN + .5) / (Y_MAX - Y_MIN + 1) * 100}%">${y}</span>`;
    return s + '</svg><div class="yl-ax">' + ax + '</div>';
  }

  function mountYil() {
    const b = document.getElementById('ylBody');
    b.innerHTML = `<div class="yl-ctl">
        <button id="ylPlay" title="Oynat / durdur (boşluk)">▶</button>
        <button id="ylPrev" title="Önceki kayıtlı yıl">⏮</button><button id="ylNext" title="Sonraki kayıtlı yıl">⏭</button>
        <div class="yl-yr" id="ylYr"></div>
        <input type="range" id="ylRange" aria-label="Yıl" min="${Y_MIN}" max="${Y_MAX}" step="1">
        <button id="ylSpeed" title="Hız">1×</button>
        <label class="yl-sk"><input type="checkbox" id="ylSkip" checked> boş yılları atla</label>
      </div>
      <div class="yl-sparkwrap" title="Yıllara göre kayıt yoğunluğu (olay + kuruluş + metin + göç + yeni bağlantı). Tıklayıp sürükleyin.">${sparkSvg()}<div class="yl-sparknote">Çubuk yüksekliği = o yıl atlasta kayıtlı olay, kuruluş, metin, göç ve başlangıç yılı bilinen yeni bağlantı sayısı. Yoğunluk kaynak kapsamını da yansıtır: 1970 sonrası kayıtlar seyrektir.</div></div>
      <div class="yl-grid"><div class="yl-card" id="ylCard"></div><div class="yl-card" id="ylWorld"></div></div>`;
    const rg = document.getElementById('ylRange');
    rg.oninput = () => setYear(+rg.value);
    document.getElementById('ylPlay').onclick = togglePlay;
    document.getElementById('ylPrev').onclick = () => jump(-1);
    document.getElementById('ylNext').onclick = () => jump(1);
    document.getElementById('ylSpeed').onclick = e => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; e.target.textContent = speed + '×'; if (playing) { stop(); play(); } };
    document.getElementById('ylSkip').onchange = e => { skip = e.target.checked; };
    const sp = document.getElementById('ylSpark');
    const fromEv = e => { const r = sp.getBoundingClientRect(); return Math.min(Y_MAX, Math.max(Y_MIN, Y_MIN + Math.floor((e.clientX - r.left) / r.width * (Y_MAX - Y_MIN + 1)))); };
    let drag = false;
    sp.onpointerdown = e => { drag = true; sp.setPointerCapture(e.pointerId); setYear(fromEv(e)); };
    sp.onpointermove = e => { if (drag) setYear(fromEv(e)); };
    sp.onpointerup = () => { drag = false; };
    setYear(year);
  }

  function setYear(y, keepUrl) {
    year = Math.min(Y_MAX, Math.max(Y_MIN, y));
    const rg = document.getElementById('ylRange'); if (!rg) return;
    rg.value = year;
    document.getElementById('ylYr').textContent = year;
    document.querySelectorAll('#ylSpark .sb').forEach(r => r.classList.toggle('on', +r.dataset.y === year));
    document.getElementById('ylCard').innerHTML = `<h3>Bu yıl, ${year}</h3>` + cardHtml(year);
    document.getElementById('ylWorld').innerHTML = `<h3>Dünya ${year} yılında</h3>` + worldHtml(year);
    if (!keepUrl) url();
  }
  function nextRec(from, d) { let y = from + d; while (y >= Y_MIN && y <= Y_MAX && !SPARK[y]) y += d; return (y < Y_MIN || y > Y_MAX) ? null : y; }
  function jump(d) { const y = nextRec(year, d); if (y) setYear(y); }
  function play() {
    if (year >= Y_MAX) setYear(Y_MIN);
    playing = true; document.getElementById('ylPlay').textContent = '⏸';
    timer = setInterval(() => {
      const y = skip ? nextRec(year, 1) : (year < Y_MAX ? year + 1 : null);
      if (!y) { stop(); return; }
      setYear(y, true);
    }, 750 / speed);
  }
  function stop() { playing = false; clearInterval(timer); timer = null; const b = document.getElementById('ylPlay'); if (b) b.textContent = '▶'; url(); }
  function togglePlay() { playing ? stop() : play(); }

  // ---------- Sekme 2: ekol akışı ----------
  function chartCompute() {
    const found = new Set(Object.values(EKOL)), names = [...new Set([...Object.keys(typeof EKOL_RENK !== 'undefined' ? EKOL_RENK : {}), ...found])];
    const Ys = Y_MAX - Y_MIN + 1, cnt = {};
    names.concat(NOEKOL).forEach(n => cnt[n] = new Array(Ys).fill(0));
    ACT.forEach(a => { const row = cnt[a.ekol] || cnt[NOEKOL]; for (let y = Math.max(a.s, Y_MIN); y <= Math.min(a.e, Y_MAX); y++) row[y - Y_MIN]++; });
    const cen = n => { let s = 0, t = 0; cnt[n].forEach((c, i) => { s += c * (Y_MIN + i); t += c; }); return t ? s / t : 9999; };
    const order = names.filter(n => cnt[n].some(Boolean)).sort((a, b) => cen(a) - cen(b)).concat(cnt[NOEKOL].some(Boolean) ? [NOEKOL] : []);
    CH = {order, cnt, Ys, tot: Array.from({length: Ys}, (_, i) => order.reduce((s, n) => s + cnt[n][i], 0))};
  }
  const niceStep = mx => { const raw = mx / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };

  function drawChart() {
    if (!CH) chartCompute();
    const wrap = document.getElementById('ylChart'); if (!wrap) return;
    const W = Math.max(520, wrap.clientWidth), H = 420, ML = 46, MR = 14, MT = 12, MB = 28, pw = W - ML - MR, ph = H - MT - MB;
    const { order, cnt, Ys, tot } = CH, mxTot = Math.max(...tot, 1);
    const X = i => ML + i / (Ys - 1) * pw;
    let dom, base = new Array(Ys).fill(0), scale = new Array(Ys).fill(1);
    if (mode === 'pct') { dom = [0, 1]; scale = tot.map(t => t ? 1 / t : 0); }
    else if (mode === 'flow') { dom = [-mxTot / 2, mxTot / 2]; base = tot.map(t => -t / 2); }
    else dom = [0, mxTot];
    const Yp = v => MT + (1 - (v - dom[0]) / (dom[1] - dom[0])) * ph;
    const cum = new Array(Ys).fill(0).map((_, i) => base[i]);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    // yatay çizgiler
    if (mode === 'pct') for (let p = 0; p <= 100; p += 25) svg += `<line class="gl" x1="${ML}" x2="${W - MR}" y1="${Yp(p / 100)}" y2="${Yp(p / 100)}"/><text class="ax" x="${ML - 8}" y="${Yp(p / 100) + 4}" text-anchor="end">%${p}</text>`;
    else if (mode === 'stack') { const st = niceStep(mxTot); for (let v = 0; v <= mxTot; v += st) svg += `<line class="gl" x1="${ML}" x2="${W - MR}" y1="${Yp(v)}" y2="${Yp(v)}"/><text class="ax" x="${ML - 8}" y="${Yp(v) + 4}" text-anchor="end">${v}</text>`; }
    else svg += `<line class="gl" x1="${ML}" x2="${W - MR}" y1="${Yp(0)}" y2="${Yp(0)}"/>`;
    for (let y = 1880; y <= 2020; y += 10) svg += `<line class="gl v" x1="${X(y - Y_MIN)}" x2="${X(y - Y_MIN)}" y1="${MT}" y2="${H - MB}"/><text class="ax" x="${X(y - Y_MIN)}" y="${H - 8}" text-anchor="middle">${y}</text>`;
    order.forEach((n, k) => {
      const lo = cum.slice(), hi = cum.map((c, i) => c + cnt[n][i] * scale[i]);
      let d = '';
      hi.forEach((v, i) => d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yp(v).toFixed(1));
      for (let i = Ys - 1; i >= 0; i--) d += 'L' + X(i).toFixed(1) + ' ' + Yp(lo[i]).toFixed(1);
      svg += `<path class="ly" data-k="${k}" d="${d}Z" fill="${ekolRenk(n)}"/>`;
      hi.forEach((v, i) => cum[i] = v);
    });
    svg += `<line id="ylGuide" x1="0" x2="0" y1="${MT}" y2="${H - MB}" style="display:none"/></svg>`;
    wrap.innerHTML = svg + `<div id="ylTip" style="display:none"></div>`;
    const sv = wrap.querySelector('svg'), tip = document.getElementById('ylTip'), guide = document.getElementById('ylGuide');
    sv.onpointermove = e => {
      const r = sv.getBoundingClientRect(), sx = W / r.width, px = (e.clientX - r.left) * sx;
      const i = Math.min(Ys - 1, Math.max(0, Math.round((px - ML) / pw * (Ys - 1))));
      guide.setAttribute('x1', X(i)); guide.setAttribute('x2', X(i)); guide.style.display = '';
      const rows = order.map(n => [n, cnt[n][i]]).filter(r => r[1]).sort((a, b) => b[1] - a[1]);
      const hk = e.target.dataset && e.target.dataset.k;
      sv.querySelectorAll('.ly').forEach(p => p.classList.toggle('dim', hk != null && p.dataset.k !== hk));
      tip.style.display = '';
      tip.innerHTML = `<b>${Y_MIN + i}</b> · ${tot[i]} etkin kişi` + rows.map(([n, c]) => `<div class="${hk != null && order[hk] === n ? 'hl' : ''}"><i style="background:${ekolRenk(n)}"></i>${esc(n)}<span>${c}</span></div>`).join('') + `<div class="m">Bir ekole tıklayınca ekol sayfası açılır.</div>`;
      const tw = tip.offsetWidth, left = (e.clientX - r.left) + 14;
      tip.style.left = Math.min(left, r.width - tw - 4) + 'px'; tip.style.top = '8px';
    };
    sv.onpointerleave = () => { guide.style.display = 'none'; tip.style.display = 'none'; sv.querySelectorAll('.ly').forEach(p => p.classList.remove('dim')); };
    sv.onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (k != null && order[k] !== NOEKOL && window.egoEkolN) { view('ego'); egoEkolN(order[k]); } };
    document.getElementById('ylLegend').innerHTML = order.map(n => `<span class="lgi" data-n="${esc(n)}"><i style="background:${ekolRenk(n)}"></i>${esc(n)} <em>${Math.max(...cnt[n])}</em></span>`).join('');
    document.querySelectorAll('#ylLegend .lgi').forEach(el => el.onclick = () => { const n = el.dataset.n; if (n !== NOEKOL && window.egoEkolN) { view('ego'); egoEkolN(n); } });
  }

  function mountEkol() {
    document.getElementById('ylBody').innerHTML = `<div class="yl-ctl"><div class="yl-modes">
        <button data-m="stack">Yığılmış</button><button data-m="pct">Oran (%100)</button><button data-m="flow">Akış</button></div>
        <span class="yl-hint">Etkin kişi sayısı, ekole göre. Ekollerin soldan sağa sırası ağırlık merkezi yılına göredir.</span></div>
      <div id="ylChart"></div><div id="ylLegend"></div>
      <div class="yl-note wide"><b>Nasıl okunur?</b> Her renkli şerit bir ekoldür; kalınlığı o yıl o ekole bağlı etkin kişi sayısıdır. 'Etkin kişi', o yıl hayatta olan ve atlastaki ilk kaydı (bağlantı, olay ya da merkez) o yıldan önce başlamış kişidir. Ölüm yılı kayıtlı değilse 85 yaşına kadar sayılır.
      <br><b>Dikkat:</b> Bu grafik tarihteki gerçek büyüklüğü değil, atlasın kapsadığı kişileri gösterir. Veri 1920–1945 arasında yoğun, 1970 sonrasında seyrektir; 1970–2000 arasındaki düşüş gerçek bir gerileme olmayabilir; 2000 sonrasındaki yükseliş de gerçek bir toparlanma değildir, yalnızca Dalga 6'nın seçili kişilerini (derleme kaynaklı, çoğu 'ekolsüz') yansıtır. Ekol ataması elle yapıldı (${D.kisiler.length} kişiden ${Object.keys(EKOL).length} kişi ekollü), ekolsüzler gri.</div>`;
    document.querySelectorAll('.yl-modes button').forEach(b => { b.classList.toggle('on', b.dataset.m === mode); b.onclick = () => { mode = b.dataset.m; document.querySelectorAll('.yl-modes button').forEach(x => x.classList.toggle('on', x === b)); drawChart(); url(); }; });
    drawChart();
  }

  function url() {
    const u = new URL(location.href);
    u.searchParams.set('v', 'yil'); u.searchParams.set('t', tab); u.searchParams.delete('k'); u.searchParams.delete('yol'); u.searchParams.delete('e');
    if (tab === 'yil') { u.searchParams.set('y', year); u.searchParams.delete('m'); } else { u.searchParams.set('m', mode); u.searchParams.delete('y'); }
    history.replaceState(null, '', u);
  }

  function setTab(t) {
    stop(); tab = t;
    document.querySelectorAll('.yl-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    t === 'yil' ? mountYil() : mountEkol();
    url();
  }

  function setup() {
    build();
    root = document.createElement('div'); root.id = 'yil';
    root.innerHTML = `<div class="yl-wrap"><div class="yl-tabs"><button data-t="yil">Yıl yıl</button><button data-t="ekol">Ekol akışı</button></div><div id="ylBody"></div></div>`;
    document.body.appendChild(root);
    root.querySelectorAll('.yl-tabs button').forEach(b => b.onclick = () => setTab(b.dataset.t));
    const btn = document.createElement('button'); btn.id = 'vYil'; btn.textContent = 'Yıllar';
    document.querySelector('.seg').appendChild(btn);
    btn.onclick = () => view('yil');
    const _view = window.view;
    window.view = v => {
      const on = v === 'yil';
      root.classList.toggle('on', on); btn.classList.toggle('on', on);
      if (on) {
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        ['ego'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        ['vNet', 'vTl', 'vEgo'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('on'); });
        if (!root.dataset.ready) { root.dataset.ready = 1; setTab(tab); }
      } else { stop(); _view(v); }
    };
    window.addEventListener('keydown', e => {
      const tg = e.target;
      if (!root.classList.contains('on') || tab !== 'yil' || tg.tagName === 'TEXTAREA' || (tg.tagName === 'INPUT' && !['range', 'checkbox'].includes(tg.type)) || tg.tagName === 'BUTTON' && e.code === 'Space') return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (tg.type === 'range') return;
      else if (e.key === 'ArrowLeft' && !e.altKey) { e.preventDefault(); setYear(year - (e.shiftKey ? 10 : 1)); }
      else if (e.key === 'ArrowRight' && !e.altKey) { e.preventDefault(); setYear(year + (e.shiftKey ? 10 : 1)); }
    });
    if (Q0.get('v') === 'yil') {
      if (Q0.get('t') === 'ekol') { tab = 'ekol'; if (['stack', 'pct', 'flow'].includes(Q0.get('m'))) mode = Q0.get('m'); }
      const y = +Q0.get('y'); if (y >= Y_MIN && y <= Y_MAX) year = y;
      window.view('yil');
    }
    window.addEventListener('resize', () => { if (root.classList.contains('on') && tab === 'ekol') drawChart(); });
  }
  const t = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length && document.getElementById('vEgo')) { clearInterval(t); setup(); } }, 80);
})();
