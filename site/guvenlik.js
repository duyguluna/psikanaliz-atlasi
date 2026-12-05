/* guvenlik.js — en erken yüklenen betik (head). Bilerek ES5: eski Safari'de de çalışmalı.
   1) Veri gelene kadar "Yükleniyor…" göstergesi; app.js init sonunda window.atlasHazir() çağırır.
   2) Hazır olmadan betik hatası, söz reddi ya da veri hatası olursa sayfa boş kalmasın: iki dilli açıklama kutusu. */
(function () {
  var hazir = false, bitti = false;
  var en = false;
  try {
    var m = /[?&]lang=([a-z]+)/.exec(location.search);
    en = (m ? m[1] : (localStorage.getItem('atlasLang') || '')) === 'en';
  } catch (e) {}
  var css = '#atlasYuk{position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);z-index:9000;font:15px/1.4 system-ui,-apple-system,sans-serif;color:#655b51;letter-spacing:.02em;pointer-events:none}' +
    '#atlasYuk:before{content:"";display:inline-block;width:10px;height:10px;margin-right:9px;border-radius:50%;background:#94583c;vertical-align:-1px;animation:atlasNabiz 1.1s ease-in-out infinite alternate}' +
    '@keyframes atlasNabiz{from{opacity:.25}to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){#atlasYuk:before{animation:none}}' +
    '#atlasHata{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9001;max-width:520px;width:calc(100% - 32px);box-sizing:border-box;padding:22px 24px;background:#fffdf8;color:#2a2420;border:1px solid rgba(52,36,22,.15);border-radius:10px;box-shadow:0 8px 30px rgba(52,36,22,.12);font:15px/1.5 system-ui,-apple-system,sans-serif}' +
    '#atlasHata h2{font:600 18px/1.3 Georgia,serif;margin:0 0 8px}#atlasHata p{margin:0 0 10px}#atlasHata a{color:#94583c}#atlasHata .ikinci{color:#655b51;font-size:13.5px;border-top:1px solid rgba(52,36,22,.1);padding-top:10px;margin-top:12px}';
  var st = document.createElement('style'); st.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(st);

  function govde(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }
  function kaldir(id) { var e = document.getElementById(id); if (e && e.parentNode) e.parentNode.removeChild(e); }

  govde(function () {
    if (hazir || bitti) return;
    var d = document.createElement('div'); d.id = 'atlasYuk'; d.setAttribute('role', 'status');
    d.appendChild(document.createTextNode(en ? 'Loading…' : 'Yükleniyor…'));
    document.body.appendChild(d);
  });

  var TR = '<h2>Atlas bu tarayıcıda açılamadı</h2><p>Tarayıcınız eski olabilir ya da bağlantı kesilmiş olabilir. Sayfayı yenilemeyi deneyin. Veriyi doğrudan indirebilir ya da Yöntem sayfasını okuyabilirsiniz:</p>' +
    '<p><a href="../data/atlas.json">atlas.json</a> · <a href="../data/export/kisiler.csv">kisiler.csv</a> · <a href="yontem.html#veri">tüm CSV dosyaları</a> · <a href="yontem.html">Yöntem</a> · <a href="../k/">Kişi sayfaları</a></p>';
  var EN = '<h2>The atlas could not open in this browser</h2><p>Your browser may be out of date, or the connection may have dropped. Try reloading the page. You can download the data directly or read the Method page:</p>' +
    '<p><a href="../data/atlas.json">atlas.json</a> · <a href="../data/export/en/people.csv">people.csv</a> · <a href="yontem.en.html#veri">all CSV files</a> · <a href="yontem.en.html">Method</a> · <a href="../en/k/">Person pages</a></p>';

  function hata(neden) {
    if (hazir || bitti) return;
    bitti = true;
    govde(function () {
      kaldir('atlasYuk');
      var d = document.createElement('div'); d.id = 'atlasHata'; d.setAttribute('role', 'alert');
      d.innerHTML = (en ? EN : TR) + '<div class="ikinci" lang="' + (en ? 'tr' : 'en') + '">' + (en ? TR : EN).replace(/<h2>/, '<b>').replace(/<\/h2>/, '</b> ') + '</div>';
      document.body.appendChild(d);
      try { if (window.console) console.error('Atlas açılamadı:', neden); } catch (e) {}
    });
  }

  window.atlasHazir = function () { hazir = true; kaldir('atlasYuk'); };
  window.atlasHata = hata;
  window.onerror = function (msg, src, sat, sut, err) {
    /* yalnız sitenin kendi betiklerindeki hatalar sayılır (eklenti/sayaç hataları değil) */
    if (src && !/\/site\/|\/_gecici\//.test(src) && src !== location.href.split('#')[0]) return;
    hata(err || msg);
  };
  window.addEventListener('unhandledrejection', function (e) { hata(e && e.reason); });
  /* hiçbir şey olmazsa: 25 sn sonra hâlâ yükleniyorsa yumuşak uyarı (yavaş bağlantıda iş kesmez) */
  setTimeout(function () {
    var y = document.getElementById('atlasYuk');
    if (!hazir && !bitti && y) y.innerHTML = en ? 'Still loading… If nothing appears, see the <a href="yontem.en.html#veri" style="pointer-events:auto;color:#94583c">data download</a>.' : 'Hâlâ yükleniyor… Açılmazsa <a href="yontem.html#veri" style="pointer-events:auto;color:#94583c">veriyi indirebilirsiniz</a>.';
  }, 25000);
})();
