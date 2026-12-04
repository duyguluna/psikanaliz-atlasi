// İngilizce yüzey: ?lang=en. Türkçe varsayılan. Arayüz metinleri burada; veri metinleri için *_en alanları (yoksa Türkçe gösterilir).
const LANG = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'tr';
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
  'kurucu':'founder', 'üye':'member', 'işbirliği':'collaboration', 'kopuş':'break', 'IPA çizgisinden ayrılış':'Left the IPA line',
  // ülkeler ve şehirler
  'Fransa':'France', 'Avusturya':'Austria', 'İsviçre':'Switzerland', 'Almanya':'Germany', 'Macaristan':'Hungary', 'İngiltere':'Britain',
  'Rusya':'Russia', 'ABD':'USA', 'Uluslararası':'International', 'Diğer':'Other', 'Viyana':'Vienna', 'Zürih':'Zurich', 'Cenevre':'Geneva',
  'Münih':'Munich', 'Budapeşte':'Budapest', 'Londra':'London', 'Moskova':'Moscow', 'Lahey':'The Hague', 'Prag':'Prague', 'Roma':'Rome',
};
const T = s => (LANG === 'en' && EN[s]) || s;
const L = (o, f) => (LANG === 'en' && o && o[f + '_en']) || (o && o[f]) || '';

// Statik HTML ve app.js'in DOM'a yazdığı metinler: metin düğümlerini çevir (tam eşleşme ya da "etiket · ..." / "etiket: ..." öneki).
function trNode(n) {
  const raw = n.nodeValue, s = raw.trim();
  if (!s) return;
  if (EN[s]) { n.nodeValue = raw.replace(s, EN[s]); return; }
  const m = s.match(/^(.+?)( · |: | → )(.*)$/);
  if (m && EN[m[1]]) n.nodeValue = raw.replace(m[1], EN[m[1]]);
}
function trTree(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) trNode(n);
}
if (LANG === 'en') {
  document.documentElement.lang = 'en';
  document.addEventListener('DOMContentLoaded', () => {
    document.title = EN[document.title] || document.title;
    const help = document.getElementById('helpMap');
    if (help) help.innerHTML = `<h5>Map</h5>
      <p><b>Each horizontal line is a person.</b> It starts in the year the person enters the history of psychoanalysis (their first recorded relation or event in the atlas) and ends at death, marked by a short vertical tick.</p>
      <p><b>Time runs left to right.</b> Before 1900 is compressed, since few people appear then.</p>
      <p><b>Grey bands are countries.</b> A person sits in the band of the country where they mainly worked at that time; when they emigrate, the line moves to the new band. The era buttons (1880–1914, 1914–1933, 1933–1945, 1945–1970, 1970–2000, All) zoom the map to that range.</p>
      <p><b>Vertical coloured links are relations.</b> They join two people's lines in the year the relation began.</p>`;
    trTree(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => x.nodeType === 3 ? trNode(x) : x.nodeType === 1 && trTree(x)))).observe(document.body, {childList: true, subtree: true});
  });
}
