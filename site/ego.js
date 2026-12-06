// Kişi ağı görünümü: seçili kişinin yakın çevresini soldan sağa okunur biçimde gösterir.
// Sol = kimden geldi (analisti, hocası, hekimi), orta = seçili kişi, sağ = kime aktardı (analiz ettiği, öğrencisi, hastası).
// Altta yan bağlar (işbirliği, kopuş, etki, kurumlar). Bir ada tıklayınca o kişi merkeze gelir; ‹ › ile geri/ileri gidilir.
(() => {
  const Q0 = new URL(location.href).searchParams;   // app.js adres çubuğunu yeniden yazmadan önce oku
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const yOf = s => { const m = String(s || '').match(/\d{4}/); return m ? +m[0] : null; };
  const LINE = ['analiz', 'hocalik', 'supervizyon', 'tedavi'];                       // yönlü soy bağları (kaynak → hedef)
  const LEFT = {analiz:'analisti', hocalik:'hocası', supervizyon:'süpervizörü', tedavi:'hekimi'};
  const RIGHT = {analiz:'analiz ettiği', hocalik:'öğrencisi', supervizyon:'süpervize ettiği', tedavi:'hastası'};
  const W = 975, PW = 250, CW = 270, GAP = 100, RH = 40, PH = 34;     // SVG boyutları
  const XL = 0, XC = PW + GAP, XR = PW + GAP + CW + GAP;
  let lifeOpen = false, egoAllId = null;   // yaşam şeridi açık mı (sayfalar arasında hatırlanır); tüm hoca/öğrenci kartları açılan kişi
  let cur = null, curEkol = null, sortBy = 'deg', ekolF = '', qStr = '';
  let mode = 'kisi', pA = null, pB = null, slot = 'A', pm = 'hepsi';   // mode: 'kisi' | 'yol' (yol bulucu)
  const hist = []; let hpos = -1;
  let adj = null, order = [], closeList = () => {};

  const ekolOf = id => (typeof EKOL !== 'undefined' && EKOL[id]) || '';
  const ekolColor = id => (typeof EKOL_RENK !== 'undefined' && EKOL_RENK[ekolOf(id)]) || '#9a9a9a';
  const span = k => k._t === 'kurum' ? range(yOf(k.kurulus), yOf(k.kapanis)).replace('?', '') : (yOf(k.dogum) || yOf(k.olum)) ? `${yOf(k.dogum) || '?'}–${yOf(k.olum) || ''}` : '';

  function build() {
    adj = {};
    D.baglantilar.forEach(b => {
      if (!byId[b.kaynak] || !byId[b.hedef]) return;
      (adj[b.kaynak] ||= []).push(b); (adj[b.hedef] ||= []).push(b);
    });
    order = Object.values(byId);
  }

  function go(id, fromHist) {
    if (!byId[id]) return;
    if (!fromHist) { if (hist[hpos] !== id) { hist.length = hpos + 1; hist.push(id); hpos = hist.length - 1; } }
    cur = id; mode = 'kisi'; paintTabs();
    render(); renderList();
    const u = new URL(location.href); u.searchParams.set('v', 'ego'); u.searchParams.set('k', id); u.searchParams.delete('yol'); u.searchParams.delete('e');
    history.replaceState(null, '', u);
    document.getElementById('egoMain').scrollTop = 0;
    const on = document.querySelector('#egoList .it.on'); if (on) on.scrollIntoView({block:'nearest'});
  }
  const step = d => { const n = hpos + d; if (n >= 0 && n < hist.length) { hpos = n; go(hist[n], true); } };
  window.egoGo = go; window.egoStep = step;
  window.egoLife = o => { lifeOpen = !!o; }; window.egoAll = on => { egoAllId = on ? cur : null; render(); };

  function pill(x, y, w, k, sub, cls, rel) {
    const stripe = ekolColor(k.id);
    const nm = k.ad.length > 31 ? k.ad.slice(0, 30) + '…' : k.ad;
    return `<g class="nd ${cls || ''}" transform="translate(${x},${y})" onclick="egoGo('${esc(k.id)}')" data-id="${esc(k.id)}">
      <rect class="bg" width="${w}" height="${cls === 'ego' ? 54 : PH}" rx="9"/>
      ${cls === 'ego' ? '' : `<rect width="4" height="${PH}" rx="2" fill="${stripe}"/>`}
      <text class="nm" x="${cls === 'ego' ? 14 : 14}" y="${cls === 'ego' ? 23 : 15}">${esc(nm)}</text>
      <text class="sb" x="14" y="${cls === 'ego' ? 42 : 28}">${esc(sub)}</text>
      <title>${esc(k.ad)}${rel && rel.not ? ' — ' + esc(rel.not) : ''}</title></g>`;
  }

  // Aynı kişiyle aynı türde birden çok kayıt (ör. iki ayrı analiz dönemi) tek satırda birleşir, yıllar virgülle yazılır
  const yrOf = b => b.baslangic ? range(b.baslangic, b.bitis) : '';
  function mergeSame(arr, keyFn) {
    const out = [], idx = {};
    arr.forEach(e => {
      const k = keyFn(e);
      if (idx[k] === undefined) { idx[k] = out.length; out.push({...e, yrs: yrOf(e.b) ? [yrOf(e.b)] : [], n: 1}); }
      else { const t = out[idx[k]]; t.n++; const y = yrOf(e.b); if (y && !t.yrs.includes(y)) t.yrs.push(y); if (e.b.guven === 'tartismali') t.b = {...t.b, guven: 'tartismali'}; }
    });
    return out;
  }
  function lineage(id) {
    const left = [], right = [];
    (adj[id] || []).forEach(b => {
      if (!LINE.includes(b.tur)) return;
      if (b.hedef === id) left.push({b, o: byId[b.kaynak]}); else right.push({b, o: byId[b.hedef]});
    });
    const key = e => yOf(e.b.baslangic) || 9999;
    left.sort((a, b) => key(a) - key(b)); right.sort((a, b) => key(a) - key(b));
    const mk = e => e.o.id + '|' + e.b.tur;
    return {left: mergeSame(left, mk), right: mergeSame(right, mk)};
  }

  function svgOf(id) {
    const k = byId[id], LN = lineage(id), cutF = a => (egoAllId === id || a.length <= 10) ? a : a.slice(0, 8), left = cutF(LN.left), right = cutF(LN.right);   // 10'dan uzun listede ilk 8 (yıla göre) görünür
    const rows = Math.max(left.length, right.length, 1);
    const cy0 = 22 + (rows * RH) / 2;
    const egoY = Math.min(130, Math.max(22, cy0 - 27));          // uzun listelerde seçili kişi ekranın üstünde kalsın
    const y0 = n => Math.max(22, egoY + 27 - n * RH / 2);
    const H = Math.max(y0(left.length) + left.length * RH, y0(right.length) + right.length * RH, egoY + 54) + 20;
    let defs = '<defs>' + Object.entries(REL).map(([rk, r]) => `<marker id="ar-${rk}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="${r.renk}"/></marker>`).join('') + '</defs>';
    let edges = '', nodes = '', lab = '';
    const place = (arr, side) => arr.forEach((e, i) => {
      const y = y0(arr.length) + i * RH, r = REL[e.b.tur];
      const px = side === 'L' ? XL : XR, ex = side === 'L' ? XC : XC + CW;
      const x1 = side === 'L' ? px + PW : ex, x2 = side === 'L' ? ex : px;
      const y1 = side === 'L' ? y + PH / 2 : egoY + 27, y2 = side === 'L' ? egoY + 27 : y + PH / 2;
      const mx = (x1 + x2) / 2, dash = r.stil === 'dashed' ? ' stroke-dasharray="5 4"' : '';
      edges += `<path class="ed" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}" stroke="${r.renk}" stroke-width="${r.w + .4}"${dash} marker-end="url(#ar-${e.b.tur})"/>`;
      const yr = e.yrs.map(t => t.replace(/(\d{4})–\d{2}(\d{2})/g, '$1–$2')).join(', ');
      const lbl = (side === 'L' ? LEFT : RIGHT)[e.b.tur] + ' · ' + (yr || 'yıl bilinmiyor') + (e.b.guven === 'tartismali' ? ' (tartışmalı)' : '');
      nodes += pill(px, y, PW, e.o, lbl, '', e.b);
    });
    place(left, 'L'); place(right, 'R');
    const cap = (x, t, n) => `<text class="col" x="${x}" y="12">${t}${n ? ' · ' + n : ''}</text>`;
    lab = cap(XL, 'Kimden geldi', LN.left.length) + cap(XR, 'Kime aktardı', LN.right.length);
    nodes += pill(XC, egoY, CW, k, span(k) + (ekolOf(id) ? '  ·  ' + ekolOf(id) : ''), 'ego');
    const mobChips = (arr, T, side) => arr.length ? `<div class="eg-grp"><div class="gt">${T} <em>${arr.length}</em></div><div class="eg-chips">` + arr.map(e => { const yr = e.yrs.join(', '); return `<div class="eg-chip" style="--c:${ekolColor(e.o.id)}" onclick="egoGo('${esc(e.o.id)}')"><b>${esc(e.o.ad)}</b><small>${esc((side === 'L' ? LEFT : RIGHT)[e.b.tur] + ' · ' + (yr || 'yıl bilinmiyor') + (e.b.guven === 'tartismali' ? ' (tartışmalı)' : ''))}</small></div>`; }).join('') + '</div></div>' : '';
    const mob = `<div class="eg-mob">${mobChips(LN.left, 'Kimden geldi', 'L')}${mobChips(LN.right, 'Kime aktardı', 'R')}</div>`;
    return `<div class="eg-desk"><svg id="egoSvg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}${lab}${edges}${nodes}</svg></div>${LN.left.length > left.length || LN.right.length > right.length ? `<button class="eg-more" onclick="egoAll(1)">+${LN.left.length - left.length + LN.right.length - right.length} kişi daha · tümünü göster</button>` : egoAllId === id && (LN.left.length > 10 || LN.right.length > 10) ? '<button class="eg-more" onclick="egoAll(0)">Daha az göster</button>' : ''}${mob}${(left.length + right.length) ? '' : '<div class="eg-empty">Bu kişi için kayıtlı hoca, analist, öğrenci ya da hasta bağı yok; aşağıdaki yan bağlara bak.</div>'}`;
  }

  function sideBonds(id) {
    const k = byId[id], isOrg = k._t === 'kurum', g = {};
    (adj[id] || []).forEach(b => {
      if (LINE.includes(b.tur)) return;
      const o = byId[b.kaynak === id ? b.hedef : b.kaynak];
      let gk;
      if (b.tur === 'etki') gk = b.kaynak === id ? 'Etkilediği' : 'Etkilendiği';
      else if (b.tur === 'ceviri') gk = b.kaynak === id ? 'Çevirmenleri' : 'Çevirdiği yazar';
      else if (b.tur === 'kurucu') gk = isOrg ? 'Kurucuları' : 'Kurucusu olduğu kurum';
      else if (b.tur === 'uyelik') gk = isOrg ? 'Üyeleri' : (o._t === 'kurum' && b.kaynak === id ? 'Üyesi olduğu kurum' : 'Üyeleri');
      else gk = REL[b.tur] ? REL[b.tur].ad : b.tur;
      const rk = ['kurucu', 'uyelik'].includes(b.tur) ? 'kurum' : b.tur;
      (g[gk] ||= {rk, items: []}).items.push({b, o});
    });
    const ord = ['Kopuş', 'İşbirliği', 'Etkilediği', 'Etkilendiği', 'Çevirmenleri', 'Çevirdiği yazar', 'Kurucusu olduğu kurum', 'Üyesi olduğu kurum', 'Kurucuları', 'Üyeleri'];
    return Object.keys(g).sort((a, b) => ord.indexOf(a) - ord.indexOf(b)).map(gk => {
      let {rk, items} = g[gk]; const c = (REL[rk] || {}).renk || '#999';
      items.sort((a, b) => (yOf(a.b.baslangic) || 9999) - (yOf(b.b.baslangic) || 9999) || a.o.ad.localeCompare(b.o.ad));
      items = mergeSame(items, e => e.o.id);
      return `<div class="eg-grp"><div class="gt" style="--c:${c}"><i></i>${esc(gk)} <em>${items.length}</em></div><div class="eg-chips">` +
        items.map(({b, o, yrs}) => `<div class="eg-chip" style="--c:${o._t === 'kurum' ? '#999' : ekolColor(o.id)}" onclick="egoGo('${esc(o.id)}')" title="${esc(b.not || '')}"><b>${esc(o.ad)}</b><small>${[yrs.join(', ') || 'yıl bilinmiyor', b.guven === 'tartismali' ? 'tartışmalı' : ''].filter(Boolean).join(' · ') || '&nbsp;'}</small></div>`).join('') + '</div></div>';
    }).join('');
  }

  // ---- Yaşam şeridi: yerler / ilişkiler / olaylar / metinler ayrı şeritlerde, altta onyıllık eksen; ayrıntı üstüne gelince kart olarak çıkar ----
  window.egoTip = e => {
    const w = e.currentTarget, c = w && w.querySelector('.eg-tip'); if (!c) return;
    const t = e.type === 'mouseleave' || !e.target.closest ? null : e.target.closest('[data-t]');
    if (!t || !t.isConnected) { c.hidden = true; return; }
    c.innerHTML = `<b>${esc(t.dataset.t)}</b><span>${esc(t.dataset.s)}</span>` + (t.dataset.h ? `<small>${esc(t.dataset.h)}</small>` : '');
    c.hidden = false;
    const wr = w.getBoundingClientRect(), tr = t.getBoundingClientRect(), cw = c.offsetWidth, ch = c.offsetHeight;
    const x = Math.max(0, Math.min(tr.left + tr.width / 2 - wr.left - cw / 2, wr.width - cw));
    const up = tr.top - wr.top - ch - 8, y = up >= -4 ? up : tr.bottom - wr.top + 8;
    c.style.left = x + 'px'; c.style.top = y + 'px';
  };
  function lifeStrip(id) {
    const k = byId[id], isOrg = k._t === 'kurum';
    const born = yOf(isOrg ? k.kurulus : k.dogum), died = yOf(isOrg ? k.kapanis : k.olum);
    const bonds = (adj[id] || []).filter(b => yOf(b.baslangic)).map(b => ({y: yOf(b.baslangic), b, o: byId[b.kaynak === id ? b.hedef : b.kaynak]}));
    const noYear = (adj[id] || []).length - bonds.length;
    const works = D.metinler.filter(m => m.yazarlar.includes(id) && yOf(m.yil)).map(m => ({y: yOf(m.yil), t: L(m, 'baslik')}));
    const evs = D.olaylar.filter(o => o.katilimcilar.includes(id) && yOf(o.tarih)).map(o => ({y: yOf(o.tarih), t: L(o, 'ad')}));
    const ys = [born, died, ...bonds.map(x => x.y), ...works.map(x => x.y), ...evs.map(x => x.y)].filter(Boolean);
    if (ys.length < 3) return '';
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (!died && born && y1 - born > 95) y1 = born + 95;
    y0 -= 1; y1 += 1;
    const LX = 66, X0 = LX + 8, X1 = W - 16, sx = y => X0 + (Math.min(Math.max(y, y0), y1) - y0) / (y1 - y0) * (X1 - X0);
    let bg = '', fg = '', yy = 4;
    const tp = (t, s, h) => ` data-t="${esc(t)}" data-s="${esc(s)}"${h ? ` data-h="${esc(h)}"` : ''}`;
    const lane = (name, h) => { bg += `<rect class="lb" x="0" y="${yy}" width="${W}" height="${h}" rx="4"/><text class="ln" x="8" y="${yy + h / 2 + 3.5}">${name}</text>`; };
    const pack = (arr, gap, cap) => { const last = []; arr.forEach(m => { let l = last.findIndex(e => m.px - e >= gap); if (l < 0) { l = last.length; last.push(-99); } last[l] = m.px; m.l = Math.min(l, cap - 1); }); return Math.min(Math.max(last.length, 1), cap); };
    // 1) yaşanılan yerler
    const ms = (k.merkezler || []).filter(m => !m.kisa);
    if (ms.length) {
      lane('Yerler', 24);
      ms.forEach((m, i) => {
        const a = yOf(m.baslangic) || (i === 0 ? born : null) || y0, b = yOf(m.bitis) || (ms[i + 1] && yOf(ms[i + 1].baslangic)) || died || y1;
        const x1 = sx(a), w = Math.max(sx(b) - x1, 3);
        fg += `<g class="mk"${tp(m.sehir, `${m.baslangic || a}–${m.bitis || ''}`.replace(/–$/, '–'))}><rect class="cb${i % 2}" x="${x1}" y="${yy + 3}" width="${w}" height="18" rx="4"/>${w > 44 ? `<text class="sl" x="${x1 + 7}" y="${yy + 15.5}">${esc(m.sehir.length > w / 6.4 ? m.sehir.slice(0, Math.max(2, Math.floor(w / 6.4) - 1)) + '…' : m.sehir)}</text>` : ''}</g>`;
      });
      yy += 27;
    }
    // 2) ilişkiler (renkli nokta, yıl başına; çakışanlar alt sıralara)
    const bs = bonds.sort((a, b) => a.y - b.y); bs.forEach(x => { x.px = sx(x.y); });
    if (bs.length) {
      const hb = pack(bs, 9, 8) * 10 + 10; lane('İlişkiler', hb);
      bs.forEach(x => {
        const rk = ['kurucu', 'uyelik'].includes(x.b.tur) ? 'kurum' : x.b.tur, c = (REL[rk] || {}).renk || '#999', cy = yy + 6 + x.l * 10;
        const lbl = LINE.includes(x.b.tur) ? (x.b.kaynak === id ? RIGHT : LEFT)[x.b.tur] : x.b.tur === 'etki' ? (x.b.kaynak === id ? 'etkilediği' : 'etkilendiği') : x.b.tur === 'ceviri' ? (x.b.kaynak === id ? 'çevirmeni' : 'çevirdiği yazar') : (REL[rk] || {ad: x.b.tur}).ad.toLowerCase();
        fg += `<g class="mk bd" onclick="egoGo('${esc(x.o.id)}')"${tp(x.o.ad, `${lbl} · ${x.y}`, 'Tıkla: sayfasına git')}><circle class="hit" cx="${x.px}" cy="${cy}" r="6"/><circle class="sh" cx="${x.px}" cy="${cy}" r="3.6" fill="${c}"/></g>`;
      });
      yy += hb + 3;
    }
    // 3) olaylar (baklava) ve 4) metinler (kare)
    [['Olaylar', evs, 'Olay', (x, cy) => `<path class="sh" d="M${x} ${cy - 4.5} l4.5 4.5 l-4.5 4.5 l-4.5 -4.5 Z" fill="#B0624A"/>`],
     ['Metinler', works, 'Metin', (x, cy) => `<rect class="sh" x="${x - 3.5}" y="${cy - 3.5}" width="7" height="7" fill="var(--ink)"/>`]].forEach(([nm, arr, tag, glyph]) => {
      if (!arr.length) return;
      arr.sort((a, b) => a.y - b.y).forEach(m => { m.px = sx(m.y); });
      const h = pack(arr, 10, 3) * 11 + 10; lane(nm, h);
      arr.forEach(m => { const cy = yy + 6 + m.l * 11; fg += `<g class="mk"${tp(m.t, `${tag} · ${m.y}`)}><rect class="hit" x="${m.px - 6}" y="${cy - 6}" width="12" height="12"/>${glyph(m.px, cy)}</g>`; });
      yy += h + 3;
    });
    // 5) onyıllık eksen (altta; çizgiler şeritlerin içinden geçer)
    const step = (y1 - y0) > 70 ? 10 : (y1 - y0) > 30 ? 5 : 2, ay = yy + 3;
    let ax = '', gl = '';
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
      gl += `<line class="gl" x1="${sx(y)}" x2="${sx(y)}" y1="4" y2="${ay}"/>`;
      ax += `<line x1="${sx(y)}" x2="${sx(y)}" y1="${ay}" y2="${ay + 4}" stroke="var(--line3)"/><text class="ya" x="${sx(y)}" y="${ay + 16}" text-anchor="middle">${y}</text>`;
    }
    ax = `<line x1="${X0}" x2="${X1}" y1="${ay}" y2="${ay}" stroke="var(--line3)"/>` + (born ? `<line class="lifeline" x1="${sx(born)}" x2="${sx(died || y1)}" y1="${ay}" y2="${ay}"/>` : '') + ax;
    [[born, isOrg ? 'Kuruluş' : 'Doğum'], [died, isOrg ? 'Kapanış' : 'Ölüm']].forEach(([y, t]) => { if (y) ax += `<g class="mk"${tp(t, String(y))}><circle class="hit" cx="${sx(y)}" cy="${ay}" r="7"/><circle class="sh" cx="${sx(y)}" cy="${ay}" r="4.5" fill="var(--ink)"/></g>`; });
    yy = ay + 22;
    const lgd = Object.entries(REL).filter(([rk]) => bonds.some(x => (['kurucu', 'uyelik'].includes(x.b.tur) ? 'kurum' : x.b.tur) === rk)).map(([, r]) => `<span style="--c:${r.renk}"><i></i>${r.ad}</span>`).join('');
    return `<details class="eg-sec eg-fold"${lifeOpen ? ' open' : ''} ontoggle="egoLife(this.open)"><summary>Yaşam şeridi <span>${y0 + 1}–${y1 - 1} · ${bonds.length + noYear} ilişki${evs.length ? ' · ' + evs.length + ' olay' : ''}${works.length ? ' · ' + works.length + ' metin' : ''}</span></summary><p class="eg-hint">Üstüne gelince ayrıntı görünür; ilişki noktasına tıklayınca o kişiye geçersin.</p><div class="eg-lifewrap" onmouseover="egoTip(event)" onmouseleave="egoTip(event)" onclick="egoTip(event)"><div class="eg-scroll"><svg id="egoLife" viewBox="0 0 ${W} ${yy}" xmlns="http://www.w3.org/2000/svg">${bg}${gl}${fg}${ax}</svg></div><div class="eg-tip" hidden></div></div>
      <div class="eg-lgd">${lgd}${noYear ? `<em>${noYear} bağın yılı yok, şeritte gösterilmez</em>` : ''}</div></details>`;
  }


  // ---- Çağdaşlar: aynı şehirde, kesişen yıllarda bulunanlar (merkezler verisinden; tanıştıkları anlamına gelmez) ----
  let cityIdx = null;
  function stayOf(k, m) {
    const b = yOf(k.dogum), d = yOf(k.olum), st = yOf(m.baslangic) || b;
    if (!st) return null;
    return [st, yOf(m.bitis) || d || Math.min(2026, (b || st) + 80)];
  }
  function contemporaries(id) {
    const me = byId[id]; if (!me || me._t === 'kurum' || !(me.merkezler || []).length) return '';
    const NOCITY = new Set(['uluslararası', 'Avrupa', 'Türkiye', 'Latin Amerika', 'ABD', 'İngiltere', 'Fransa', 'Almanya', 'Kanada', 'İtalya', 'Brezilya', 'Arjantin', 'İsviçre', 'Norveç', 'Japonya', 'Hindistan', 'Güney Afrika']);   // ülke düzeyinde etiket şehir sayılmaz (aynı şehirde sanılmasın)
    if (!cityIdx) {
      cityIdx = {};
      order.filter(k => k._t !== 'kurum').forEach(k => (k.merkezler || []).filter(m => !m.kisa && !NOCITY.has(m.sehir)).forEach(m => { const iv = stayOf(k, m); if (iv) (cityIdx[m.sehir] ||= []).push({id: k.id, iv}); }));
    }
    const linked = new Set((adj[id] || []).map(b => b.kaynak === id ? b.hedef : b.kaynak));
    const byCity = {};
    (me.merkezler || []).filter(m => !m.kisa && !NOCITY.has(m.sehir)).forEach(m => {
      const iv = stayOf(me, m); if (!iv) return;
      (cityIdx[m.sehir] || []).forEach(o => {
        if (o.id === id) return;
        const a = Math.max(iv[0], o.iv[0]), z = Math.min(iv[1], o.iv[1]);
        if (z - a < 3) return;
        const c = (byCity[m.sehir] ||= {}), prev = c[o.id];
        if (!prev || z - a > prev.n) c[o.id] = {id: o.id, a, z, n: z - a};
      });
    });
    const deg = i => (adj[i] || []).length;
    const sec = Object.entries(byCity).map(([city, c]) => {
      const arr = Object.values(c).sort((x, y) => y.n - x.n || deg(y.id) - deg(x.id));
      const chip = e => `<div class="eg-chip" style="--c:${ekolColor(e.id)}" onclick="egoGo('${esc(e.id)}')"><b>${esc(byId[e.id].ad)}</b><small>${e.a}–${e.z} · ${e.n} yıl${linked.has(e.id) ? ' · kayıtlı bağ var' : ''}</small></div>`;
      return {city, n: arr.length, html: `<div class="eg-grp"><div class="gt">${esc(city)} <em>${arr.length} kişi</em></div><div class="eg-chips">${arr.slice(0, 12).map(chip).join('')}</div>${arr.length > 12 ? `<details class="eg-more"><summary>${arr.length - 12} kişi daha</summary><div class="eg-chips">${arr.slice(12).map(chip).join('')}</div></details>` : ''}</div>`};
    }).sort((x, y) => y.n - x.n);
    if (!sec.length) return '';
    return `<div class="eg-sec"><h2>Çağdaşlar <span>aynı şehirde en az 3 yıl kesişen kişiler · merkez şehir kayıtlarına göre, tanıştıkları anlamına gelmez</span></h2>${sec.map(x => x.html).join('')}</div>`;
  }


  // ---- İki kuşaklı soy: hocanın hocası / öğrencinin öğrencisi (aracı kişi üzerinden) ----
  function twoGen(id) {
    const k = byId[id]; if (!k || k._t === 'kurum') return '';
    const {left, right} = lineage(id), direct = new Set([id, ...left.map(e => e.o.id), ...right.map(e => e.o.id)]);
    const collect = (arr, side) => {
      const out = {};
      arr.forEach(e => {
        if (e.o._t === 'kurum') return;
        const l2 = lineage(e.o.id)[side];
        l2.forEach(g => {
          if (direct.has(g.o.id) || g.o._t === 'kurum') return;
          const t = (out[g.o.id] ||= {o: g.o, via: [], tur: new Set()});
          if (!t.via.includes(e.o.ad)) t.via.push(e.o.ad); t.tur.add(g.b.tur);
        });
      });
      return Object.values(out).sort((a, b) => (yOf(a.o.dogum) || 9999) - (yOf(b.o.dogum) || 9999));
    };
    const up = collect(left, 'left'), down = collect(right, 'right');
    if (!up.length && !down.length) return '';
    const chip = (e, side) => `<div class="eg-chip" style="--c:${ekolColor(e.o.id)}" onclick="egoGo('${esc(e.o.id)}')" title="${esc(e.via.join(', '))} üzerinden"><b>${esc(e.o.ad)}</b><small>${esc(side === 'L' ? '' : '')}${esc(e.via.slice(0, 2).join(', ') + (e.via.length > 2 ? ' +' + (e.via.length - 2) : ''))} üzerinden</small></div>`;
    const grp = (T, arr, side) => !arr.length ? '' : `<div class="eg-grp"><div class="gt">${T} <em>${arr.length}</em></div><div class="eg-chips">${arr.slice(0, 12).map(e => chip(e, side)).join('')}</div>${arr.length > 12 ? `<details class="eg-more"><summary>${arr.length - 12} kişi daha</summary><div class="eg-chips">${arr.slice(12).map(e => chip(e, side)).join('')}</div></details>` : ''}</div>`;
    return `<div class="eg-sec"><h2>İki kuşak <span>hocanın hocası / öğrencinin öğrencisi · analist, hoca ve hekim bağlarından türetilir</span></h2>${grp('İki kuşak önce', up, 'L')}${grp('İki kuşak sonra', down, 'R')}</div>`;
  }

  // ---- Ekol sayfası: üyeler, doğum yılı dağılımı, diğer ekollerle bağlar, kurumlar (hepsi kayıtlardan türetilir) ----
  const ekolNames = () => Object.keys(typeof EKOL_RENK !== 'undefined' ? EKOL_RENK : {});
  function ekolPage(name) {
    const mem = order.filter(k => k._t !== 'kurum' && ekolOf(k.id) === name);
    const ids = new Set(mem.map(k => k.id)), deg = k => (adj[k.id] || []).length, col = EKOL_RENK[name] || '#999';
    const chip = k => `<div class="eg-chip" style="--c:${col}" onclick="egoGo('${esc(k.id)}')"><b>${esc(k.ad)}</b><small>${esc(span(k) || '')}${span(k) ? ' · ' : ''}${deg(k)} bağ</small></div>`;
    const births = mem.map(k => yOf(k.dogum)).filter(Boolean);
    const dec = {}; births.forEach(y => { const d = Math.floor(y / 10) * 10; dec[d] = (dec[d] || 0) + 1; });
    const dmin = births.length ? Math.floor(Math.min(...births) / 10) * 10 : 0, dmax = births.length ? Math.floor(Math.max(...births) / 10) * 10 : 0, mx = Math.max(1, ...Object.values(dec));
    let bars = '';
    for (let d = dmin; d <= dmax; d += 10) bars += `<div class="bc" title="${d}'lar doğumlu: ${dec[d] || 0} kişi"><i style="height:${Math.round((dec[d] || 0) / mx * 56)}px;background:${col}"></i><span>${d % 50 === 0 ? d : ''}</span></div>`;
    const ext = {}, seen = new Set(); let inner = 0;
    D.baglantilar.forEach(b => {
      if (!byId[b.kaynak] || !byId[b.hedef]) return;
      const a = ids.has(b.kaynak), z = ids.has(b.hedef); if (!a && !z) return;
      if (a && z) { inner++; return; }
      const o = a ? b.hedef : b.kaynak, oe = ekolOf(o); if (!oe || !REL[b.tur]) return;
      const t = LINE.includes(b.tur) ? 'soy' : b.tur === 'kopus' ? 'kopuş' : b.tur === 'etki' ? 'etki' : b.tur === 'ceviri' ? 'çeviri' : b.tur === 'isbirligi' ? 'işbirliği' : null; if (!t) return;
      const e = (ext[oe] ||= {n: 0, t: {}}); e.n++; e.t[t] = (e.t[t] || 0) + 1;
    });
    const extRows = Object.entries(ext).sort((a, b) => b[1].n - a[1].n).map(([en, e]) => `<div class="eg-row"><span><a class="eg-lnk" onclick="egoEkolN('${esc(en)}')"><i class="dot" style="background:${EKOL_RENK[en] || '#999'}"></i>${esc(en)}</a></span><span>${Object.entries(e.t).sort((a, b) => b[1] - a[1]).map(([t, n]) => n + ' ' + t).join(' · ')}</span></div>`).join('');
    const orgs = {};
    mem.forEach(k => (adj[k.id] || []).forEach(b => { if (!['kurucu', 'uyelik'].includes(b.tur)) return; const o = byId[b.kaynak === k.id ? b.hedef : b.kaynak]; if (o && o._t === 'kurum') ((orgs[o.id] ||= {o, ids: new Set()}).ids.add(k.id)); }));
    const orgRows = Object.values(orgs).sort((a, b) => b.ids.size - a.ids.size || a.o.ad.localeCompare(b.o.ad, 'tr')).slice(0, 12).map(x => `<div class="eg-row"><span><a class="eg-lnk" onclick="egoGo('${esc(x.o.id)}')">${esc(x.o.ad)}</a></span><span>${x.ids.size} üye</span></div>`).join('');
    const top = [...mem].sort((a, b) => deg(b) - deg(a) || a.ad.localeCompare(b.ad, 'tr')).slice(0, 8);
    const byBirth = [...mem].sort((a, b) => (yOf(a.dogum) || 9999) - (yOf(b.dogum) || 9999));
    let h = `<div class="wrap"><div class="eg-nav"><button onclick="egoGoBack()" title="Kişi sayfasına dön">‹</button><span><b>Ekol</b></span></div><div class="eg-head"><div class="eg-acts"><button class="eg-act" onclick="egoCopy(this)">🔗 Bağlantıyı kopyala</button></div><h1>${esc(name)}</h1><div class="life">${mem.length} kişi${births.length ? ' · doğum yılları ' + Math.min(...births) + '–' + Math.max(...births) : ''} · kendi içinde ${inner} bağ</div><p class="eg-note">Ekol ataması bu atlasa özgü bir gruplamadır (kurum üyeliği ve bağlantılardan türetildi; her kişi tek ekole bağlı). Kişilerin kendi okul tanımlarıyla birebir örtüşmeyebilir.</p></div>`;
    h += `<div class="eg-sec"><h2>Doğum yılı dağılımı <span>onar yıllık</span></h2><div class="eg-bars">${bars}</div></div>`;
    h += `<div class="eg-sec"><h2>En bağlantılı üyeler</h2><div class="eg-chips">${top.map(chip).join('')}</div></div>`;
    if (extRows) h += `<div class="eg-sec"><h2>Öteki ekollerle bağlar <span>soy (analiz, hocalık, tedavi), kopuş, etki, işbirliği · tıkla, o ekole git</span></h2>${extRows}</div>`;
    if (orgRows) h += `<div class="eg-sec"><h2>Kurumlar <span>üyelik ya da kuruculuk bağı olan en çok 12 kurum</span></h2>${orgRows}</div>`;
    h += `<div class="eg-sec"><h2>Tüm üyeler <span>doğum yılına göre</span></h2><div class="eg-chips">${byBirth.map(chip).join('')}</div></div></div>`;
    return h;
  }
  let lastKisi = null;
  function showEkol(name) {
    if (!name || !ekolNames().includes(name)) return;
    if (mode === 'kisi' && cur) lastKisi = cur;
    mode = 'ekol'; curEkol = name; paintTabs();
    document.getElementById('egoMain').innerHTML = ekolPage(name); document.getElementById('egoMain').scrollTop = 0;
    const u = new URL(location.href); u.searchParams.set('v', 'ego'); u.searchParams.set('e', name); u.searchParams.delete('k'); u.searchParams.delete('yol'); history.replaceState(null, '', u);
    renderList();
  }
  window.egoEkolN = showEkol;
  window.egoEkolI = i => showEkol(ekolNames()[i]);
  window.egoGoBack = () => go(lastKisi || cur || 'freud');

  function render() {
    const k = byId[cur], isOrg = k._t === 'kurum';
    const crumbs = hist.slice(Math.max(0, hpos - 3), hpos + 1).map((h, i, a) => i === a.length - 1 ? `<b>${esc(byId[h].ad)}</b>` : `<a onclick="egoStep(${i - a.length + 1})">${esc(byId[h].ad)}</a>`).join(' › ');
    const works = D.metinler.filter(m => m.yazarlar.includes(cur)), evs = D.olaylar.filter(o => o.katilimcilar.includes(cur));
    let h = `<div class="wrap"><div class="eg-nav"><button onclick="egoStep(-1)" ${hpos > 0 ? '' : 'disabled'} title="Geri">‹</button><button onclick="egoStep(1)" ${hpos < hist.length - 1 ? '' : 'disabled'} title="İleri">›</button><span>${crumbs}</span></div>`;
    h += `<div class="eg-head"><div class="eg-acts"><button class="eg-act" onclick="egoCopy(this)" title="Bu sayfanın bağlantısını kopyala">🔗 Bağlantıyı kopyala</button><button class="eg-act" onclick="egoPath('${esc(cur)}')" title="Bu kişiden başka bir kişiye giden en kısa zinciri bul">⤳ Yol bul</button><button class="eg-act" onclick="window.openDaire&&openDaire('${esc(cur)}')" title="Bu kişiyi radyal ağda aç">◎ Radyal ağ</button>${isOrg ? '' : `<button class="eg-act" onclick="window.openSoy&&openSoy('${esc(cur)}')" title="Bu kişiyi soy ağacında aç">⑂ Soy ağacı</button><a class="eg-act" href="${LANG === 'en' ? '../en/k/' : '../k/'}${encodeURIComponent(cur)}.html" title="${LANG === 'en' ? 'Static page for this record, to cite and share' : 'Bu kaydın atıf ve paylaşım için durağan sayfası'}">${LANG === 'en' ? '¶ Permanent page' : '¶ Kalıcı sayfa'}</a>`}</div>${isOrg ? '' : egoPor(k)}<h1>${esc(k.ad)}</h1><div class="life">${isOrg ? esc(k.sehir || '') + ' · ' + range(k.kurulus, k.kapanis) : `${esc(fmtTarih((k.dogum || '?').slice(0, 10)))} – ${esc(fmtTarih((k.olum || '').slice(0, 10)))}${k.dogumYeri ? ' · ' + esc(k.dogumYeri) : ''}${k.olumYeri ? ' → ' + esc(k.olumYeri) : ''}`}</div>`;
    if (k.rehber) { const re = LANG === 'en' && k.rehber_en; h += `<a class="eg-rh" href="${k.rehber_u ? esc(re ? k.rehber_u.replace(/index\.html$/, 'en/index.html') : k.rehber_u) : `rehber-${esc(k.rehber)}${re ? '.en' : ''}.html`}" title="${LANG === 'en' ? 'Detailed, page-referenced guide to this theorist' + (re ? '' : ' (Turkish)') : 'Bu kuramcının sayfa künyeli ayrıntılı rehberi'}">${LANG === 'en' ? (re ? 'In-depth guide →' : 'In-depth guide (Turkish) →') : 'Derin rehber →'}</a>`; }   // data/rehberler.json → asama49_rehber_bag.py
    if (ekolOf(cur)) h += `<a class="ek" href="?v=ego&e=${encodeURIComponent(ekolOf(cur))}${LANG === 'en' ? '&lang=en' : ''}" style="--c:${ekolColor(cur)}" onclick="egoEkolI(${ekolNames().indexOf(ekolOf(cur))});return false" title="Ekol sayfasını aç"><i></i>${esc(ekolOf(cur))} →</a>`;
    h += `<p>${esc(L(k, 'ozet'))}</p>` + (typeof katkiHTML === 'function' ? katkiHTML(k) : '');
    h += srcTags(k);
    if (k.ayrilis) h += `<span class="tag">IPA çizgisinden ayrılış: ${esc(k.ayrilis)}</span>`;
    h += '</div>';
    if (!isOrg) h += `<div class="eg-sec"><h2>Hoca – öğrenci çevresi <span>soldan sağa: kimden geldi → kime aktardı · ada tıkla, merkeze gelsin</span></h2>${svgOf(cur)}</div>`;
    if (!isOrg) h += twoGen(cur);
    h += lifeStrip(cur);
    const sb = sideBonds(cur);
    if (sb) h += `<div class="eg-sec"><h2>${isOrg ? 'Kurucular ve üyeler' : 'Diğer bağlar'}</h2>${sb}</div>`;
    else if (isOrg) h += '<div class="eg-sec"><div class="eg-empty">Bu kurum için kayıtlı üye ya da kurucu bağı yok.</div></div>';
    h += contemporaries(cur);
    if (works.length) h += '<div class="eg-sec"><h2>Metinler</h2>' + works.map(m => `<div class="eg-row"><span>${esc(L(m, 'baslik'))}${m.tur && MTUR[m.tur] ? ` <small class="eg-mt">${esc(MTUR[m.tur])}</small>` : ''}</span><span>${esc(m.yil)}</span></div>`).join('') + '</div>';
    if (evs.length) h += '<div class="eg-sec"><h2>Olaylar</h2>' + evs.map(o => `<div class="eg-row"><span>${esc(L(o, 'ad'))}</span><span>${esc(String(o.tarih).slice(0, 4))}</span></div>`).join('') + '</div>';
    h += `<div class="eg-sec"><h2>Kaynaklar</h2><div class="eg-src">${(k.kaynaklar || []).map(s => esc(kunye(s))).join('<br>')}${k.webKaynaklar ? ((k.kaynaklar && k.kaynaklar.length) ? '<br>' : '') + k.webKaynaklar.map(w => `<a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${esc(w.ad)}</a>`).join('<br>') : ''}</div>${egoIds(k)}</div></div>`;
    document.getElementById('egoMain').innerHTML = h;
  }


  // ---- Yol bulucu: iki kişi arasındaki en kısa ilişki zinciri (Dijkstra; soy bağları daha ucuz) ----
  const COST = {analiz:1, hocalik:1, supervizyon:1.1, aile:2, tedavi:1, isbirligi:1.3, kopus:1.5, etki:1.6, ceviri:1.8, kurucu:3, uyelik:3};
  const okEdge = b => pm === 'soy' ? LINE.includes(b.tur) : pm === 'kurum' ? true : !['kurucu', 'uyelik'].includes(b.tur);
  function shortest(a, z, banned) {
    const dist = {[a]: 0}, prev = {}, done = new Set(), open = new Set([a]);
    while (open.size) {
      let u = null; open.forEach(n => { if (u === null || dist[n] < dist[u]) u = n; });
      open.delete(u); if (u === z) break; done.add(u);
      (adj[u] || []).forEach(b => {
        if (!okEdge(b)) return;
        const v = b.kaynak === u ? b.hedef : b.kaynak;
        if (done.has(v) || (banned && banned.has(v))) return;
        const d = dist[u] + (COST[b.tur] || 2);
        if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = {u, b}; open.add(v); }
      });
    }
    if (dist[z] === undefined) return null;
    const steps = []; let n = z;
    while (n !== a) { const {u, b} = prev[n]; steps.unshift({from: u, to: n, b}); n = u; }
    return {steps, cost: dist[z]};
  }
  function findPaths(a, z) {
    const best = shortest(a, z); if (!best) return [];
    const seen = new Set([best.steps.map(x => x.to).join('>')]), out = [best];
    const mids = best.steps.slice(0, -1).map(x => x.to);
    mids.forEach(m => {
      const alt = shortest(a, z, new Set([m])); if (!alt) return;
      const sig = alt.steps.map(x => x.to).join('>');
      if (!seen.has(sig)) { seen.add(sig); out.push(alt); }
    });
    return [best, ...out.slice(1).sort((x, y) => x.cost - y.cost).slice(0, 2)];
  }
  function stepLabel(st) {
    const b = st.b, fwd = b.kaynak === st.from;
    if (LINE.includes(b.tur)) return (fwd ? RIGHT : LEFT)[b.tur];
    return {aile:'ailesinden', isbirligi:'işbirlikçisi', kopus:'kopuş yaşadığı', etki: fwd ? 'etkilediği' : 'etkilendiği', ceviri: fwd ? 'çevirmeni' : 'çevirdiği yazar',
      kurucu: fwd ? 'kurucusu olduğu kurum' : 'kurucusu', uyelik: fwd ? 'üyesi olduğu kurum' : 'üyesi'}[b.tur] || b.tur;
  }
  const personChip = id => { const o = byId[id]; return `<div class="eg-chip pn" style="--c:${o._t === 'kurum' ? '#999' : ekolColor(id)}" onclick="egoGo('${esc(id)}')"><b>${esc(o.ad)}</b><small>${esc(span(o))}</small></div>`; };
  function pathHtml(r, title) {
    const rk = t => ['kurucu', 'uyelik'].includes(t) ? 'kurum' : t;
    let h = `<div class="eg-sec"><h2>${title} <span>${r.steps.length} adım</span></h2><div class="eg-path">${personChip(r.steps[0].from)}`;
    r.steps.forEach(st => {
      const c = (REL[rk(st.b.tur)] || {}).renk || '#999', yr = st.b.baslangic ? range(st.b.baslangic, st.b.bitis) : '';
      h += `<div class="pc" style="--c:${c}" title="${esc(st.b.not || '')}"><span class="lb">${esc(stepLabel(st))}</span><span class="ln"></span><small>${esc(yr)}${st.b.guven === 'tartismali' ? ' · tartışmalı' : ''}</small></div>${personChip(st.to)}`;
    });
    return h + '</div></div>';
  }
  function renderPath() {
    const nm = id => id ? esc(byId[id].ad) : '';
    let h = `<div class="wrap"><div class="eg-head"><div class="eg-acts"><button class="eg-act" onclick="egoCopy(this)" title="Bu yolun bağlantısını kopyala">🔗 Bağlantıyı kopyala</button></div><h1>Yol bul</h1><p>İki kişi seç; aralarındaki en kısa hoca / analiz / işbirliği zincirini göstereyim. Soldaki listeden tıklayarak da seçebilirsin.</p></div>
      <div class="eg-form"><label>Başlangıç<input id="egoA" list="egoNames" value="${nm(pA)}" placeholder="Kişi adı…" autocomplete="off"></label><button id="egoSwap" title="Yer değiştir">⇄</button><label>Varış<input id="egoB" list="egoNames" value="${nm(pB)}" placeholder="Kişi adı…" autocomplete="off"></label>
      <label>Bağ türü<select id="egoPm"><option value="hepsi">Hepsi (kurumlar hariç)</option><option value="soy">Yalnız soy: analiz, hocalık, tedavi</option><option value="kurum">Kurumlar üzerinden de</option></select></label></div>`;
    if (pA && pB && pA === pB) h += '<div class="eg-empty">Başlangıç ve varış aynı kişi.</div>';
    else if (pA && pB) {
      const ps = findPaths(pA, pB);
      if (!ps.length) h += '<div class="eg-empty">Seçili bağ türleriyle bu iki kişi arasında yol bulunamadı. "Kurumlar üzerinden de" ya da "Hepsi" seçeneğini dene.</div>';
      else h += `<div class="eg-sec"><div class="eg-sum"><b>${esc(byId[pA].ad)}</b> ile <b>${esc(byId[pB].ad)}</b> arasında <b>${ps[0].steps.length}</b> adım var.</div></div>` + pathHtml(ps[0], 'En kısa yol') + ps.slice(1).map((r, i) => pathHtml(r, 'Alternatif ' + (i + 1))).join('');
    } else h += `<div class="eg-empty">${pA ? 'Şimdi varış kişisini seç.' : 'Başlangıç kişisini seç.'}</div>`;
    document.getElementById('egoMain').innerHTML = h + '</div>';
    { const u = new URL(location.href); u.searchParams.set('v', 'ego'); u.searchParams.delete('k'); pA && pB ? u.searchParams.set('yol', pA + ',' + pB) : u.searchParams.delete('yol'); history.replaceState(null, '', u); }
    const byName = v => { v = v.trim().toLocaleLowerCase('tr'); const m = order.find(k => k.ad.toLocaleLowerCase('tr') === v); return m ? m.id : null; };
    const A = document.getElementById('egoA'), B = document.getElementById('egoB');
    A.onfocus = () => slot = 'A'; B.onfocus = () => slot = 'B';
    A.onchange = () => { const id = byName(A.value); if (id) { pA = id; slot = 'B'; renderPath(); } };
    B.onchange = () => { const id = byName(B.value); if (id) { pB = id; renderPath(); } };
    document.getElementById('egoSwap').onclick = () => { [pA, pB] = [pB, pA]; renderPath(); };
    const sel = document.getElementById('egoPm'); sel.value = pm; sel.onchange = () => { pm = sel.value; renderPath(); };
  }
  function pick(id) { if (slot === 'A') { pA = id; slot = 'B'; } else { pB = id; } renderPath(); renderList(); }
  function paintTabs() {
    const k = document.getElementById('egoTabK'), y = document.getElementById('egoTabY'); if (!k) return;
    k.classList.toggle('on', mode === 'kisi'); y.classList.toggle('on', mode === 'yol');
  }
  // Portre (Aşama 43): Commons, özgür lisans; künye altta, tam yazar title'da. Görsel yoksa baş harf rozeti.
  function egoPor(k) {
    const p = k.portre;
    if (!p) { const b = (k.ad || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean); return `<div class="eg-por eg-ini" aria-hidden="true">${esc(((b[0] || '?')[0] + (b.length > 1 ? b[b.length - 1][0] : '')).toUpperCase())}</div>`; }
    const en = LANG === 'en', y = p.yazar || (en ? 'unknown author' : 'yazarı bilinmiyor');
    return `<figure class="eg-por"><img src="${esc(p.dosya)}" width="${p.w}" height="${p.h}" alt="${esc(k.ad)}" loading="lazy"><figcaption title="${esc(y + ' · ' + p.lisans + ' · Wikimedia Commons')}"><a href="${esc(p.kaynak)}" target="_blank" rel="noopener noreferrer">${esc(y)}</a> · ${p.lisans_url ? `<a href="${esc(p.lisans_url)}" target="_blank" rel="noopener noreferrer">${esc(p.lisans)}</a>` : esc(p.lisans)}</figcaption></figure>`;
  }
  // Dış kimlikler (Aşama 42): Wikidata, VIAF, GND
  function egoIds(k) {
    const L = [['wikidata', 'Wikidata', 'https://www.wikidata.org/wiki/'], ['viaf', 'VIAF', 'https://viaf.org/viaf/'], ['gnd', 'GND', 'https://d-nb.info/gnd/']]
      .filter(x => k[x[0]]).map(x => `${x[1]} <a href="${x[2]}${esc(k[x[0]])}" target="_blank" rel="noopener noreferrer">${esc(k[x[0]])}</a>`);
    return L.length ? `<div class="eg-src eg-ids">${LANG === 'en' ? 'Identifiers' : 'Kimlikler'}: ${L.join(' · ')}</div>` : '';
  }
  window.egoCopy = btn => {
    const done = () => { const t = btn.textContent; btn.textContent = '✓ Kopyalandı'; setTimeout(() => btn.textContent = t, 1600); };
    const u = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, () => { prompt('Bağlantı:', u); });
    else { const ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (_) { prompt('Bağlantı:', u); } ta.remove(); }
  };
  window.egoFilter = f => { ekolF = f; const s = document.getElementById('egoEkol'); if (s) s.value = f; renderList(); };   // ana sayfa 'Psikanalizin kadınları': ?v=ego&f=kadin
  window.egoPathAB = (a, b) => { mode = 'yol'; pA = a; pB = b; slot = 'A'; paintTabs(); renderPath(); renderList(); };   // ana sayfa rotaları: iki ucu birden ayarla
  window.egoPath = id => { mode = 'yol'; if (id && id !== pA) { pA = id; if (pB === id) pB = null; } slot = pB ? 'A' : 'B'; paintTabs(); renderPath(); renderList(); };

  function renderList() {
    const q = qStr.trim().toLocaleLowerCase('tr');
    const items = order.filter(k => (!q || k.ad.toLocaleLowerCase('tr').includes(q)) && (q || ekolF || k._t !== 'kurum') && (!ekolF || (ekolF === '__kurum' ? k._t === 'kurum' : ekolF === '__kadin' ? k.cinsiyet === 'kadin' : ekolF === '__erkek' ? k.cinsiyet === 'erkek' : ekolOf(k.id) === ekolF)));
    const deg = k => (adj[k.id] || []).length;
    items.sort(sortBy === 'ad' ? (a, b) => a.ad.localeCompare(b.ad, 'tr') : sortBy === 'yil' ? (a, b) => (yOf(a.dogum || a.kurulus) || 9999) - (yOf(b.dogum || b.kurulus) || 9999) : (a, b) => deg(b) - deg(a) || a.ad.localeCompare(b.ad, 'tr'));
    const lst = document.getElementById('egoList');
    lst.innerHTML = `<div class="cnt">${items.length} kayıt</div>` + items.map(k => `<div class="it${(mode === 'yol' ? (k.id === pA || k.id === pB) : mode === 'ekol' ? false : k.id === cur) ? ' on' : ''}" style="border-left-color:${k._t === 'kurum' ? '#bbb' : ekolColor(k.id)}" data-id="${esc(k.id)}"><span class="n">${esc(k.ad)}</span><span class="d">${sortBy === 'yil' ? (yOf(k.dogum || k.kurulus) || '') : deg(k)}</span></div>`).join('');
  }

  function setup() {
    build();
    const root = document.createElement('div'); root.id = 'ego';
    const ekols = (typeof EKOLLER !== 'undefined' ? EKOLLER : []).filter(e => e !== 'Kurumlar');
    root.innerHTML = `<aside id="egoSide"><div class="tools"><div class="tabs"><button id="egoTabK" class="on">Kişi</button><button id="egoTabY">Yol bul</button></div><input id="egoQ" type="search" aria-label="Kişi ara" placeholder="Kişi ya da kurum ara…" autocomplete="off" spellcheck="false"><div class="two"><select id="egoEkol"><option value="">Tüm ekoller</option>${ekols.map(e => `<option>${esc(e)}</option>`).join('')}<option value="__kurum">Yalnız kurumlar</option><option disabled>──────</option><option value="__kadin">Kadın analistler</option><option value="__erkek">Erkek analistler</option></select><select id="egoSort"><option value="deg">En bağlantılı</option><option value="ad">A–Z</option><option value="yil">Yıla göre</option></select></div></div><div id="egoList"></div></aside><main id="egoMain"></main><datalist id="egoNames">${order.map(k => `<option value="${esc(k.ad)}">`).join('')}</datalist>`;
    document.body.appendChild(root);
    const mb = document.createElement('button'); mb.id = 'egoMenu'; mb.textContent = '☰ Kişi listesi';   // yalnız dar ekranda görünür (ego.css)
    root.appendChild(mb);
    const paintMb = () => { mb.textContent = root.classList.contains('list') ? '✕ Kapat' : '☰ Kişi listesi'; };
    mb.onclick = () => { root.classList.toggle('list'); paintMb(); };
    closeList = () => { root.classList.remove('list'); paintMb(); };
    document.getElementById('egoTabK').onclick = () => { mode = 'kisi'; paintTabs(); if (cur) render(); renderList(); const u = new URL(location.href); u.searchParams.delete('e'); if (cur) u.searchParams.set('k', cur); history.replaceState(null, '', u); };
    document.getElementById('egoTabY').onclick = () => egoPath(pA || cur);
    const openNarrow = () => { if (!root.classList.contains('list') && matchMedia('(max-width:700px)').matches) { root.classList.add('list'); paintMb(); } };   // telefonda aramaya yazınca liste açılır
    document.getElementById('egoQ').oninput = e => { qStr = e.target.value; renderList(); openNarrow(); };
    document.getElementById('egoQ').onfocus = openNarrow;
    document.getElementById('egoEkol').onchange = e => { ekolF = e.target.value; renderList(); if (ekolNames().includes(ekolF)) showEkol(ekolF); };
    document.getElementById('egoSort').onchange = e => { sortBy = e.target.value; renderList(); };
    document.getElementById('egoList').onclick = e => { const it = e.target.closest('.it'); if (!it) return; if (mode === 'yol') { pick(it.dataset.id); if (pA && pB) closeList(); } else { go(it.dataset.id); closeList(); } };
    document.addEventListener('keydown', e => {
      if (!root.classList.contains('on') || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if ((e.altKey && e.key === 'ArrowLeft') || e.key === '[') step(-1);
      if ((e.altKey && e.key === 'ArrowRight') || e.key === ']') step(1);
    });
    const btn = document.createElement('button'); btn.id = 'vEgo'; btn.textContent = 'Kişi ağı';
    document.querySelector('.seg').prepend(btn);
    btn.onclick = () => view('ego');
    const _view = window.view;
    window.view = v => {
      const ego = v === 'ego';
      root.classList.toggle('on', ego);
      btn.classList.toggle('on', ego);
      if (ego) {
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        document.getElementById('vNet').classList.remove('on'); document.getElementById('vTl').classList.remove('on');
        if (!cur) { go(byId[Q0.get('k')] ? Q0.get('k') : 'freud'); if (Q0.get('e')) showEkol(Q0.get('e')); }
      } else { document.getElementById('card').style.display = ''; _view(v); }
    };
    if (Q0.get('v') === 'ego') {   // yalnız istenince kur: ana sayfada gizli Kişi ağı'nı Freud için kurmak açılışı 0,5 sn bloke ediyordu (inceleme C7)
      window.view('ego');
      const yy = (Q0.get('yol') || '').split(',');   // ?v=ego&yol=freud,lacan
      if (byId[yy[0]] && byId[yy[1]]) { pA = yy[0]; pB = yy[1]; window.egoPath(yy[0]); }
      if (Q0.get('f') === 'kadin') window.egoFilter('__kadin');
    }
  }
  const t = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length) { clearInterval(t); setup(); } }, 60);
})();
