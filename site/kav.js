// Kavramlar görünümü (kav.js, 2026-12-05): kişilerin katkı kayıtlarındaki kavram etiketlerinden türetilir (asama41_kavram.py → atlas.json 'kavramlar', 'kavram_aileleri').
// Adres: ?v=kav (genel bakış) · ?v=kav&c=<kavram-id>. Yeni veri yazılmaz; kavrama yıl ya da eser eklenmez, yalnız atlasta kayıtlı metinler bağlanır.
(() => {
  const Q0 = new URL(location.href).searchParams;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const EN = typeof LANG !== 'undefined' && LANG === 'en';
  const TUR = {kavram: 'Kavram', klinik: 'Klinik tablo', alan: 'Alan ve konu'};
  const yr = s => (/^\d{4}/.exec(String(s || '')) || [''])[0];
  const life = k => `${yr(k.dogum) || '?'}–${yr(k.olum)}`;
  const col = id => (typeof EKOL_RENK !== 'undefined' && EKOL_RENK[EKOL[id]]) || 'var(--line3)';
  let K = [], KI = {}, AI = {}, root, cur = null, filt = 'hepsi', mode = 'az', q = '';
  const ad = c => EN ? c.ad_en : c.ad;
  const key = s => s.toLocaleLowerCase(EN ? 'en' : 'tr');
  const sk = c => ad(c).replace(/^['‘’"]+/, '');
  const cmp = (a, b) => sk(a).localeCompare(sk(b), EN ? 'en' : 'tr', {sensitivity: 'base'});

  function syncUrl() {
    const u = new URL(location.href); u.searchParams.set('v', 'kav');
    cur ? u.searchParams.set('c', cur) : u.searchParams.delete('c');
    ['k', 'k2', 'e', 'yol', 't', 'y', 'm', 'z', 'd', 'b'].forEach(p => u.searchParams.delete(p)); history.replaceState(null, '', u);
  }
  const chip = c => `<a class="kv-c t-${c.tur}" data-c="${c.id}" href="?v=kav&c=${c.id}">${esc(ad(c))}<i>${c.kisiler.length > 1 ? c.kisiler.length : ''}</i></a>`;

  function renderList() {
    const t = key(q.trim());
    const vis = K.filter(c => (filt === 'hepsi' || c.tur === filt) && (!t || key(c.ad).includes(t) || key(c.ad_en).includes(t)));
    let h = '';
    if (mode === 'aile' && !t) {
      const fam = (typeof D !== 'undefined' && D.kavram_aileleri) || [];
      fam.forEach(f => { const cs = f.kavramlar.map(i => KI[i]).filter(c => vis.includes(c)); if (cs.length) h += `<div class="kv-g">${esc(EN ? f.ad_en : f.ad)} <i>${cs.length}</i></div>` + cs.sort(cmp).map(row).join(''); });
      const yok = vis.filter(c => !c.aileler.length).sort(cmp);
      if (yok.length) h += `<div class="kv-g">Ailesiz <i>${yok.length}</i></div>` + yok.map(row).join('');
    } else {
      let last = '';
      vis.slice().sort(cmp).forEach(c => { const l = sk(c).charAt(0).toLocaleUpperCase(EN ? 'en' : 'tr'); if (l !== last && !t) { h += `<div class="kv-g">${esc(l)}</div>`; last = l; } h += row(c); });
    }
    root.querySelector('#kvList').innerHTML = `<div class="kv-n">${vis.length} kayıt</div>` + (h || '<div class="kv-n">Sonuç yok</div>');
  }
  const row = c => `<a class="kv-it${c.id === cur ? ' on' : ''}" data-c="${c.id}" href="?v=kav&c=${c.id}"><span class="n">${esc(ad(c))}</span><span class="d">${c.kisiler.length}</span></a>`;

  function overview() {
    const fam = (D.kavram_aileleri || []).slice().sort((a, b) => b.kavramlar.length - a.kavramlar.length);
    const n = t => K.filter(c => c.tur === t).length;
    const top = K.filter(c => c.kisiler.length > 1).sort((a, b) => b.kisiler.length - a.kisiler.length || cmp(a, b));
    return `<div class="kv-hd"><span class="kv-k">Kavramlar</span><h2>Kim hangi kavramı getirdi</h2>
      <p>Atlastaki ${K.length} kavram, klinik tablo ve çalışma alanı; her biri, kişilerin katkı kayıtlarında adı geçen etiketlerden derlendi (${n('kavram')} kavram, ${n('klinik')} klinik tablo, ${n('alan')} alan ve konu). Bir kavrama tıklayınca onunla anılan kişiler, atlasta kayıtlı ilgili metinler ve aynı ailedeki kavramlar açılır.</p></div>
      <h3>Birden çok kişiyle anılanlar</h3><div class="kv-cs">${top.map(chip).join('')}</div>
      <h3>Kavram aileleri</h3><div class="kv-fam">${fam.map(f => `<div class="kv-f"><b>${esc(EN ? f.ad_en : f.ad)}</b><span>${f.kavramlar.length} kayıt</span><div class="kv-cs">${f.kavramlar.map(i => KI[i]).sort(cmp).map(chip).join('')}</div></div>`).join('')}</div>
      ${note()}`;
  }
  const note = () => `<p class="kv-not">Etiketler kişilerin katkı kayıtlarından gelir; kaynağı her kişinin kartındaki katkı kaynağıdır (çoğunlukla IDP). Eşanlamlı etiketlerin birleştirilmesi, kavram / klinik tablo / alan ayrımı ve kavram aileleri bu atlasa özgü bir gruplamadır. Bir kavramın yalnız birkaç kişiyle anılması, kavramı yalnız onların kullandığı anlamına gelmez: atlas, kişinin en çok anıldığı katkıları kaydeder.</p>`;

  function detail(c) {
    const P = c.kisiler.map(i => byId[i]).filter(Boolean);
    const M = c.metinler.map(i => D.metinler.find(m => m.id === i)).filter(Boolean).sort((a, b) => String(a.yil).localeCompare(String(b.yil)));
    const fam = (D.kavram_aileleri || []).filter(f => c.aileler.includes(f.id));
    const diger = {}; P.forEach(k => K.forEach(o => { if (o.id !== c.id && o.kisiler.includes(k.id)) diger[o.id] = 1; }));
    const alt = EN ? c.ad : c.ad_en;
    let h = `<div class="kv-hd"><span class="kv-k">${TUR[c.tur]}</span><h2>${esc(ad(c))}</h2>${alt && alt !== ad(c) ? `<div class="kv-alt" lang="${EN ? 'tr' : 'en'}">${esc(alt)}</div>` : ''}
      ${fam.length ? `<div class="kv-fl">${fam.map(f => `<span>${esc(EN ? f.ad_en : f.ad)}</span>`).join('')}</div>` : ''}</div>`;
    // derin rehber bağı (asama49_rehber_bag.py ← data/rehber_kavram.json): rehber sayfası #k-3-5 çapasını destekler
    (c.rehber || []).forEach(r => { const p = byId[r.r] || {ad: r.r}; h += `<a class="kv-rh" href="${r.u ? esc(EN && r.en ? r.u.replace(/^(rehber\/[^/]+\/)/, '$1en/') : r.u) : `rehber-${esc(r.r)}${EN && r.en ? '.en' : ''}.html#k-${esc(r.m.replace('.', '-'))}`}">${EN ? `In depth in the ${esc(p.ad)} guide${r.en ? '' : ' (Turkish)'}: ${esc(r.m)}` : `${esc(r.e)} ayrıntılı: ${esc(r.m)}`}${(EN && r.b_en) || r.b ? ' ' + esc((EN && r.b_en) || r.b) : ''} →</a>`; });
    h += `<h3>Kişiler <i>${P.length}</i></h3><div class="kv-ps">${P.map(k => `<a class="kv-p" data-k="${esc(k.id)}" href="?v=ego&k=${encodeURIComponent(k.id)}" style="border-left-color:${col(k.id)}"><span class="n">${esc(k.ad)}</span><span class="d">${life(k)}</span>${k.katki ? `<span class="s">${esc(k.katki)}</span>` : ''}</a>`).join('')}</div>`;
    if (M.length) h += `<h3>Atlastaki metinler <i>${M.length}</i></h3>` + M.map(m => `<div class="kv-m"><span class="y">${esc(m.yil)}</span><span><b>${esc(m.baslik)}</b> <em>${esc(m.yazarlar.map(a => (byId[a] || {ad: a}).ad).join(', '))}</em></span></div>`).join('');
    fam.forEach(f => { const cs = f.kavramlar.filter(i => i !== c.id).map(i => KI[i]).sort(cmp); if (cs.length) h += `<h3>Aynı aileden: ${esc(EN ? f.ad_en : f.ad)}</h3><div class="kv-cs">${cs.map(chip).join('')}</div>`; });
    const dg = Object.keys(diger).map(i => KI[i]).sort(cmp);
    if (dg.length) h += `<h3>Bu kişilerle anılan diğer kavramlar</h3><div class="kv-cs">${dg.map(chip).join('')}</div>`;
    return h + note();
  }

  function show(id) {
    cur = id && KI[id] ? id : null;
    const m = root.querySelector('#kvMain'); m.innerHTML = cur ? detail(KI[cur]) : overview(); m.scrollTop = 0;
    root.querySelectorAll('#kvList .kv-it').forEach(a => a.classList.toggle('on', a.dataset.c === cur));
    if (root.classList.contains('on')) syncUrl();
  }
  window.kavGo = id => { window.view('kav'); show(id); };

  function setup() {
    K = D.kavramlar || []; if (!K.length) return;
    K.forEach(c => { KI[c.id] = c; });
    root = document.createElement('div'); root.id = 'kav';
    root.innerHTML = `<aside class="kv-side"><input id="kvQ" type="search" placeholder="Kavram ara…" aria-label="Kavram ara" autocomplete="off" spellcheck="false">
      <div class="kv-seg" role="group" aria-label="Sıralama"><button data-m="az" class="on">A–Z</button><button data-m="aile">Ailelere göre</button></div>
      <div class="kv-tf" role="group" aria-label="Tür">${[['hepsi', 'Tümü'], ['kavram', 'Kavram'], ['klinik', 'Klinik tablo'], ['alan', 'Alan ve konu']].map(([k, t]) => `<button data-f="${k}"${k === 'hepsi' ? ' class="on"' : ''}>${t}</button>`).join('')}</div>
      <div id="kvList"></div></aside><main id="kvMain"></main>`;
    document.body.appendChild(root);
    root.querySelector('#kvQ').oninput = e => { q = e.target.value; renderList(); };
    root.querySelector('#kvQ').onkeydown = e => { if (e.key === 'Enter') { const a = root.querySelector('#kvList .kv-it'); if (a) show(a.dataset.c); } };
    root.querySelectorAll('.kv-seg button').forEach(b => b.onclick = () => { mode = b.dataset.m; root.querySelectorAll('.kv-seg button').forEach(x => x.classList.toggle('on', x === b)); renderList(); });
    root.querySelectorAll('.kv-tf button').forEach(b => b.onclick = () => { filt = b.dataset.f; root.querySelectorAll('.kv-tf button').forEach(x => x.classList.toggle('on', x === b)); renderList(); });
    root.addEventListener('click', e => {
      const c = e.target.closest('[data-c]'), p = e.target.closest('[data-k]');
      if (c && !e.metaKey && !e.ctrlKey) { e.preventDefault(); show(c.dataset.c); }
      else if (p && !e.metaKey && !e.ctrlKey && window.egoGo) { e.preventDefault(); window.view('ego'); window.egoGo(p.dataset.k); }
    });
    const btn = document.createElement('button'); btn.id = 'vKav'; btn.textContent = 'Kavramlar'; btn.title = 'Kavramlar ve onlarla anılan kişiler';
    document.querySelector('.seg').appendChild(btn); btn.onclick = () => window.view('kav');
    const _view = window.view;
    window.view = v => {
      const on = v === 'kav';
      root.classList.toggle('on', on); btn.classList.toggle('on', on);
      if (on) {
        _view('kav');
        ['cy', 'chips', 'yearsBar', 'legend', 'searchBox', 'timeline', 'card', 'bandNav', 'zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        document.querySelectorAll('.seg button').forEach(b => { if (b !== btn) b.classList.remove('on'); });
        if (!root.querySelector('#kvMain').innerHTML) show(cur);
        syncUrl();
      } else _view(v);
    };
    renderList();
    cur = KI[Q0.get('c')] ? Q0.get('c') : null;
    if (Q0.get('v') === 'kav') { window.view('kav'); show(cur); }
  }
  const iv = setInterval(() => { if (typeof D !== 'undefined' && D && typeof byId !== 'undefined' && Object.keys(byId).length && document.getElementById('vHome') && document.getElementById('vGoc')) { clearInterval(iv); setup(); } }, 80);
})();
