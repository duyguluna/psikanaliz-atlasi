// Rehberli anlatı çubuğu: ?anl=<anlatı>.<adım> varsa altta küçük bir kart (‹ önceki · sonraki ›, anlatıya dön, kapat).
// Veri site/anlatilar.json (scripts/anlatilar_yap.py üretir). Görünümler adresi değiştirse de 'anl' korunur.
(function () {
  var q = new URLSearchParams(location.search), v = (q.get('anl') || '').split('.');
  if (!v[0]) return;
  var EN = typeof LANG !== 'undefined' && LANG === 'en', n = parseInt(v[1], 10) || 1;
  var T = EN ? {geri: 'Previous step', ileri: 'Next step', don: 'All steps', kapat: 'Close the story bar', son: 'End of story'}
             : {geri: 'Önceki adım', ileri: 'Sonraki adım', don: 'Tüm adımlar', kapat: 'Anlatı çubuğunu kapat', son: 'Anlatının sonu'};
  var css = '#anlBar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:6px;max-width:min(560px,calc(100vw - 20px));' +
    'background:var(--card);color:var(--text2);border:1px solid var(--line3);border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.14);padding:6px 6px 6px 14px;font:13px/1.35 Inter,system-ui,sans-serif}' +
    '#anlBar .t{min-width:0;flex:1}#anlBar .t small{display:block;color:var(--muted);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#anlBar .t b{display:block;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#anlBar a,#anlBar button{flex:none;min-width:34px;height:34px;border-radius:8px;border:1px solid var(--faint);background:transparent;color:var(--accent);font:600 16px/32px Inter,sans-serif;text-align:center;text-decoration:none;cursor:pointer;padding:0 8px}' +
    '#anlBar a.dn{font-size:12.5px;font-weight:500}#anlBar [aria-disabled=true]{opacity:.35;pointer-events:none}#anlBar button{color:var(--muted)}' +
    '#anlBar a:hover,#anlBar button:hover{border-color:var(--accent)}#anlBar :focus-visible{outline:2px solid var(--accent);outline-offset:1px}' +
    'body:has(#vGoc.on) #anlBar{bottom:84px}' +
    '@media (max-width:520px){#anlBar{bottom:8px;padding-left:10px}#anlBar a.dn{display:none}}';
  fetch('anlatilar.json').then(function (r) { return r.json(); }).then(function (D) {
    var A = D[v[0]]; if (!A || n < 1 || n > A.a.length) return;
    var lang = EN ? 'en' : 'tr', sayfa = EN ? 'anlatilar.en.html' : 'anlatilar.html';
    var git = function (i) { return i < 1 || i > A.a.length ? '#' : 'index.html?' + A.a[i - 1].g + '&anl=' + v[0] + '.' + i + '&lang=' + lang; };
    var s = A.a[n - 1], st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bar = document.createElement('nav'); bar.id = 'anlBar'; bar.setAttribute('aria-label', EN ? A.ad_en : A.ad);
    var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
    bar.innerHTML = '<a href="' + git(n - 1) + '" title="' + T.geri + '" aria-label="' + T.geri + '"' + (n === 1 ? ' aria-disabled="true" tabindex="-1"' : '') + '>‹</a>' +
      '<div class="t"><small>' + esc(EN ? A.ad_en : A.ad) + ' · ' + n + '/' + A.a.length + '</small><b>' + esc(EN ? s.b_en : s.b) + '</b></div>' +
      '<a class="dn" href="' + sayfa + '#' + v[0] + '-' + n + '">' + T.don + '</a>' +
      '<a href="' + (n < A.a.length ? git(n + 1) : sayfa + '#' + v[0]) + '" title="' + (n < A.a.length ? T.ileri : T.son) + '" aria-label="' + (n < A.a.length ? T.ileri : T.son) + '">' + (n < A.a.length ? '›' : '✓') + '</a>' +
      '<button type="button" title="' + T.kapat + '" aria-label="' + T.kapat + '">×</button>';
    bar.querySelector('button').onclick = function () {
      bar.remove(); var u = new URL(location.href); u.searchParams.delete('anl'); history.replaceState(null, '', u);
    };
    document.body.appendChild(bar);
  }).catch(function () {});
})();
