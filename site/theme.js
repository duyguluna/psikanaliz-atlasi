// theme.js — görünüm değişiminde dairesel açılma (View Transitions API; desteklenmiyorsa ya da 'hareketi azalt' açıksa düz geçiş).
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.seg button');
    if (b) { const r = b.getBoundingClientRect(), s = document.documentElement.style; s.setProperty('--vx', (r.left + r.width / 2) + 'px'); s.setProperty('--vy', (r.top + r.height / 2) + 'px'); }
  }, true);
  // dar ekranda üst menü: seçili sekme görünür alana kayar, taşan kenar solar (theme.css .fl/.fr)
  const seg = document.querySelector('.seg');
  if (seg) {
    const fade = () => { const m = seg.scrollWidth - seg.clientWidth; seg.classList.toggle('fl', m > 1 && seg.scrollLeft > 2); seg.classList.toggle('fr', m > 1 && seg.scrollLeft < m - 2); };
    const center = () => { const b = seg.querySelector('button.on'); if (b && seg.scrollWidth > seg.clientWidth + 1) { const sr = seg.getBoundingClientRect(), br = b.getBoundingClientRect(); seg.scrollTo({left: seg.scrollLeft + br.left - sr.left - (sr.width - br.width) / 2, behavior: reduce ? 'auto' : 'smooth'}); } fade(); setTimeout(fade, 600); };
    new MutationObserver(ms => { if (ms.some(m => m.target !== seg)) center(); }).observe(seg, {subtree: true, childList: true, attributes: true, attributeFilter: ['class']});
    seg.addEventListener('scroll', fade, {passive: true}); seg.addEventListener('scrollend', fade); addEventListener('resize', center); addEventListener('load', center); if (document.fonts) document.fonts.ready.then(center);
  }
  let tries = 0;
  const iv = setInterval(() => {
    if (window.view && document.getElementById('vDaire') && document.getElementById('vEgo') && document.getElementById('vYil') && document.getElementById('vHome') && document.getElementById('vSoy')) { clearInterval(iv); wrap(); }
    else if (++tries > 300) clearInterval(iv);
  }, 100);
  // Sekmeler üç grupta: Kişi · Zaman · Mekân (araya ince ayırıcı)
  function order() {
    const seg = document.querySelector('.seg'); if (!seg) return;
    const G = [['vHome'], ['vEgo', 'vDaire', 'vSoy'], ['vNet', 'vYil', 'vTl'], ['vGoc'], ['vKav']];
    G.forEach((g, gi) => g.forEach((id, i) => { const b = document.getElementById(id); if (!b) return; b.classList.toggle('gs', gi > 0 && i === 0); seg.appendChild(b); }));
  }
  function wrap() {
    order();
    const v0 = window.view; let last = null, ilk = true;   // ilk: kullanıcı henüz dokunmadı (açılıştaki programatik görünüm değişimleri)
    ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { ilk = false; }, {once: true, capture: true}));
    window.view = function (v) {
      // ilk açılışta geçiş animasyonu yok: tüm sayfanın yakalanması açılışı ~1 sn bloke ediyordu (inceleme C7)
      if (ilk || reduce || !document.startViewTransition || v === last) { last = v; return v0(v); }
      last = v; let done = false;
      const run = () => { if (!done) { done = true; v0(v); } };
      setTimeout(run, 1200);                       // güvenlik: geçiş başlamazsa yine de değiştir
      try { document.startViewTransition(run); } catch (e) { run(); }
    };
  }
})();

// Ziyaret sayacı (GoatCounter, çerezsiz; localhost'ta saymaz). Sayfa yenilenmeden görünüm/kişi değişince
// adres replaceState ile güncellenir; yalnız v ve k değişince, 2 sn sonra tek sayım yapılır (kaydırıcı vb. sayılmaz).
(() => {
  const anahtar = () => { const q = new URLSearchParams(location.search); return location.pathname + '?v=' + (q.get('v') || 'home') + (q.get('k') ? '&k=' + q.get('k') : ''); };
  let son = anahtar(), zaman = 0;
  const rs = history.replaceState.bind(history);
  history.replaceState = function (...a) {
    rs(...a); clearTimeout(zaman);
    zaman = setTimeout(() => { const k = anahtar(); if (k !== son && window.goatcounter && window.goatcounter.count) { son = k; window.goatcounter.count({path: k}); } }, 2000);
  };
})();

// Sekme başlığı görünüme ve kişiye göre (ör. 'Melanie Klein · Psikanaliz Tarihi Atlası'); adres değiştikçe güncellenir.
(() => {
  const EN = typeof LANG !== 'undefined' && LANG === 'en';
  const SITE = EN ? 'Atlas of the History of Psychoanalysis' : 'Psikanaliz Tarihi Atlası';
  const VB = {net: 'vNet', tl: 'vTl', ego: 'vEgo', daire: 'vDaire', yil: 'vYil', goc: 'vGoc', soy: 'vSoy', kav: 'vKav'};
  const yaz = () => {
    const q = new URLSearchParams(location.search), v = q.get('v') || 'home', k = q.get('k');
    let ad = '';
    try { const r = k && typeof D !== 'undefined' && D && (D.kisiler.find(x => x.id === k) || D.kurumlar.find(x => x.id === k)); if (r) ad = r.ad; } catch (e) {}
    const b = VB[v] && document.getElementById(VB[v]), vad = b ? b.textContent.trim() : '';
    const t = ad ? ad + ' · ' + SITE : (vad && v !== 'home' ? vad + ' · ' + SITE : SITE);
    if (document.title !== t) document.title = t;
  };
  const rs = history.replaceState.bind(history);
  history.replaceState = function (...a) { const r = rs(...a); setTimeout(yaz, 0); return r; };
  addEventListener('popstate', yaz);
  let n = 0; const iv = setInterval(() => { if (typeof D !== 'undefined' && D || ++n > 100) { clearInterval(iv); yaz(); } }, 200);
})();
