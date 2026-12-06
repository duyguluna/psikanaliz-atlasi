// İngilizce yüzey: ?lang=en. Türkçe varsayılan. Arayüz metinleri burada; veri metinleri için *_en alanları (yoksa Türkçe gösterilir).
const LANG = (() => { const q = new URLSearchParams(location.search).get('lang'); let l = q || ''; try { if (q) localStorage.setItem('atlasLang', q); else l = localStorage.getItem('atlasLang') || ''; } catch (e) {} return l === 'en' ? 'en' : 'tr'; })();
// İngilizce kipte adres değişimlerinde lang=en korunur (görünümler history ile ?v=… yazar)
if (LANG === 'en') ['pushState', 'replaceState'].forEach(f => { const o = history[f].bind(history); history[f] = (st, t, u) => { if (typeof u === 'string' && !/[?&]lang=/.test(u)) { const [p, h] = u.split('#'); u = p + (p.includes('?') ? '&' : '?') + 'lang=en' + (h !== undefined ? '#' + h : ''); } return o(st, t, u); }; });
function langToggle() {
  const u = new URL(location.href); u.searchParams.set('lang', LANG === 'en' ? 'tr' : 'en');
  try { localStorage.setItem('atlasLang', LANG === 'en' ? 'tr' : 'en'); } catch (e) {}
  location.href = u.pathname.replace(/yontem(\.en)?\.html$/, LANG === 'en' ? 'yontem.html' : 'yontem.en.html') + u.search + u.hash;
}
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.toplinks'); if (!nav) return;
  const a = document.createElement('a'); a.href = '#'; a.className = 'langsw'; a.lang = LANG === 'en' ? 'tr' : 'en';
  a.textContent = LANG === 'en' ? 'Türkçe' : 'English'; a.title = LANG === 'en' ? 'Türkçe sürüm' : 'English version';
  a.onclick = e => { e.preventDefault(); langToggle(); }; nav.appendChild(a);
});
const EN = {
  // arayüz
  'Psikanaliz Tarihi Atlası':'Atlas of the History of Psychoanalysis', 'Ağ':'Network', 'Zaman çizelgesi':'Timeline',
  'yılına kadar':'up to', 'Nasıl okunur?':'How to read', 'Harita':'Map', 'Ülke şeritleri':'Country lanes', 'Kronoloji':'Chronology', 'Çizgiler':'Lines', 'Çizgi biçimi':'Line style', 'Noktalar':'Dots',
  'Düz':'Solid', 'Kaynaklarda kesin':'Certain in the sources', 'Noktalı':'Dotted', 'Tartışmalı: kaynaklar çelişiyor ya da tanım belirsiz':'Disputed: sources conflict or the definition is unclear',
  'Ok':'Arrow', 'Yön: analist → analizan, hoca → öğrenci':'Direction: analyst → analysand, teacher → student',
  'Dolu nokta':'Filled dot', 'Yaşam tarihleri kaynakla doğrulandı':'Life dates verified against sources', 'İçi boş nokta':'Hollow dot',
  'Kayıt henüz doğrulanmadı (taslak)':'Record not yet verified (draft)', 'Çentik':'Tick', 'Ölüm':'Death',
  'Taslak · doğrulanacak':'Draft · to be verified', 'Tartışmalı':'Disputed', 'Bağlantılar':'Connections', 'Metinler':'Texts',
  'Olaylar':'Events', 'Kaynaklar':'Sources', 'Olay':'Event', 'Metin':'Text', 'Kuruluş':'Founding', 'Tümü':'All',
  // ilişki türleri
  'Analiz':'Analysis', 'Hocalık':'Teaching', 'İşbirliği':'Collaboration', 'Kopuş':'Break', 'Tedavi':'Treatment', 'Kurumlar':'Institutions',
  'Biri diğerini analiz etti (eğitim analizi dahil)':'One analysed the other (incl. training analysis)',
  'Hoca, şef ya da asistanlık ilişkisi':'Teacher, chief or assistant relationship',
  'Ortak çalışma, uzun süreli yazışma (başladığı yılda çizilir)':'Joint work, long correspondence (drawn at the starting year)',
  'Kuramsal ya da kurumsal ayrılık (gerçekleştiği yılda çizilir)':'Theoretical or institutional split (drawn in the year it happened)',
  'Hekim–hasta ilişkisi (eğitim amacı yok)':'Doctor–patient relationship (no training purpose)',
  'Kurumlar da çizgi olur; üyelik ve kuruculuk dikey bağlantıyla gösterilir':'Institutions are lines too; membership and founding are vertical links',
  'analiz etti':'analysed', 'analisti':'analyst', 'hocası':'teacher of', 'öğrencisi':'student of', 'tedavi etti':'treated', 'hekimi':'physician',
  'yıl bilinmiyor':'year unknown', 'Türkiye’deki çağdaş analistlerin bir kısmı, haklarında yeterli kaynak bulunamadığı için henüz atlasta yok; liste uzman okumasıyla genişletilecek.':'Some contemporary analysts in Türkiye are not yet in the atlas because sufficient sources could not be found; the list will be expanded through expert review.',
  'yıl bilinmiyor (tartışmalı)':'year unknown (disputed)', 'yıl bilinmiyor · tartışmalı':'year unknown · disputed', 'Katkı özeti henüz yazılmadı.':'No contribution summary has been written yet.',
  'kurucu':'founder', 'üye':'member', 'işbirliği':'collaboration', 'kopuş':'break', 'IPA çizgisinden ayrılış':'Left the IPA line',
  // ülkeler ve şehirler
  'Fransa':'France', 'Avusturya':'Austria', 'İsviçre':'Switzerland', 'Almanya':'Germany', 'Macaristan':'Hungary', 'İngiltere':'Britain',
  'Rusya':'Russia', 'ABD':'USA', 'Uluslararası':'International', 'Diğer':'Other', 'Viyana':'Vienna', 'Zürih':'Zurich', 'Cenevre':'Geneva',
  'Münih':'Munich', 'Budapeşte':'Budapest', 'Londra':'London', 'Moskova':'Moscow', 'Lahey':'The Hague', 'Prag':'Prague', 'Roma':'Rome',
};
const T = s => (LANG === 'en' && (EN[s] || trStr(s))) || s;
// Tarih gösterimi: İngilizce kipte 'YYYY-MM-DD' → '6 May 1856', 'YYYY-MM' → 'May 1856'; Türkçe kipte olduğu gibi
const AYLAR = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmtTarih = s => { if (LANG !== 'en' || !s) return s || ''; const m = String(s).match(/^(~?)(\d{4})-(\d\d)(?:-(\d\d))?$/); if (!m) return s; const ay = AYLAR[+m[3] - 1]; if (!ay) return s; return m[1] + (m[4] ? (+m[4]) + ' ' : '') + ay + ' ' + m[2]; };
const L = (o, f) => (LANG === 'en' && o && o[f + '_en']) || (o && o[f]) || '';

// Statik HTML ve görünümlerin DOM'a yazdığı metinler. Sıra: (1) tam eşleşme EN, (2) sayılar '#' yapılınca ENP
// (sayılar sırayla geri konur), (3) RX düzenli ifade kuralları, (4) "etiket · ..." / "etiket: ..." öneki.
// Metinler data/en/ui.json'dan gelir (EN/ENP/RX); i18n.js yüklenince eşzamanlı okunur.
let ENP = {}, RX = [];
if (LANG === 'en') try {
  const x = new XMLHttpRequest(); x.open('GET', '../data/en/ui.json', false); x.send();
  if (x.status === 200) { const u = JSON.parse(x.responseText); Object.assign(EN, u.EN || {}); ENP = u.ENP || {}; RX = (u.RX || []).map(([a, b]) => [new RegExp(a), b]); }
} catch (e) {}
function trStr(s) {
  if (EN[s]) return EN[s];
  const nums = s.match(/\d+/g);
  if (nums) { const k = s.replace(/\d+/g, '#'); if (ENP[k]) { let i = 0; return ENP[k].replace(/#/g, () => nums[i++] ?? '#').replace(/(^|[^\d.,])1 people\b/g, '$11 person'); } }   // tekil: '1 person'
  for (const [re, to] of RX) if (re.test(s)) return s.replace(re, (...m) => to.replace(/\$(\d)/g, (_, i) => { const v = m[+i] || ''; return EN[v] || trStr2(v); }));
  const m = s.match(/^(.+?)( · |: | → )(.*)$/);
  if (m && (EN[m[1]] || EN[m[3]])) return (EN[m[1]] || m[1]) + m[2] + (EN[m[3]] || trStr2(m[3]));
  return null;
}
function trStr2(v) { return (v && v.length < 200 && trStr(v)) || v; }
function trNode(n) {
  const raw = n.nodeValue, s = raw.trim();
  if (!s || s.length > 400) return;
  const t = trStr(s); if (t && t !== s) n.nodeValue = raw.replace(s, t);
}
const ATT = ['title', 'placeholder', 'aria-label', 'alt'];
function trAttr(el) {
  if (el.tagName === 'A' && /^(yontem|hakkinda|anlatilar|rehberler)\.html/.test(el.getAttribute('href') || '')) el.setAttribute('href', el.getAttribute('href').replace(/^(yontem|hakkinda|anlatilar|rehberler)\.html/, '$1.en.html'));
  for (const a of ATT) { const v = el.getAttribute && el.getAttribute(a); if (v) { const t = trStr(v.trim()); if (t && t !== v) el.setAttribute(a, t); } }
}
function trTree(root) {
  if (root.nodeType === 1) { trAttr(root); root.querySelectorAll('[title],[placeholder],[aria-label],[alt],a[href^="yontem"],a[href^="hakkinda"],a[href^="anlatilar"],a[href^="rehberler"]').forEach(trAttr); }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) trNode(n);
}
if (LANG === 'en') {
  document.documentElement.lang = 'en';
  document.addEventListener('DOMContentLoaded', () => {
    document.title = EN[document.title] || document.title;
    const md = document.querySelector('meta[name="description"]'); if (md) md.content = 'People, institutions, texts and connections in the history of psychoanalysis, 1880–2026: a sourced data atlas with its limits stated.';
    document.querySelectorAll('a[href^="yontem.html"],a[href^="hakkinda.html"],a[href^="anlatilar.html"],a[href^="rehberler.html"]').forEach(a => a.setAttribute('href', a.getAttribute('href').replace(/^(yontem|hakkinda|anlatilar|rehberler)\.html/, '$1.en.html')));
    trTree(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') trNode(m.target);
      else if (m.type === 'attributes') trAttr(m.target);
      else m.addedNodes.forEach(x => x.nodeType === 3 ? trNode(x) : x.nodeType === 1 && trTree(x));
    })).observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT.concat('href')});
  });
}

// Veri: İngilizce kipte görünen metin alanlarını *_en karşılıklarıyla değiştir (anahtar alanlar — id, sehir, tur — değişmez; şehir adları ekranda EN sözlüğüyle çevrilir).
function enVeri(D) {
  if (LANG !== 'en') return;
  const sw = (r, f) => { if (r[f + '_en']) { r[f + '_tr'] = r[f]; r[f] = r[f + '_en']; } };
  D.kisiler.forEach(k => { ['ad', 'ozet', 'katki', 'not', 'dogumYeri', 'olumYeri', 'roller', 'kavramlar'].forEach(f => sw(k, f)); });
  D.kurumlar.forEach(k => ['ad', 'ozet', 'not'].forEach(f => sw(k, f)));
  D.olaylar.forEach(k => ['ad', 'ozet', 'not'].forEach(f => sw(k, f)));
  D.metinler.forEach(k => ['baslik', 'ozet', 'not'].forEach(f => sw(k, f)));
  D.baglantilar.forEach(k => sw(k, 'not'));
  ['kisiler', 'kurumlar', 'olaylar', 'metinler', 'baglantilar'].forEach(t => D[t].forEach(r => (r.webKaynaklar || []).forEach(w => sw(w, 'ad'))));
  (D.kaynakca || []).forEach(k => sw(k, 'kunye'));
  if (D.meta) ['kapsam', 'atif', 'baslik'].forEach(f => sw(D.meta, f));
}
