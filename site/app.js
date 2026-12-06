// Psikanaliz Tarihi Atlası — "hayat çizgisi" (metro haritası) görünümü
// Her kişi, yaşadığı ülkenin bandında yatay bir çizgidir. Ülke değiştirince çizgi gri kesik bir dikeyle başka banda geçer.
// İlişkiler, başladıkları yılda iki kişinin o andaki çizgilerini birleştiren dikey renkli bağlantılardır.

const REL = {
  analiz:   {ad:'Analiz',    renk:'#B0624A', yon:true,  on:true,  w:1.8, stil:'solid',  acik:'Biri diğerini analiz etti (eğitim analizi dahil)'},
  hocalik:  {ad:'Hocalık',   renk:'#4F6D8F', yon:true,  on:true,  w:1.8, stil:'solid',  acik:'Hoca, şef ya da asistanlık ilişkisi'},
  isbirligi:{ad:'İşbirliği', renk:'#5E8070', yon:false, on:false,  w:1.8, stil:'solid',  acik:'Ortak çalışma, uzun süreli yazışma (başladığı yılda çizilir)'},
  kopus:    {ad:'Kopuş',     renk:'#B58D3E', yon:false, on:true,  w:2,   stil:'dashed', acik:'Kuramsal ya da kurumsal ayrılık (gerçekleştiği yılda çizilir)'},
  etki:     {ad:'Etki',       renk:'#8896A8', yon:true,  on:false, w:1.4,   stil:'dashed', acik:'Biri diğerinin düşüncesinden etkilendi ya da onu yaydı (çoğunda yıl yok)'},
  ceviri:   {ad:'Çeviri',    renk:'#7C8C5A', yon:true,  on:false, w:1.4, stil:'dotted', acik:'Biri diğerinin yapıtlarını çevirdi (çizgi yazardan çevirmene)'},
  supervizyon:{ad:'Süpervizyon', renk:'#3F8FA0', yon:true, on:true, w:1.6, stil:'dashed', acik:'Süpervizörden süpervizyon alana (kontrol analizi dahil)'},
  aile:     {ad:'Aile',      renk:'#A0796B', yon:false, on:false, w:1.4, stil:'dotted', acik:'Eş, ebeveyn–çocuk ya da kardeş (alt tür kaydın notunda)'},
  tedavi:   {ad:'Tedavi',    renk:'#8E6A86', yon:true,  on:true,  w:1.8, stil:'dashed', acik:'Hekim–hasta ilişkisi (eğitim amacı yok)'},
  kurum:    {ad:'Kurumlar',  renk:'#9A948A', yon:true,  on:false, w:1,   stil:'solid',  acik:'Kurumlar da çizgi olur; üyelik ve kuruculuk dikey bağlantıyla gösterilir'}
};
const BANDS = ['Türkiye','Fransa','Avusturya','İsviçre','Almanya','Macaristan','İngiltere','Rusya','ABD','Latin Amerika','Diğer','Uluslararası'];
// Gruplama: 'ulke' (ülke bantları) ya da 'ekol' (data/ekol.json; atanmamış kişiler 'Ekolsüz / diğer', kurumlar 'Kurumlar' bandında)
const EKOLLER = ['Freud ve erken çevre','Budapeşte (Ferenczi)','Berlin ve Freudo-Marksizm','Analitik psikoloji (Jung) ve Adler','Klein ekolü','Anna Freud ve ego psikolojisi','İngiliz Bağımsızlar','Fransız Lacancı','Fransız SPP/APF çizgisi','Kültürcü / kişilerarası (ABD)','Kendilik psikolojisi ve ilişkisel','Latin Amerika','Bion sonrası ve alan düşüncesi','Ekolsüz / diğer','Kurumlar'];
let GROUP = 'ulke', EKOL = {};
// Ülke görünümünde kişi noktası ekol rengini taşır (ekol görünümünde bantlar zaten ekoldür). 'Ekolsüz / diğer' ve kurumlar renksiz kalır.
const EKOL_RENK = {'Freud ve erken çevre':'#A23E48','Budapeşte (Ferenczi)':'#2A9D8F','Berlin ve Freudo-Marksizm':'#E07A2F','Analitik psikoloji (Jung) ve Adler':'#8E6BBF','Klein ekolü':'#2F6DB5','Anna Freud ve ego psikolojisi':'#D9A21B','İngiliz Bağımsızlar':'#62B6DE','Fransız Lacancı':'#C2509A','Fransız SPP/APF çizgisi':'#34468C','Kültürcü / kişilerarası (ABD)':'#8C5A32','Kendilik psikolojisi ve ilişkisel':'#8DB03A','Latin Amerika':'#F08C9E','Bion sonrası ve alan düşüncesi':'#2E7D4A'};
const bandList = () => (GROUP === 'ekol' && ERA !== 6) ? EKOLLER : BANDS;
const ULKE = {
  'Paris':'Fransa','Fransa':'Fransa','Strazburg':'Fransa','Colmar':'Fransa','Bordeaux':'Fransa','Hoerdt':'Fransa','Alsace-Lorraine':'Fransa','Kazablanka':'Diğer','Nancy':'Fransa','Lyon':'Fransa',
  'Viyana':'Avusturya','Avusturya':'Avusturya',
  'Zürih':'İsviçre','Cenevre':'İsviçre','Kreuzlingen':'İsviçre','Küsnacht':'İsviçre','Locarno':'İsviçre','İsviçre':'İsviçre','Lozan':'İsviçre','Bern':'İsviçre','Herisau':'İsviçre','Schaffhausen':'İsviçre','Basel':'İsviçre','Rheinau':'İsviçre','Neuchâtel':'İsviçre',
  'Berlin':'Almanya','Göttingen':'Almanya','Baden-Baden':'Almanya','Frankfurt':'Almanya','Heidelberg':'Almanya','Leipzig':'Almanya','Münih':'Almanya','Wiesbaden':'Almanya','Almanya':'Almanya','Hamburg':'Almanya','Freiburg':'Almanya','Stuttgart':'Almanya','Weisser':'Almanya','Bergen-Belsen':'Almanya','Dresden':'Almanya','Jena':'Almanya','Tübingen':'Almanya','Königsberg':'Almanya',
  'Budapeşte':'Macaristan','Macaristan':'Macaristan','Szeged':'Macaristan',
  'Londra':'İngiltere','İngiltere':'İngiltere','Cambridge':'İngiltere','Godalming':'İngiltere','Hucknall':'İngiltere','Torquay':'İngiltere','Darlington':'İngiltere','Manchester':'İngiltere','Oxford':'İngiltere','Edinburgh':'İngiltere','Marlow':'İngiltere','Eastbourne':'İngiltere',
  'Moskova':'Rusya','Rusya':'Rusya','Odessa':'Rusya','Rostov':'Rusya','Rostov-na-Donu':'Rusya','Grodno':'Rusya',
  'New York':'ABD','Chicago':'ABD','Washington':'ABD','Baltimore':'ABD','Boston':'ABD','ABD':'ABD','San Francisco':'ABD','Los Angeles':'ABD','Maryland':'ABD','Topeka':'ABD','Kankakee':'ABD','Worcester':'ABD','Colorado Springs':'ABD','New Haven':'ABD','Denver':'ABD','Philadelphia':'ABD','Princeton':'ABD','Palo Alto':'ABD','Palm Springs':'ABD','Berkeley':'ABD','Chapel Hill':'ABD','Massachusetts':'ABD','Illinois':'ABD','Pennsylvania':'ABD','Maine':'ABD','Rockville':'ABD','Worcester (ABD)':'ABD','Kaliforniya':'ABD','Connecticut':'ABD','Kansas':'ABD','Stockbridge':'ABD','Cincinnati':'ABD','Detroit':'ABD','Pittsburgh':'ABD','San Diego':'ABD','Santa Monica':'ABD','Beverly Hills':'ABD',
  'Prag':'Diğer','Oslo':'Diğer','Amsterdam':'Diğer','Lahey':'Diğer','Leiden':'Diğer','Krakow':'Diğer','Kraków':'Diğer','Varşova':'Diğer','Kalküta':'Diğer','Johannesburg':'Diğer','Kudüs':'Diğer','Tel Aviv':'Diğer','Trieste':'Diğer','Stockholm':'Diğer','Lviv':'Diğer','Lemberg':'Diğer','Toronto':'Diğer','Kopenhag':'Diğer','Polonya':'Diğer','Kanada':'Diğer','Hollanda':'Diğer','Fas':'Diğer','Hindistan':'Diğer','Filistin':'Diğer','Kazablanka':'Diğer','Vancouver':'Diğer','Przemyśl':'Diğer','Krakov':'Diğer','Bosna-Hersek':'Diğer','Mostar':'Diğer','İsveç':'Diğer','Malmö':'Diğer','Meksiko':'Latin Amerika','Lublin':'Diğer','Posen':'Diğer',
  'Bakü':'Diğer','Novorossiysk':'Rusya','Saint Petersburg':'Rusya','Elberfeld':'Almanya','Innsbruck':'Avusturya','Kassa':'Diğer','Rosenberg':'Diğer','Racacini':'Diğer','Romanya':'Diğer','Avusturya-Macaristan':'Diğer','Rio de Janeiro':'Latin Amerika','Brezilya':'Latin Amerika','St. Louis':'ABD','Toulon':'Fransa','Danimarka':'Diğer','Tunus':'Diğer','Bizerte':'Diğer',
  'Montpellier':'Fransa','Exeter':'İngiltere','Northfield':'İngiltere','Graz':'Avusturya','Binghamton':'ABD','Montagnola':'İsviçre','Ulm':'Almanya',
  'İtalya':'Diğer','Roma':'Diğer','Padova':'Diğer','Teramo':'Diğer','Belçika':'Diğer','Yeni Zelanda':'Diğer','Cape Town':'Diğer','Şili':'Latin Amerika','Martinik':'Diğer','Réunion':'Diğer','Madagaskar':'Diğer',
  'Gießen':'Almanya','Vincennes':'Fransa','Buffalo':'ABD','Belvedere':'ABD','Avrupa':'Uluslararası','Buenos Aires':'Latin Amerika','Montevideo':'Latin Amerika','São Paulo':'Latin Amerika','Santiago':'Latin Amerika','Arjantin':'Latin Amerika','Uruguay':'Latin Amerika','Latin Amerika':'Latin Amerika','Meksiko Şehri':'Latin Amerika','Bilbao':'Diğer','Madrid':'Diğer','İspanya':'Diğer',
  'uluslararası':'Uluslararası','Viyana / Londra':'Uluslararası',
  'İstanbul':'Türkiye','Ankara':'Türkiye','İzmir':'Türkiye','Tarsus':'Türkiye','Charlottesville':'ABD',
  'İtalya':'Diğer','Norveç':'Diğer','Japonya':'Diğer','Güney Afrika':'Diğer','Lizbon':'Diğer','Nice':'Fransa','New Orleans':'ABD','Cartagena':'Latin Amerika','Pavia':'Diğer','Porto Alegre':'Latin Amerika','Lambertville':'ABD','Tokyo':'Diğer','Türkiye':'Türkiye'
};
// Önce tam ad, sonra parantez içi ülke/eyalet ("Hucknall (İngiltere)"), sonra ilk sözcük
const ulke0 = s => { s = s || ''; const p = (s.match(/\(([^)]+)\)/) || [])[1];
  return ULKE[s] || (p && (ULKE[p] || p.split(/,\s*/).map(q => ULKE[q] || ULKE[q.split(' ')[0]]).find(Boolean))) || ULKE[s.split(/[ ,(/]/)[0]] || null; };
// Türkiye bandı yalnız 'Türkiye' görünümünde (ERAS[6]) vardır; öteki dönemlerde Türkiye merkezleri eskisi gibi çizilmez.
const ulke = s => { const b = ulke0(s); return (b === 'Türkiye' && ERA !== 6 && ERA !== 7) ? null : b; };
const Y0 = 1880, LANE = 29, BANDPAD = 12, BANDGAP = 6, HEAD = 30;
let Y1 = 2000;   // Türkiye görünümünde 2026
const TR_CITY = new Set(['İstanbul','Ankara','İzmir','Tarsus']), TR_EXTRA = ['volkan-vamik','karasu-toksoz-bayram'];  // Türkiye doğumlu/kökenli, merkezi yurt dışı
let _trSet = null;
// Türkiye görünümü: Türkiye'de merkezi olan kişi ve kurumlar + doğrudan bağlantılı dış kişiler
function trSet() {
  if (_trSet) return _trSet;
  const seed = new Set(TR_EXTRA);
  D.kisiler.forEach(k => (k.merkezler || []).some(m => TR_CITY.has(m.sehir)) && seed.add(k.id));
  D.kurumlar.forEach(k => TR_CITY.has(k.sehir) && seed.add(k.id));
  const all = new Set(seed);
  D.baglantilar.forEach(b => { if (seed.has(b.kaynak)) all.add(b.hedef); if (seed.has(b.hedef)) all.add(b.kaynak); });
  return _trSet = all;
}
// Açılır-kapanır ülke bantları: dönem başına açık bantlar. 1880–1914 sade olduğu için hepsi açık; sonraki dönemlerde hepsi kapalı başlar.
const OPEN = {0: null, 1: null, 2: new Set(), 3: new Set(), 4: new Set(), 5: null, 6: null, 7: null};   // null = hepsi açık
const isOpen = b => OPEN[ERA] === null || OPEN[ERA].has(b);
const XP = y => ERA === 7 ? 40 + (y - 2000) * 70   // 2000–2026: dönem içi yıllar 70 px
  : ERA === 6   // Türkiye görünümü: seyrek yıllar sıkıştırılır (1925 öncesi 5, 1925–1990 arası 18, sonrası 70 px/yıl)
  ? (y < 1925 ? (y - Y0) * 5 : 225 + (y < 1990 ? (y - 1925) * 18 : 65 * 18 + (y - 1990) * 70))
  : (y < 1900 ? (y - Y0) * 16 : 320 + (y - 1900) * (ERA === 5 ? 28 : 78));   // 1900 öncesi sıkıştırılmış
const ERAS = [['1880–1914',1880,1914],['1914–1933',1914,1933],['1933–1945',1933,1945],['1945–1970',1945,1970],['1970–2000',1970,2000],['Tümü',1880,2026],['Türkiye (1880–2026)',1880,2026],['2000–2026',2000,2026]];
const relKey = t => (t==='kurucu'||t==='uyelik') ? 'kurum' : t;
const yr = s => s ? parseInt(String(s).replace('~','').slice(0,4)) : null;
const clampY = y => Math.min(Y1, Math.max(Y0, y));
// Önem kademesi (görsel ağırlık): 1 büyük … 4 küçük. Kademe = bağlantı sayısı; bağlantı verisi seyrek olan savaş sonrası figürler için elle seçilmiş çekirdek.
const CORE1 = new Set(['freud','anna-freud','klein','lacan','jung','adler','ferenczi','abraham','jones','winnicott','bion','kohut','hartmann']);
const CORE2 = new Set(['kernberg','laplanche','green-andre','segal-hanna','erikson','bowlby','mahler','fairbairn','rank','reich']);
let DEG = {};
const tierOf = id => CORE1.has(id) ? 1 : CORE2.has(id) ? 2 : (DEG[id] || 0) >= 9 ? 2 : (DEG[id] || 0) >= 4 ? 3 : 4;
let D, cy, byId = {}, ENT = {}, YCUT = Y1;
let SELID = null;
let BANDTOP = {}, BANDH = {}, BANDLIST = [], BANDCNT = {}, AXIS_SY = null, MOVES = true;
let DETAIL = 'az', LOD = -1; const DLIM = {az:2, orta:3, tum:4};   // Ayrıntı: kaç kademeye kadar kişi çizilsin; LOD: zum düzeyine göre sadeleşme (0 uzak, 1 orta, 2 yakın)
let ERA = 0, EA = ERAS[0][1], EB = ERAS[0][2];   // açılışta yalnızca seçili dönem çizilir

// Yayında dile göre bölünmüş dosya okunur (scripts/dil_dosyalari.py; yarı boy); yerel önizlemede yoksa tam atlas.json
Promise.all([fetch(`../data/atlas.${LANG}.json`).then(r => r.ok ? r : fetch('../data/atlas.json')).then(r => { if (!r.ok) throw new Error('atlas.json ' + r.status); return r.json(); }), fetch('../data/ekol.json').then(r => r.json()).catch(() => ({}))]).then(([d, e]) => { EKOL = e; init(d); if (window.atlasHazir) atlasHazir(); }).catch(err => { if (window.atlasHata) atlasHata(err); else throw err; });

function firstYear(id) {
  const ys = D.baglantilar.filter(b => (b.kaynak===id || b.hedef===id) && b.tur !== 'aile').map(b => yr(b.baslangic)).filter(Boolean);
  const ev = D.olaylar.filter(o => o.katilimcilar.includes(id)).map(o => yr(o.tarih));
  if (ERA === 6 || (!ys.length && !ev.length)) {   // Türkiye görünümünde ya da bağlantısız kişide: ilk merkez yılı (yoksa dönem sonu)
    const m = (byId[id] && byId[id].merkezler || []).map(m => yr(m.baslangic)).filter(Boolean);
    if (m.length) return clampY(Math.min(...m));
  }
  return clampY(Math.min(...ys, ...ev, Y1));
}

// Kişi/kurum seçili dönemde etkin mi: o dönemde başlayan/süren bir ilişkisi ya da olayı var mı (yalnızca hayatta olmak yetmez)
function activeIn(x) {
  if (x.s >= EA && x.s <= EB) return true;
  if (x.id === 'freud') return true;
  const inEra = (a, b) => a != null && a <= EB && (b ?? a) >= EA;
  return D.baglantilar.some(b => (b.kaynak===x.id || b.hedef===x.id) && inEra(yr(b.baslangic), yr(b.bitis)))
      || D.olaylar.some(o => o.katilimcilar.includes(x.id) && inEra(yr(o.tarih)));
}

// Bir kişinin ülke segmentleri: [{band, s, e}]
function segmentsOf(x, raw) {
  // Kısa kalışlar (kisa:true) bant değiştirmez; kişinin çizgisinde işaret olarak gösterilir
  const all = (raw.merkezler && raw.merkezler.length) ? raw.merkezler : [{sehir: raw.merkez || raw.sehir}];
  x.trips = all.filter(m => m.kisa && yr(m.baslangic)).map(m => ({sehir: m.sehir, s: yr(m.baslangic), e: yr(m.bitis) || yr(m.baslangic)}));
  const ms = all.filter(m => !m.kisa);
  const segs = [];
  if (GROUP === 'ekol' && ERA !== 6) return [{band: x.kind === 'kurum' ? 'Kurumlar' : (EKOL[x.id] || 'Ekolsüz / diğer'), s: x.s, e: x.e}];
  ms.forEach((m, i) => {
    if (ulke0(m.sehir) === 'Türkiye' && ERA !== 6 && ERA !== 7) return;   // Türkiye kayıtları yalnız Türkiye görünümünde (kurumlar 'Uluslararası'ya düşmesin)
    const band = ulke(m.sehir) || (x.kind==='kurum' ? 'Uluslararası' : null);
    if (!band) return;
    const s = Math.max(x.s, yr(m.baslangic) || x.s);
    const nxt = ms[i+1] ? yr(ms[i+1].baslangic) : null;
    const e = Math.min(x.e, nxt || x.e, yr(m.bitis) || 9999);
    if (e <= s && i < ms.length - 1) return;
    const last = segs[segs.length-1];
    if (last && last.band === band) { last.e = Math.max(last.e, e); return; }
    segs.push({band, s, e: Math.max(e, s)});
  });
  return segs;
}

function posAt(id, year) {
  const x = ENT[id]; if (!x) return null;
  const sg = x.segs.find(g => g.s <= year && year < g.e) || (year < x.segs[0].s ? x.segs[0] : x.segs[x.segs.length-1]);
  return {band: sg.band, y: sg.y, shut: sg.shut};
}

function buildElements() {
  const showOrgs = REL.kurum.on;
  ENT = {};
  const ents = [
    ...D.kisiler.map(k => ({id:k.id, raw:k, label:k.ad, kind:'kisi', s:firstYear(k.id), e:yr(k.olum)||9999, ok:k.durum==='dogrulandi', ayr:yr(k.ayrilis)})),
    ...(showOrgs ? D.kurumlar.map(k => ({id:k.id, raw:k, label:k.ad.split(' → ').pop(), kind:'kurum', s:clampY(yr(k.kurulus)), e:yr(k.kapanis)||9999, ok:k.durum==='dogrulandi'})) : [])
  ].filter(x => (ERA !== 6 || trSet().has(x.id)) && (x.kind !== 'kisi' || ERA === 6 || ERA === 7 || tierOf(x.id) <= DLIM[DETAIL] || x.id === SELID) && x.s <= YCUT && x.s <= EB && x.e >= EA && activeIn(x));
  ents.forEach(x => {
    x.s0 = x.s;
    x.segs = segmentsOf(x, x.raw).filter(g => g.s <= YCUT && g.s <= EB && g.e >= EA)
      .map(g => ({...g, s: Math.max(g.s, EA), e: Math.min(g.e, EB + 1)}));
    if (x.segs.length) x.s = x.segs[0].s;
  });
  const all = ents.filter(x => x.segs.length);
  // Bant içi şerit ataması (segment bazında; boşalan şerit 2 yıl sonra yeniden kullanılır)
  const lanes = {};
  const segList = all.flatMap(x => x.segs.map((g,i) => ({x, g, i})));
  segList.sort((a,b) => a.g.s - b.g.s || (a.x.kind==='kurum') - (b.x.kind==='kurum') || a.x.label.localeCompare(b.x.label));
  segList.forEach(({x,g}) => {
    const L = lanes[g.band] ||= [];
    let lane = L.findIndex(end => end + 3 <= g.s);
    if (lane < 0) { lane = L.length; L.push(0); }
    L[lane] = Math.min(g.e, YCUT + 1, EB + 1);
    g.lane = lane;
  });
  const bands = bandList().filter(b => lanes[b]);
  const els = []; const bandTop = {}; BANDTOP = bandTop; BANDH = {}; BANDLIST = bands; BANDCNT = {};
  let top = 0;
  const count = {};
  all.forEach(x => { if (x.kind === 'kisi') new Set(x.segs.map(g => g.band)).forEach(b => count[b] = (count[b]||0) + 1); });
  BANDCNT = count;
  bands.forEach((b, bi) => {
    const op = isOpen(b);
    const h = HEAD + (op ? lanes[b].length * LANE + BANDPAD : 0);
    bandTop[b] = top; BANDH[b] = h;
    els.push({data:{id:'band:'+b}, classes:'band' + (bi%2 ? ' alt' : '') + (op ? '' : ' shut')});
    [[XP(EA)-250, top], [XP(EB)+40, top + h]].forEach(([x,y],j) => els.push({data:{id:`anc:${b}:${j}`, parent:'band:'+b}, position:{x, y}, classes:'anchor'}));
    els.push({data:{id:'bl:'+b, band:b, label:`${op ? '▾' : '▸'}  ${T(b)}  ·  ${count[b] ? count[b] + ' ' + (LANG === 'en' && count[b] === 1 ? 'person' : T('kişi')) : T('kurumlar')}`, parent:'band:'+b}, position:{x:XP(EA)-244, y:top + HEAD/2}, classes:'bandlabel'});
    top += h + BANDGAP;
  });
  all.forEach(x => {
    ENT[x.id] = x;
    const kindC = (x.kind==='kurum'?'org':'person') + (x.id==='freud'?' freud':'');
    const tierC = x.kind==='kisi' ? ' t' + tierOf(x.id) : '';
    x.segs.forEach((g, i) => {
      g.shut = !isOpen(g.band);
      g.y = g.shut ? bandTop[g.band] + HEAD/2 : bandTop[g.band] + HEAD + g.lane * LANE + LANE/2;
      const par = 'band:' + g.band;
      const endY = Math.min(g.e, YCUT, EB);
      const died = x.e <= YCUT && i === x.segs.length - 1 && x.e <= EB;
      const tail = (!died && i === x.segs.length - 1) ? 40 : 0;
      const sId = `s:${x.id}:${i}`, eId = `e:${x.id}:${i}`;
      // Göç oku: önceki segmentin sonundan bu segmentin başına (kapalı bantta görünmez bağlantı noktaları kullanılır)
      const addMove = () => { if (i > 0) { const pg = x.segs[i-1]; els.push({data:{id:`mv:${x.id}:${i}`, ent:x.id, source:`e:${x.id}:${i-1}`, target:sId, lbl:`${x.label}: ${T(pg.band)} → ${T(g.band)}, ${g.s}`, cd: Math.round(((x.label.length % 4) * 8 + 36) * (BANDTOP[pg.band] < BANDTOP[g.band] ? -1 : 1))}, classes:'move' + (x.kind==='kisi' ? ' mt' + tierOf(x.id) : '')}); } };
      if (g.shut) {   // kapalı bantta kişi çizilmez
        els.push({data:{id:sId, parent:par}, position:{x:XP(g.s), y:g.y}, classes:'mvpt'});
        els.push({data:{id:eId, parent:par}, position:{x:XP(endY), y:g.y}, classes:'mvpt'});
        addMove(); return;
      }
      const ekc = (GROUP === 'ulke' && x.kind === 'kisi') ? EKOL_RENK[EKOL[x.id]] : null;
      els.push({data:{id:sId, ent:x.id, label: x.label, parent:par, ...(ekc ? {ekc} : {})}, position:{x:XP(g.s), y:g.y},
        classes:(i===0 ? 'ls ' : 'lj ') + kindC + tierC + (x.ok?' ok':'')});
      els.push({data:{id:eId, ent:x.id, parent:par}, position:{x:XP(endY)+tail, y:g.y}, classes:'le' + (died?' died':'')});
      // Yan çizgi: IPA'dan ayrılış segmentin içindeyse çizgiyi böl
      if (x.ayr && x.ayr > g.s && x.ayr < endY) {
        const mId = `m:${x.id}:${i}`;
        els.push({data:{id:mId, ent:x.id, parent:par}, position:{x:XP(x.ayr), y:g.y}, classes:'le'});
        els.push({data:{id:`l:${x.id}:${i}a`, ent:x.id, source:sId, target:mId}, classes:'life ' + kindC + tierC});
        els.push({data:{id:`l:${x.id}:${i}b`, ent:x.id, source:mId, target:eId}, classes:'life yan ' + kindC + tierC});
      } else {
        const yan = x.ayr && x.ayr <= g.s;
        els.push({data:{id:`l:${x.id}:${i}`, ent:x.id, source:sId, target:eId}, classes:'life ' + kindC + tierC + (yan?' yan':'')});
      }
      // birbirine yakın kısa kalışlar (<70 px) tek etikette birleşir, etiketler üst üste binmez
      const tg = [];
      (x.trips || []).filter(t => t.s >= g.s && t.s < Math.max(g.e, g.s + 1) && t.s >= EA && t.s <= EB).sort((a, b) => a.s - b.s).forEach(t => {
        const lb = `${T(t.sehir)} ${t.e > t.s ? t.s + '–' + String(t.e).slice(2) : t.s}`, last = tg[tg.length - 1];
        if (last && XP(t.s) - XP(last.s) < 70) last.l.push(lb); else tg.push({s: t.s, l: [lb]});
      });
      tg.forEach((t, j) => {
        els.push({data:{id:`tr:${x.id}:${i}:${j}`, ent:x.id, label:`↗ ${t.l.join(' · ')}`, parent:par}, position:{x:XP(t.s), y:g.y}, classes:'trip'});
      });
      addMove();
    });
  });
  // Yıl işaretleri (ekranın üstünde sabit durur: syncAxis)
  els.push({data:{id:'axisbar'}, position:{x:0, y:-22}, classes:'axisbar'});
  (ERA === 7 ? [2000,2002,2004,2006,2008,2010,2012,2014,2016,2018,2020,2022,2024,2026] : ERA === 6 ? [1880,1900,1910,1920,1930,1940,1950,1960,1970,1980,1990,1995,2000,2005,2010,2015,2020,2025] : [1880,1900,1902,1904,1906,1908,1910,1912,1914,1916,1918,1920,1922,1924,1926,1928,1930,1932,1934,1936,1938,1940,1942,1944,1946,1948,1950,1952,1954,1956,1958,1960,1962,1964,1966,1968,1970,1975,1980,1985,1990,1995,2000,2005,2010,2015,2020,2025]).forEach(y => {
    if (y <= YCUT && y >= EA && y <= EB) els.push({data:{id:'tick:'+y, label:String(y)}, position:{x:XP(y), y:-22}, classes:'tick'});
  });
  // 1880–1900 aralığı sıkıştırılmış çizilir (XP): eksende kırık işareti
  if (ERA !== 6 && ERA !== 7 && EA < 1900 && YCUT > 1890) els.push({data:{id:'axbrk', label:T('≈ sıkıştırılmış ≈')}, position:{x:XP(1890), y:-22}, classes:'axbrk'});
  // İlişkiler
  const used = {};
  D.baglantilar.forEach(b => {
    if (!ENT[b.kaynak] || !ENT[b.hedef]) return;
    const y = clampY(yr(b.baslangic) || Math.max(ENT[b.kaynak].s0, ENT[b.hedef].s0));
    if (y > YCUT || y < EA || y > EB) return;
    const A = posAt(b.kaynak, y), B = posAt(b.hedef, y);
    if (A.shut && B.shut) return;   // iki uç da kapalı bantta: çizme
    const k = (used[y] = (used[y]||0) + 1) - 1;
    const px = XP(y) + 6 + (k % 7) * 5;   // isim etiketi noktanın solunda: dikeyler hep sağda kalsın
    const rk = relKey(b.tur);
    const cd = Math.round((10 + (k % 5) * 6 + Math.min(34, Math.abs(B.y - A.y) / 14)) * (A.y < B.y ? 1 : -1));   // sağa doğru hafif yay (etiketler noktanın solunda)
    els.push({data:{id:'p1:'+b.id, rk, parent:'band:'+A.band}, position:{x:px, y:A.y}, classes:'pt'});
    els.push({data:{id:'p2:'+b.id, rk, parent:'band:'+B.band}, position:{x:px, y:B.y}, classes:'pt'});
    const imp = (ENT[b.kaynak].kind === 'kisi' && tierOf(b.kaynak) <= 2) || (ENT[b.hedef].kind === 'kisi' && tierOf(b.hedef) <= 2) ? 1 : 0;
    els.push({data:{id:b.id, source:'p1:'+b.id, target:'p2:'+b.id, rk, y, guven:b.guven, pa:b.kaynak, pb:b.hedef, imp, cd}, classes:'rel'});
  });
  return els;
}

// Açık/koyu tema: haritanın gri tonları buradan okunur (tema değişince stil yeniden uygulanır)
const PAL = {  // Tema A (2026-12-05): sıcak griler; eski nötr gri palet _gecici/tema-a-yedek/app.js
  light:{band:'#f1ebe1', alt:'#f8f4ed', shut:'#ebe4d9', lbl:'#5a5047', lblbg:'#ebe4d9', tick:'#ab9f92', ink:'#2a2420', bg:'#f9f5ef', hollow:'#fffdf8', lj:'#9d9184', ljc:'#5a5047', orgb:'#ab9f92', orgc:'#9b8f82', life:'#d8cfc3', lifeF:'#f0c2a3', yan:'#cdc3b6', move:'#928678', axis:'#f9f5ef', hl:'#9d9184', died:'#9d9184'},
  dark: {band:'#1f1b18', alt:'#191613', shut:'#28231f', lbl:'#b8ad9f', lblbg:'#2b2621', tick:'#6b6158', ink:'#ede6dc', bg:'#1a1714', hollow:'#1a1714', lj:'#7f7468', ljc:'#ada293', orgb:'#7b7064', orgc:'#8e8276', life:'#3d362f', lifeF:'#6b4a33', yan:'#4a4239', move:'#8e8276', axis:'#1a1714', hl:'#ada293', died:'#7f7468'}
};
let THEME = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
const P = k => () => PAL[THEME][k];
const C = e => REL[e.data('rk')];
const STYLE = [
  {selector:'node', style:{'width':1,'height':1,'background-opacity':0,'label':'','font-family':'Inter, system-ui, sans-serif','min-zoomed-font-size':6,'transition-property':'opacity','transition-duration':'.15s'}},
  {selector:'node.band', style:{'corner-radius':18,'shape':'round-rectangle','background-color':P('band'),'background-opacity':1,'border-width':0,'padding':0,'events':'no'}},
  {selector:'node.band.alt', style:{'background-color':P('alt')}},
  {selector:'node.bandlabel', style:{'label':'data(label)','font-size':16,'font-weight':600,'color':P('lbl'),'text-halign':'right','text-valign':'center','width':240,'height':HEAD,'shape':'rectangle','background-opacity':0,'z-index':40,
    'text-background-color':P('lblbg'),'text-background-opacity':1,'text-background-padding':4,'text-background-shape':'roundrectangle'}},
  {selector:'node.band.shut', style:{'background-color':P('shut')}},
  {selector:'node.axisbar', style:{'shape':'rectangle','width':2000,'height':26,'background-color':P('axis'),'background-opacity':1,'border-width':0,'events':'no','z-index':50,'z-index-compare':'manual','z-compound-depth':'top'}},
  {selector:'node.mvpt', style:{'width':1,'height':1,'background-opacity':0,'events':'no'}},
  {selector:'node.axbrk', style:{'z-index':60,'z-index-compare':'manual','z-compound-depth':'top','label':'data(label)','font-size':12,'font-style':'italic','color':P('tick'),'text-valign':'center','events':'no'}},
  {selector:'node.tick', style:{'z-index':60,'z-index-compare':'manual','z-compound-depth':'top','label':'data(label)','font-size':14,'font-weight':500,'color':P('tick'),'text-valign':'center','events':'no'}},
  {selector:'node.ls, node.lj', style:{'label':'data(label)','font-size':15,'font-weight':500,'color':P('ink'),'text-halign':'left','text-valign':'center','text-margin-x':-8,
    'text-background-color':P('bg'),'text-background-opacity':.94,'text-background-padding':3,'text-background-shape':'roundrectangle','z-index':30}},
  {selector:'node.ls', style:{'width':9,'height':9,'background-opacity':1,'background-color':P('hollow'),'border-width':1.6,'border-color':P('ink')}},
  {selector:'node.ls.ok', style:{'background-color':P('ink')}},
  {selector:'node.lj', style:{'width':5,'height':5,'background-opacity':1,'background-color':P('lj'),'color':P('ljc'),'font-weight':400}},
  // Önem kademeleri: yazı boyu, nokta ve çizgi kalınlığı
  {selector:'node.t1', style:{'font-size':22,'font-weight':700,'text-margin-x':-12}},
  {selector:'node.t2', style:{'font-size':17,'font-weight':600}},
  {selector:'node.t3', style:{'font-size':13.5}},
  {selector:'node.t4', style:{'font-size':12,'font-weight':400,'text-opacity':.8}},
  {selector:'node.ls.t1', style:{'width':18,'height':18,'border-width':2.6}},
  {selector:'node.ls.t2', style:{'width':12.5,'height':12.5}},
  {selector:'node.ls.t4', style:{'width':6.5,'height':6.5,'border-width':1.3}},
  {selector:'node.ls[ekc]', style:{'border-color':'data(ekc)'}},
  {selector:'node.ls.ok[ekc]', style:{'background-color':'data(ekc)'}},
  {selector:'node.ls.freud', style:{'border-color':'#B0624A','font-weight':700}},
  {selector:'node.ls.freud.ok', style:{'background-color':'#B0624A'}},
  {selector:'node.ls.org', style:{'shape':'round-rectangle','border-color':P('orgb'),'color':P('orgc'),'font-style':'italic','font-weight':400,'font-size':13}},
  {selector:'node.trip', style:{'shape':'ellipse','width':6,'height':6,'background-opacity':1,'background-color':P('hollow'),'border-width':1.2,'border-color':'#8a8a8a','label':'data(label)','font-size':12.5,'color':'#8a8a8a','text-valign':'top','text-halign':'right','text-margin-y':-1,'text-margin-x':2,'z-index':25}},
  {selector:'node.le.died', style:{'shape':'rectangle','width':1.6,'height':9,'background-opacity':1,'background-color':P('died')}},
  {selector:'node.pt', style:{'width':5,'height':5,'background-opacity':1,'background-color':e=>C(e).renk}},
  {selector:'edge.life', style:{'width':2.4,'line-color':P('life'),'curve-style':'straight','line-cap':'round'}},
  {selector:'edge.life.freud', style:{'line-color':P('lifeF')}},
  {selector:'edge.life.t1', style:{'width':5.5}},
  {selector:'edge.life.t2', style:{'width':3.6}},
  {selector:'edge.life.t4', style:{'width':1.8}},
  {selector:'edge.life.yan', style:{'width':1.2,'line-color':P('yan'),'line-style':'dashed','line-dash-pattern':[2,3]}},
  {selector:'edge.life.org', style:{'line-style':'dashed','line-dash-pattern':[3,3],'width':1.4}},
  {selector:'edge.move', style:{'width':2,'line-color':P('move'),'target-arrow-color':P('move'),'target-arrow-shape':'triangle','arrow-scale':.8,'opacity':.4,'line-style':'dashed','line-dash-pattern':[6,3],'line-cap':'round','curve-style':'straight','z-index':5}},
  {selector:'edge.move.mt1', style:{'width':3,'opacity':.7}},
  {selector:'edge.move.hot', style:{'opacity':1,'width':3.4,'z-index':25,'label':'data(lbl)','font-size':13,'font-weight':600,'color':P('ink'),'text-background-color':P('bg'),'text-background-opacity':.95,'text-background-padding':3,'text-rotation':'autorotate','min-zoomed-font-size':6}},
  {selector:'edge.rel', style:{'curve-style':'straight','line-cap':'round','transition-property':'opacity, width','transition-duration':'.15s','width':e=>C(e).w,'line-color':e=>C(e).renk,'target-arrow-color':e=>C(e).renk,'target-arrow-shape':e=>C(e).yon?'triangle':'none','arrow-scale':.75,'line-style':e=>C(e).stil,'line-dash-pattern':[5,3],'opacity':.3}},
  {selector:'edge.rel[imp=0]', style:{'opacity':.17}},
  {selector:'edge.rel[rk="kurum"]', style:{'opacity':.5}},
  {selector:'edge.rel.hot', style:{'opacity':1,'z-index':20,'width':e=>C(e).w*1.5}},
  {selector:'edge.far, edge.mid', style:{'opacity':0}},
  {selector:'edge.far.hot, edge.mid.hot', style:{'opacity':1}},
  {selector:'edge.rel[guven="tartismali"]', style:{'line-style':'dotted'}},
  // Semantic zoom: ekranda okunmayacak kadar küçülen yazılar kademeye göre gizlenir (odaktakiler ve bağlantıları hep etiketli)
  {selector:'node.nolbl', style:{'text-opacity':0,'text-background-opacity':0}},
  {selector:'node.foc, node.sel', style:{'text-opacity':1,'text-background-opacity':.94}},
  {selector:'.dim', style:{'opacity':.12}},
  {selector:'node.ls.sel', style:{'overlay-color':'#B0624A','overlay-opacity':.14,'overlay-padding':6}},
  {selector:'edge.life.hl', style:{'line-color':P('hl')}},
  {selector:'edge.life.freud.hl', style:{'line-color':'#B0624A'}}
];

function init(data) {
  D = data;
  if (typeof enVeri === 'function') enVeri(D);   // ?lang=en: *_en alanları görünen alanların yerine geçer (i18n.js)
  D.baglantilar.forEach(b => { DEG[b.kaynak] = (DEG[b.kaynak]||0) + 1; DEG[b.hedef] = (DEG[b.hedef]||0) + 1; });
  { const s = document.getElementById('sub'), v = String(D.meta.surum || ''); s.textContent = (v.includes('onizleme') ? 'önizleme ' : 'sürüm ') + v.replace(/-onizleme$/, ''); s.title = `Sürüm ${v} · ${D.meta.kapsam || ''} · değişiklik günlüğü`; }
  D.kisiler.forEach(k => byId[k.id] = {...k, _t:'kisi'});
  D.kurumlar.forEach(k => byId[k.id] = {...k, _t:'kurum'});
  const yearEl = document.getElementById('year');
  yearEl.max = Y1; yearEl.value = Y1;

  const chips = document.getElementById('chips');
  // Bağ türü çipleri açılır menüde: araç çubuğu tek satıra iner
  const rd = document.createElement('details'); rd.className = 'vopt rels';
  rd.innerHTML = '<summary title="Hangi bağ türleri çizilsin"></summary><div class="vbody"></div>';
  chips.appendChild(rd); const rb = rd.querySelector('.vbody');
  const relSum = () => { const all = rb.querySelectorAll('.chip'), on = rb.querySelectorAll('.chip.on'); rd.querySelector('summary').innerHTML = `Bağ türleri <b>${on.length}/${all.length}</b> ▾`; };
  rb.addEventListener('click', () => setTimeout(relSum));
  document.addEventListener('click', e => { if (rd.open && !rd.contains(e.target)) rd.open = false; });
  Object.entries(REL).forEach(([k,v]) => {
    const b = document.createElement('button');
    b.className = 'chip' + (v.on ? ' on' : '');
    b.style.setProperty('--c', v.renk);
    b.innerHTML = `<i></i>${v.ad}`;
    b.onclick = () => { v.on = !v.on; b.classList.toggle('on', v.on); k==='kurum' ? rebuild() : applyFilters(); };
    rb.appendChild(b);
  });
  { const b = document.createElement('button'); b.className = 'chip on'; b.style.setProperty('--c', '#8f8f8f'); b.innerHTML = '<i></i>Göçler'; b.title = 'Ülke değiştirenlerin geçişlerini oklarla göster'; b.onclick = () => { MOVES = !MOVES; b.classList.toggle('on', MOVES); applyFilters(); }; rb.appendChild(b); relSum(); }
  const eras = document.createElement('div'); eras.className = 'eras';
  [0,1,2,3,4,7,5,6].forEach(i => { const e = ERAS[i]; const bt = document.createElement('button'); bt.textContent = e[0]; bt.dataset.i = i; bt.onclick = () => setEra(i); eras.appendChild(bt); });
    chips.appendChild(eras);
  const bb = document.createElement('div'); bb.className = 'eras';
  [['Bantları aç', true], ['Kapat', false]].forEach(([t, o]) => { const bt = document.createElement('button'); bt.textContent = t; bt.onclick = () => setAllBands(o); bb.appendChild(bt); });
  // İkincil denetimler (bantlar, ülke/ekol, yoğunluk) 'Görünüm' açılır menüsünde: araç çubuğu tek bakışta okunur kalsın
  const vo = document.createElement('details'); vo.className = 'vopt';
  vo.innerHTML = '<summary title="Bantlar, gruplama ve kişi yoğunluğu">Görünüm ▾</summary><div class="vbody"></div>';
  const vb = vo.querySelector('.vbody'); chips.appendChild(vo);
  const lbl = t => { const x = document.createElement('div'); x.className = 'vlbl'; x.textContent = t; return x; };
  vb.appendChild(lbl('Bantlar')); vb.appendChild(bb);
  document.addEventListener('click', e => { if (vo.open && !vo.contains(e.target)) vo.open = false; });
  // Bant anahtarı: Ülke | Ekol (ekol = data/ekol.json; Türkiye görünümü hep ülke bandıdır)
  const gb = document.createElement('div'); gb.className = 'grp';
  [['Ülke','ulke'], ['Ekol','ekol']].forEach(([t, g]) => { const bt = document.createElement('button'); bt.textContent = t; bt.dataset.g = g; bt.onclick = () => setGroup(g); gb.appendChild(bt); });
  vb.appendChild(lbl('Gruplama')); vb.appendChild(gb);
  const dg = document.createElement('div'); dg.className = 'grp dgrp'; dg.title = 'Haritada kaç kişi çizilsin: önemliler (en bağlantılı ~55 kişi), çoğu (~150), tümü';
  [['Önemliler','az'], ['Çoğu','orta'], ['Tümü','tum']].forEach(([t, d]) => { const bt = document.createElement('button'); bt.textContent = t; bt.dataset.d = d; bt.onclick = () => setDetail(d); dg.appendChild(bt); });
  vb.appendChild(lbl('Kaç kişi çizilsin')); vb.appendChild(dg);
  document.getElementById('lgLines').innerHTML = Object.values(REL).map(v => {
    const dash = v.stil==='dashed' ? 'stroke-dasharray="5 3"' : v.stil==='dotted' ? 'stroke-dasharray="1 3"' : '';
    return `<div class="lg"><svg width="44" height="14"><line x1="22" y1="1" x2="22" y2="13" stroke="${v.renk}" stroke-width="${Math.max(2,v.w)}" ${dash}/><circle cx="22" cy="2" r="2" fill="${v.renk}"/><circle cx="22" cy="12" r="2" fill="${v.renk}"/></svg><div><b>${v.ad}</b><span>${v.acik}</span></div></div>`;
  }).join('') + '<div class="lg"><svg width="44" height="14"><line x1="4" y1="7" x2="36" y2="7" stroke="#8f8f8f" stroke-width="2" stroke-dasharray="6 3"/><path d="M34 3 L42 7 L34 11 Z" fill="#8f8f8f"/></svg><div><b>Göç</b> kişinin ülke değiştirmesi (kapalı bantta da görünür)</div></div>';

  initSearch();
  const tb = document.getElementById('theme');
  const paintTb = () => { tb.textContent = THEME === 'dark' ? '☀' : '☾'; tb.title = THEME === 'dark' ? 'Açık tema' : 'Koyu tema'; };
  paintTb();
  tb.onclick = () => {
    THEME = THEME === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = THEME;
    try { localStorage.setItem('atlasTheme', THEME); } catch (e) {}
    paintTb(); if (cy) { cy.style(STYLE); scaleLabels(); }
  };
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea') || e.metaKey || e.ctrlKey) return;
    if (e.altKey && e.key === 'ArrowLeft' || !e.altKey && e.key === '[') { histGo(-1); e.preventDefault(); return; }
    if (e.altKey && e.key === 'ArrowRight' || !e.altKey && e.key === ']') { histGo(1); e.preventDefault(); return; }
    if (e.altKey) return;
    if (e.key === 'Escape') closeCard();
    else if (e.key === 'ArrowRight' && ERA < ERAS.length - 1) setEra(ERA + 1);
    else if (e.key === 'ArrowLeft' && ERA > 0) setEra(ERA - 1);
  });
  const cp = document.getElementById('qcopy');
  cp.onclick = () => navigator.clipboard.writeText(location.href).then(() => { cp.textContent = 'Kopyalandı'; setTimeout(() => cp.textContent = '🔗 Bağlantı', 1500); });

  let raf = 0;
  yearEl.addEventListener('input', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { YCUT = +yearEl.value; document.getElementById('yearLabel').textContent = YCUT; rebuild(true); }); });
  document.getElementById('vNet').onclick = () => view('net');
  document.getElementById('vTl').onclick = () => view('tl');
  const lg = document.getElementById('legend');
  const syncLg = () => { document.body.classList.toggle('lgopen', lg.open); setTimeout(fit, 230); };
  lg.addEventListener('toggle', syncLg); syncLg();
  window.addEventListener('resize', fit);
  document.getElementById('yearLabel').textContent = YCUT;
  applyFilters();   // Kronoloji listesi ilk açılışta kurulur (view('tl'))
  const q = new URLSearchParams(location.search);
  const e0 = q.get('era') !== null && ERAS[+q.get('era')] ? +q.get('era') : 1;   // varsayılan 1914–1933 (en dolu dönem)
  if (q.get('g') === 'ekol') GROUP = 'ekol';
  if (DLIM[q.get('d')]) DETAIL = q.get('d');
  if (q.get('ac')) OPEN[e0] = new Set(q.get('ac').split(','));   // ör. ?era=1&ac=Avusturya,Almanya
  paintGroup();
  setEra(e0, true);
  if (q.get('k') && byId[q.get('k')]) NET_K = q.get('k');
  if (q.get('v') === 'net') netKur();   // harita yalnız açılınca kurulur (inceleme C7)
  if (q.get('v') === 'tl') view('tl');
  if (q.get('v') === 'tl' && +q.get('y') >= 1880) { const git = () => tlGit(Math.floor(+q.get('y') / 10) * 10, true); setTimeout(git, 200); if (document.fonts) document.fonts.ready.then(() => setTimeout(git, 60)); }   // ?v=tl&y=1930 → o onyıla kay (rehberli anlatılar)
}

// Kronoloji: onyıl başlığına kay; yapışkan süzgeç çubuğunun (.tl-f) altında kalmasın (inceleme C12)
function tlGit(d, ani) {
  const el = document.getElementById('tl' + d), tl = document.getElementById('timeline'), f = tl && tl.querySelector('.tl-f');
  if (!el || !tl) return;
  const top = tl.scrollTop + el.getBoundingClientRect().top - tl.getBoundingClientRect().top - (f ? f.offsetHeight : 0) - 8;
  if (ani) tl.scrollTop = top; else tl.scrollTo({top, behavior: 'smooth'});
}

// Ülke şeritleri haritası (cytoscape) yalnız görünüm ilk açıldığında kurulur: açılışta 370 KB kütüphane ve
// grafik kurulumu ana sayfayı bekletmesin (inceleme 2026-12-05 C7). cy yokken haritaya dokunan işlevler boş döner.
let NET_K = null, _netP = null;
function netKur() {
  if (cy) return Promise.resolve();
  return _netP ||= new Promise((ok, no) => {
    if (window.cytoscape) return ok();
    const sc = document.createElement('script'); sc.src = 'vendor/cytoscape-3.30.2.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc);
  }).then(() => {
  cy = cytoscape({container:document.getElementById('cy'), elements:[],   // öğeleri setEra → rebuild ekler
    layout:{name:'preset'}, style:STYLE,
    wheelSensitivity:.25, minZoom:.15, maxZoom:3, autoungrabify:true});
  cy.on('mouseover','node.ls, node.lj, edge.life', e => focus(e.target.data('ent')));
  cy.on('mouseout','node.ls, node.lj, edge.life', () => { const s = cy.$('node.ls.sel'); s.length ? focus(s.data('ent')) : unfocus(); });
  cy.on('tap','node.ls, node.lj, edge.life', e => select(e.target.data('ent')));
  cy.on('tap', e => { if (e.target === cy) closeCard(); });
  cy.on('zoom', scaleLabels);
  cy.on('pan zoom', syncAxis);
  cy.on('tap', 'node.bandlabel', e => toggleBand(e.target.data('band')));
  cy.on('mouseover', 'node.bandlabel', () => document.getElementById('cy').style.cursor = 'pointer');
  cy.on('mouseout', 'node.bandlabel', () => document.getElementById('cy').style.cursor = '');
    setEra(ERA, true);
    if (NET_K) { const k = NET_K; NET_K = null; goTo(k); }
  });
}

function rebuild(keepView) {
  if (!cy) return;
  const sel = cy.$('node.ls.sel').data('ent');
  const pan = cy.pan(), zoom = cy.zoom();
  cy.elements().remove();
  cy.add(buildElements());
  applyFilters(); scaleLabels(); buildNav();
  if (keepView) { cy.zoom(zoom); cy.pan(pan); syncAxis(); } else {
    fit();
    const ce = document.getElementById('cy'); ce.style.transition = 'none'; ce.style.opacity = 0;   // yumuşak geçiş: yeni görünüm solarak gelir
    requestAnimationFrame(() => requestAnimationFrame(() => { ce.style.transition = 'opacity .35s ease'; ce.style.opacity = 1; }));
  }
  if (sel && ENT[sel]) { cy.$(`node.ls[ent="${sel}"]`).addClass('sel'); focus(sel); } else if (sel) closeCard();
}

// Genişliğe sığdır: yazılar okunur kalsın, harita uzunsa dikey kaydırılır (fare tekerleği / sürükleme)
// Uzak zumda bant adları okunmaz kalmasın: yazı boyu zumla ters orantılı büyür (16–30 px model birimi)
// Kişi arama: ad yazılır, sonuçtan biri seçilince doğru döneme geçilir, kart açılır, harita kişiye ortalanır
const norm = t => String(t||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'');
function goTo(id) {
  if (!cy) { NET_K = id; return false; }
  if (!ENT[id] && byId[id] && tierOf(id) > DLIM[DETAIL]) setDetail('tum');   // aranan kişi 'önemliler'de yoksa tümünü göster
  if (!ENT[id]) {
    const y = firstYear(id), i = ERAS.slice(0,5).findIndex(e => y >= e[1] && y <= e[2]);
    if (i >= 0 && i !== ERA) setEra(i);
    if (!ENT[id]) setEra(5);
    if (!ENT[id]) setEra(6);
  }
  if (!ENT[id]) return false;
  select(id);
  const n = cy.$(`node.ls[ent="${id}"], node.lj[ent="${id}"]`).first();
  if (n.length) cy.animate({center:{eles:n}, duration:300});
  return true;
}
function initSearch() {
  const q = document.getElementById('q'), box = document.getElementById('qres');
  const people = () => D.kisiler.map(k => ({id:k.id, ad:k.ad, n:norm(k.ad)}));
  let P = null, cur = [];
  const close = () => { box.style.display = 'none'; box.innerHTML = ''; cur = []; };
  const pick = id => { if (goTo(id)) { q.value = ''; close(); q.blur(); } else { box.innerHTML = '<div class="qn">Bu kişi haritada çizilmiyor</div>'; box.style.display = 'block'; } };
  q.addEventListener('input', () => {
    const t = norm(q.value.trim()); if (!t) return close();
    P ||= people();
    cur = P.filter(p => p.n.includes(t)).sort((a,b) => (b.n.startsWith(t)) - (a.n.startsWith(t)) || a.ad.localeCompare(b.ad, 'tr')).slice(0, 8);
    box.innerHTML = cur.length ? cur.map(p => `<div class="qi" data-id="${p.id}">${p.ad}</div>`).join('') : '<div class="qn">Sonuç yok</div>';
    box.style.display = 'block';
  });
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && cur[0]) pick(cur[0].id); if (e.key === 'Escape') { q.value = ''; close(); q.blur(); } });
  box.addEventListener('mousedown', e => { const it = e.target.closest('.qi'); if (it) { e.preventDefault(); pick(it.dataset.id); } });
  q.addEventListener('blur', () => setTimeout(close, 120));
}
// Zuma göre sadeleşme: uzakta yalnız çekirdek çizgiler (ilişki yayları gizli), ortada önemli kişilerin bağları, yakında hepsi
function applyLod() {
  if (!cy) return;
  const z = cy.zoom(), l = z < .5 ? 0 : z < .95 ? 1 : 2;
  if (l === LOD) return;
  LOD = l;
  cy.batch(() => {
    cy.edges('.rel, .move').removeClass('far mid');
    if (l === 0) cy.edges('.rel, .move').addClass('far');
    else if (l === 1) cy.edges('.rel, .move').filter(e => e.hasClass('move') ? !e.hasClass('mt1') : e.data('imp') === 0).addClass('mid');
  });
}
function scaleLabels() {
  if (!cy) return;
  applyLod();
  const f = Math.min(44, Math.max(16, 12 / cy.zoom()));
  cy.nodes('.bandlabel').style('font-size', f);
  // kademe: [yazı boyu, ekranda en az px] — t1 hiç gizlenmez; kademesiz (kurum) düğümler 15 px
  const z = cy.zoom(), T = {1:[27,0], 2:[19,7], 3:[13.5,8.5], 4:[11.5,9.5]};
  // t1 (her görünümde) ve Türkiye görünümündeki tüm yazılar zumla ters ölçeklenir: ekranda en az 9 (t1) / 8 px, dünya boyu en çok 56 (t1) / 28 (diğer)
  const tr = ERA === 6 || ERA === 7;
  cy.batch(() => cy.nodes('.ls, .lj').forEach(n => {
    const t = [1,2,3,4].find(i => n.hasClass('t'+i)), [fs, min] = T[t] || [15, 6];
    if (t === 1 || tr || (t === 2 && DETAIL === 'az')) {
      n.removeClass('nolbl');
      const big = Math.min(t === 1 ? 56 : 28, (t === 1 ? 9 : 8) / z);
      if (big > fs) n.style('font-size', big); else n.removeStyle('font-size');
    } else { n.removeStyle('font-size'); n.toggleClass('nolbl', fs * z < min); }
  }));
}
// Görünüm adres çubuğuna yazılır (dönem, seçili kişi, açık bantlar); adres kopyalanınca aynı görünüm açılır
function syncUrl() {
  const u = new URL(location), P = u.searchParams;
  P.set('era', ERA); GROUP === 'ekol' ? P.set('g', 'ekol') : P.delete('g');
  SELID ? P.set('k', SELID) : P.delete('k');
  DETAIL !== 'az' ? P.set('d', DETAIL) : P.delete('d');
  OPEN[ERA] === null ? P.delete('ac') : P.set('ac', [...OPEN[ERA]].join(',') || '-');
  history.replaceState(null, '', u);
}
function layoutTop() {
  const c = document.getElementById('chips');
  document.documentElement.style.setProperty('--ctop', (c.offsetTop + c.offsetHeight + 10) + 'px');
}
function fit() {
  if (!cy) return;
  layoutTop();
  cy.resize();
  cy.nodes('.tick').forEach(n => n.position('y', -22)); cy.$('#axisbar').style({width: 10, height: 10}).position({x: 0, y: -22});
  const bb = cy.elements().not('.axisbar').boundingBox(), W = cy.width(), H = cy.height(), pad = 24;
  let z = Math.min((W - 2*pad) / bb.w, cy.maxZoom());
  // tüm bantlar kapalıysa yalnız bant adları görünür: okunur bir zumda (1) başla, yatay uzunluk önemsiz
  if (ERA !== 5 && !cy.nodes('.band').filter(n => !n.hasClass('shut')).length) z = Math.max(z, .6);
  if (W < 700) z = Math.max(z, .5);   // telefon (inceleme C11): genişliğe sığdırmak adları ~4 px'e düşürüyordu; okunur zumda soldan başla, yatay kaydırılır
  const top = document.body.classList.contains('lgopen') ? 48 : 56;   // kapalı rehber kutusunun altında başla
  cy.zoom(z); cy.pan({x: pad - bb.x1 * z, y: top - bb.y1 * z});
  AXIS_SY = top; syncAxis();
}

function toggleBand(b, forceOpen) {
  if (OPEN[ERA] === null) OPEN[ERA] = new Set(bandList());
  if (OPEN[ERA].has(b) && !forceOpen) OPEN[ERA].delete(b); else OPEN[ERA].add(b);
  rebuild(true);
  syncUrl();
}
function setGroup(g) {
  if (g === GROUP) return;
  GROUP = g;
  Object.keys(OPEN).forEach(i => OPEN[i] = (i == 0 || i == 1 || i == 5 || i == 6) ? null : new Set());   // başlangıç düzeni: 1880–1914, 1914–1933, Tümü ve Türkiye açık, ötekiler kapalı
  paintGroup(); rebuild(false); syncUrl();
}
const paintGroup = () => {
  document.querySelectorAll('.grp:not(.dgrp) button').forEach(b => b.classList.toggle('on', b.dataset.g === GROUP));
  document.querySelectorAll('.dgrp button').forEach(b => b.classList.toggle('on', b.dataset.d === DETAIL));
  const lg = document.getElementById('lgEkol');
  if (lg) lg.innerHTML = GROUP === 'ulke' ? '<h5>Nokta rengi: ekol</h5>' + Object.entries(EKOL_RENK).map(([k, c]) => `<div class="lg"><svg width="44" height="10"><circle cx="22" cy="5" r="4.5" fill="${c}"/></svg><div><b>${k}</b></div></div>`).join('') + '<p>Renksiz nokta: ekolü atanmamış kişi ya da kurum.</p>' : '';
};
function setDetail(d) {
  if (d === DETAIL) return;
  DETAIL = d; paintGroup(); rebuild(false); syncUrl();
}
function setAllBands(open) { OPEN[ERA] = open ? new Set(bandList()) : new Set(); rebuild(false); syncUrl(); }

function setEra(i, first) {
  ERA = i; [, EA, EB] = ERAS[i];
  { const tn = document.getElementById('trNot'); if (tn) tn.hidden = i !== 6; }   // 1.0 K9
  Y1 = (i >= 5) ? 2026 : 2000;
  if (i === 6 || i === 7) { const kc = [...document.querySelectorAll('#chips .chip')].find(b => b.textContent.trim() === REL.kurum.ad); if (kc && !REL.kurum.on) { kc.click(); setTimeout(() => { const s = document.querySelector('.vopt.rels summary'); if (s) s.querySelector('b').textContent = document.querySelectorAll('#chips .chip.on').length + '/' + document.querySelectorAll('#chips .chip').length; }); } }   // Türkiye görünümünde kurumlar açık açılır
  document.querySelectorAll('.eras button').forEach(x => x.classList.toggle('on', +x.dataset.i === i));
  const yearEl = document.getElementById('year');
  yearEl.min = EA; yearEl.max = EB; yearEl.value = YCUT = EB;
  document.getElementById('yearLabel').textContent = YCUT;
  rebuild(false);
  syncUrl();
}

function applyFilters() {
  if (!cy) return;
  cy.batch(() => {
    cy.edges('.move').style('display', MOVES ? 'element' : 'none');
    cy.edges('.rel').forEach(e => {
      const vis = !!(REL[e.data('rk')] && REL[e.data('rk')].on);
      e.style('display', vis ? 'element' : 'none');
      e.source().style('display', vis ? 'element' : 'none');
      e.target().style('display', vis ? 'element' : 'none');
    });
  });
}

function focus(id) {
  if (!ENT[id]) return;
  const keep = new Set([id]);
  const rels = cy.edges('.rel').filter(e => e.data('pa')===id || e.data('pb')===id);
  rels.forEach(e => { keep.add(e.data('pa')); keep.add(e.data('pb')); });
  cy.nodes('.foc').removeClass('foc');
  cy.elements().not('.band, .anchor, .tick, .bandlabel, .axisbar, .mvpt').addClass('dim');
  cy.edges('.life').removeClass('hl');
  keep.forEach(k => cy.$(`[ent="${k}"]`).removeClass('dim'));
  cy.$(`edge.life[ent="${id}"]`).addClass('hl');
  rels.removeClass('dim'); rels.addClass('hot'); rels.connectedNodes().removeClass('dim');
  keep.forEach(k => cy.$(`node[ent="${k}"]`).addClass('foc'));
  cy.$(`edge.move[ent="${id}"]`).removeClass('dim').addClass('hot');
}
function unfocus() { cy.elements().removeClass('dim hl hot foc'); }

// Yıl ekseni ekranın üstünde sabit; ülke şeridi görünür banda göre vurgulanır
function syncAxis() {
  if (AXIS_SY == null || !cy) return;
  const z = cy.zoom(), p = cy.pan(), y = (AXIS_SY - p.y) / z;
  const ab = cy.$('#axisbar'); if (ab.length) { ab.position({x: (cy.width() / 2 - p.x) / z, y}); ab.style({width: cy.width() / z + 60, height: 30 / z}); }
  const fs = Math.min(60, Math.max(10, 12 / z));
  cy.batch(() => {
    // uzakta yıl yazıları üst üste binmesin: önce onluk, sonra beşlik yıllar, ekranda en az 52 px arayla
    const ts = cy.nodes('.tick').sort((a, b) => (a.data('label') % 10 ? a.data('label') % 5 ? 2 : 1 : 0) - (b.data('label') % 10 ? b.data('label') % 5 ? 2 : 1 : 0) || a.data('label') - b.data('label'));
    const shown = [];
    ts.forEach(n => {
      const x = n.position('x') * z, ok = !shown.some(u => Math.abs(u - x) < 52);
      if (ok) shown.push(x);
      n.position('y', y); n.style({'font-size': fs, 'display': ok ? 'element' : 'none'});
    });
    cy.$('#axbrk').position('y', y).style({'font-size': fs * .85, 'display': 16 * z > 9 ? 'element' : 'none'});
  });
  spyBand();
}
let _spy = 0;
function spyBand() {
  if (!cy) return;
  cancelAnimationFrame(_spy);
  _spy = requestAnimationFrame(() => {
    const nav = document.getElementById('bandNav'); if (!nav || AXIS_SY == null) return;
    const m = (AXIS_SY + 50 - cy.pan().y) / cy.zoom();
    const cur = BANDLIST.find(b => m >= BANDTOP[b] && m < BANDTOP[b] + BANDH[b] + BANDGAP + 2);
    nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.b === cur));
  });
}
function zoomBy(f) {
  if (!cy) return;
  const c = {x: cy.width() / 2, y: cy.height() / 2};
  cy.animate({zoom: {level: Math.min(cy.maxZoom(), Math.max(cy.minZoom(), cy.zoom() * f)), renderedPosition: c}}, {duration: 220});
}
function buildZoom() {
  if (document.getElementById('zoomCtl')) return;
  const z = document.createElement('div'); z.id = 'zoomCtl';
  z.innerHTML = '<button data-z="in" title="Yakınlaş">+</button><button data-z="out" title="Uzaklaş">−</button><button data-z="fit" title="Sığdır">⤢</button>';
  z.onclick = e => { const t = e.target.closest('button'); if (!t) return; t.dataset.z === 'in' ? zoomBy(1.4) : t.dataset.z === 'out' ? zoomBy(1 / 1.4) : fit(); };
  document.body.appendChild(z);
}
function buildNav() {
  buildZoom();
  let nav = document.getElementById('bandNav');
  if (!nav) { nav = document.createElement('div'); nav.id = 'bandNav'; document.body.appendChild(nav);
    nav.onclick = e => { const bt = e.target.closest('button'); if (!bt) return; jumpBand(bt.dataset.b); }; }
  nav.innerHTML = '<div class="bn-t">Git</div>' + BANDLIST.map(b => `<button data-b="${b.replace(/"/g, '')}" title="${b.replace(/"/g, '')}">${T(b).length > 15 ? T(b).slice(0, 14) + '…' : T(b)}${BANDCNT[b] ? ` <i>${BANDCNT[b]}</i>` : ''}</button>`).join('');
  spyBand();
}
function jumpBand(b) {
  if (!cy) return;
  if (!isOpen(b)) { toggleBand(b, true); }
  const y = AXIS_SY + 30 - BANDTOP[b] * cy.zoom();
  cy.animate({pan: {x: cy.pan().x, y}}, {duration: 260});
}

// Kaynak göstergesi (asama26): kaç ayrı kaynak, hangi türler; 'doğrulandı' tek başına ayırt edici değil
const KTUR = {birincil:'birincil kaynak', kitap:'kitap', akademik:'akademik yayın', ansiklopedi:'uzman ansiklopedisi', kurum:'kurum sayfası', arsiv:'arşiv/katalog', yayinevi:'yayınevi', kisisel:'kişisel sayfa/basın', vikipedi:'Vikipedi', diger:'diğer'};
function srcTags(k) {
  if (k.durum !== 'dogrulandi') return '<span class="tag">Taslak · kaynakla teyit edilemedi</span>';
  const n = k.kaynakSayisi || 0, t = k.kaynakTurleri || [];
  const nk = LANG === 'en' ? `${n} source${n === 1 ? '' : 's'}` : `${n} kaynak`;   // türler tek tek çevrilir (birleşik dizeler sözlükte yoktu)
  let h = `<a class="tag src" href="${LANG === 'en' ? 'yontem.en.html' : 'yontem.html'}#kaynaklar" title="${T('Kaynak türleri ne demek?')}">${nk}${t.length ? ' · ' + t.map(x => T(KTUR[x] || x)).join(', ') : ''}</a>`;
  if (t.length === 1 && t[0] === 'vikipedi') h += '<span class="tag warn" title="Bu kaydı Vikipedi dışı bir kaynakla doğrulayamadık">Yalnız Vikipedi</span>';
  if (k.guven === 'tartismali') {
    // Neden tartışmalı: notta 'Çelişki'/'Karar'/'tartışmalı' geçen ilk cümle; yoksa genel açıklama
    const cs = (String(k.not || '').match(/[^.!?]+(?:[.!?]+|$)/g) || []).map(c => c.trim()).find(c => /çeliş|tartışmalı|Karar \(|kaynaklarda|conflict|disputed|Editorial decision|some sources|sources (?:give|differ)/i.test(c));
    const why = cs ? (cs.length > 260 ? cs.slice(0, 257) + '…' : cs) : 'Kaynaklar bu kaydın bir ayrıntısında (tarih, yer ya da ilişki türü) ayrışıyor.';
    h += `<a class="tag warn" href="yontem.html#guven" title="${_e('Neden tartışmalı: ' + why)}">Tartışmalı ⓘ</a>`;
  }
  return h;
}
// Katkısı + kavramlar (asama30): kişinin psikanalize ne getirdiği; kaynak: IDP sayfası ya da kaydın kendi kaynakları
const _e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let _KAV = null;
const kavId = t => { if (!_KAV && D && D.kavramlar) { _KAV = {}; D.kavramlar.forEach(c => { _KAV[c.ad.toLocaleLowerCase('tr')] = c.id; _KAV[c.ad_en.toLocaleLowerCase('tr')] = c.id; }); } return _KAV && _KAV[String(t).toLocaleLowerCase('tr')]; };
function katkiHTML(k, kisa) {
  if (!k) return '';
  if (!k.katki) return k._t === 'kisi' && !kisa ? `<div class="katki"><div class="kt-t">${T('Katkı özeti henüz yazılmadı.')}</div></div>` : '';   // 1.0 K6
  const src = /^https?:/.test(k.katkiKaynak || '') ? `<a href="${_e(k.katkiKaynak)}" target="_blank" rel="noopener noreferrer">${/encyclopedia\.com/.test(k.katkiKaynak) ? 'IDP' : 'kaynak'}</a>` : 'kaydın kaynakları';
  // kavram etiketi → Kavramlar görünümü (kav.js yüklüyse)
  const kv = (k.kavramlar || []).map(c => { const id = kavId(c); return id ? `<a class="kv" href="?v=kav&c=${id}" onclick="if(window.kavGo){kavGo('${id}');return false}">${_e(c)}</a>` : `<span class="kv">${_e(c)}</span>`; }).join('');
  const alt = kisa ? '' : KT_ALT.map(([a, b]) => L(k, 'katki_' + a) ? `<div class="kt-b"><div class="kt-bh">${T(b)}</div><div class="kt-t">${ktLink(L(k, 'katki_' + a))}</div></div>` : '').join('');
  return `<div class="katki${alt ? ' genis' : ''}"><div class="kt-h">${T('Katkısı')}</div><div class="kt-t">${_e(L(k, 'katki'))}</div>${kv ? `<div class="kt-kv">${kv}</div>` : ''}${alt}${kisa ? '' : `<div class="kt-s">${T('Kaynak:')} ${src}</div>`}</div>`;
}
// Genişletilmiş katkı (asama39): metindeki {id|Ad} → atlas içi bağlantı (kişi ağında egoGo, yoksa kişi ağı adresi)
const KT_ALT = [['fikir', 'Ana fikirleri'], ['klinik', 'Klinik ve teknik katkısı'], ['tartisma', 'Tartışmalar ve ayrılıklar'], ['etki', 'Etkisi']];
const ktLink = t => _e(t).replace(/\{([^|{}]+)\|([^{}]+)\}/g, (m, id, ad) => `<a class="kt-a" href="?v=ego&k=${encodeURIComponent(id)}${LANG === 'en' ? '&lang=en' : ''}" onclick="if(window.egoGo&&document.getElementById('ego')&&document.getElementById('ego').offsetParent){egoGo('${id.replace(/[^\w-]/g, '')}');return false}">${ad}</a>`);
const kunye = id => (D.kaynakca.find(s=>s.id===id)||{kunye:id}).kunye;
const range = (a,b) => (a||'?') + (b && String(b) !== String(a) ? '–'+b : '');

// Gezinme geçmişi: select() ziyaretleri kaydeder; ‹ › düğmeleri, Alt+←/→ ve [ ] geçmişte gezer
const HIST = []; let HPOS = -1;
function histGo(d) {
  const n = HPOS + d; if (n < 0 || n >= HIST.length) return;
  HPOS = n; goTo(HIST[n], true);
}
function histBar() {
  const crumbs = HIST.slice(Math.max(0, HPOS - 3), HPOS + 1).map((h, i, a) => i === a.length - 1 ? `<b>${(byId[h]||{ad:h}).ad}</b>` : `<a onclick="histGo(${i - a.length + 1})">${(byId[h]||{ad:h}).ad}</a>`);
  return `<div class="hbar"><button onclick="histGo(-1)" title="Geri (Alt+← veya [)" ${HPOS>0?'':'disabled'}>‹</button><button onclick="histGo(1)" title="İleri (Alt+→ veya ])" ${HPOS<HIST.length-1?'':'disabled'}>›</button><span class="crumbs">${crumbs.join(' › ')}</span></div>`;
}
function select(id, fromHist) {
  if (!cy) return;
  const x = ENT[id];
  if (!fromHist && HIST[HPOS] !== id) { HIST.length = HPOS + 1; HIST.push(id); HPOS = HIST.length - 1; }
  if (x && x.segs.every(g => g.shut)) { toggleBand(x.segs[x.segs.length-1].band, true); }
  cy.$('.sel').removeClass('sel');
  cy.$(`node.ls[ent="${id}"]`).addClass('sel');
  focus(id);
  SELID = id; syncUrl();
  const k = byId[id];
  const rels = D.baglantilar.filter(b => b.kaynak===id || b.hedef===id);
  const works = D.metinler.filter(m => m.yazarlar.includes(id));
  const evs = D.olaylar.filter(o => o.katilimcilar.includes(id));
  let h = histBar() + `<button class="egolink" onclick="openEgo('${id}')">Kişi ağında aç →</button>${k.rehber ? `<a class="egolink rehberlink" href="${k.rehber_u ? (LANG === 'en' && k.rehber_en ? k.rehber_u.replace(/index\.html$/, 'en/index.html') : k.rehber_u) : `rehber-${k.rehber}${LANG === 'en' && k.rehber_en ? '.en' : ''}.html`}">${LANG === 'en' ? (k.rehber_en ? 'In-depth guide →' : 'In-depth guide (Turkish) →') : 'Derin rehber →'}</a>` : ''}<h2>${k.ad}</h2>`;
  h += k._t==='kisi'
    ? `<div class="life">${fmtTarih((k.dogum||'?').slice(0,10))} – ${fmtTarih((k.olum||'?').slice(0,10))}${k.dogumYeri?' · '+k.dogumYeri:''}${k.olumYeri?' → '+k.olumYeri:''}</div>`
    : `<div class="life">${k.sehir} · ${range(k.kurulus, k.kapanis)}</div>`;
  if (k.merkezler && k.merkezler.length > 1) h += `<div class="life">${k.merkezler.map(m => m.kisa ? `(${m.sehir} ${m.baslangic||''}${m.bitis && m.bitis!==m.baslangic ? '–'+m.bitis : ''}, kısa)` : `${m.sehir} ${m.baslangic||''}`).join(' → ')}</div>`;
  h += `<p>${L(k,'ozet')}</p>` + katkiHTML(k);
  h += srcTags(k);
  if (k.ayrilis) h += `<span class="tag">IPA çizgisinden ayrılış: ${k.ayrilis}</span>`;
  if (rels.length) {
    h += `<h4>Bağlantılı kişiler</h4>`;
    const grp = {};
    rels.forEach(b => { if (byId[b.kaynak===id ? b.hedef : b.kaynak]) (grp[relKey(b.tur)] ||= []).push(b); });
    Object.keys(REL).filter(rk => grp[rk]).forEach(rk => {
      const r = REL[rk];
      h += `<div class="rgrp" style="color:${r.renk}"><span class="dot" style="background:${r.renk}"></span>${r.ad} <i>${grp[rk].length}</i></div>`;
      // aynı kişiyle aynı türde birden çok dönem tek satırda birleşir ('1910–14, 1919–20')
      const merged = {};
      grp[rk].sort((a, b) => String(a.baslangic||'9').localeCompare(String(b.baslangic||'9'))).forEach(b => {
        const oid = b.kaynak===id ? b.hedef : b.kaynak, m = merged[oid] ||= {b, yrs: []};
        const y = range(b.baslangic, b.bitis); if (y !== '?' && !m.yrs.includes(y)) m.yrs.push(y);
        if (b.guven==='tartismali') m.warn = true;
      });
      Object.entries(merged).forEach(([oid, {b, yrs, warn}]) => {
        const o = byId[oid];
        const lbl = {analiz: b.kaynak===id?'analiz etti':'analisti', hocalik: b.kaynak===id?'öğrencisi':'hocası', tedavi: b.kaynak===id?'tedavi etti':'hekimi', kurucu:'kurucu', uyelik:'üye', isbirligi:'işbirliği', kopus:'kopuş', ceviri: b.kaynak===id?'çevirmeni':'çevirdiği yazar', supervizyon: b.kaynak===id?'süpervize etti':'süpervizörü', aile:'aile'}[b.tur] || r.ad.toLowerCase();
        h += `<div class="row" style="border-left:3px solid ${r.renk};padding-left:8px" onclick="goTo('${o.id}')" title="${(b.not||'').replace(/"/g,'&quot;')}"><span class="nm">${o.ad}</span><span class="sub">${lbl} · ${yrs.join(', ') || T('yıl bilinmiyor')}${warn?' ?':''}</span></div>`;
      });
    });
  }
  if (works.length) h += `<h4>Metinler</h4>` + works.map(m => `<div class="row"><span class="nm">${m.baslik}</span><span class="sub">${m.yil}</span></div>`).join('');
  if (evs.length) h += `<h4>Olaylar</h4>` + evs.map(o => `<div class="row"><span class="nm">${o.ad}</span><span class="sub">${String(o.tarih).slice(0,4)}</span></div>`).join('');
  h += `<h4>Kaynaklar</h4><div class="src">${(k.kaynaklar||[]).map(kunye).join('<br>')}`;
  if (k.webKaynaklar) h += (k.kaynaklar && k.kaynaklar.length ? '<br>' : '') + k.webKaynaklar.map(w => `<a href="${w.url}" target="_blank" rel="noopener noreferrer">${w.ad}</a>`).join('<br>');
  h += `</div>`;
  document.getElementById('cardBody').innerHTML = h;
  document.getElementById('card').classList.add('open');
}
function closeCard() { document.getElementById('card').classList.remove('open'); SELID = null; if (cy) { cy.$('.sel').removeClass('sel'); unfocus(); syncUrl(); } }

// Kronoloji: olay, metin ve kuruluşlar tarih sırasıyla; tür süzgeçleri (IPA kongreleri varsayılan gizli: listeyi kongre takvimine çevirmesin)
const OTUR = {kongre:'Kongre', toplanti:'Toplantı', kurum:'Kurumsal', bolunme:'Bölünme ve çatışma', siyasi:'Siyasi', yasam:'Yaşam', meslek:'Meslek', kultur:'Kültür'};
const MTUR = {kuram:'Kuram', vaka:'Vaka', teknik:'Teknik', kultur:'Kültür ve toplum', tarih:'Tarih', basvuru:'Başvuru', arastirma:'Araştırma', derleme:'Derleme', deneme:'Deneme/edebî', ceviri:'Çeviri'};
const TLF = {Olay:true, Metin:true, 'Kuruluş':true, kongre:false};
let TL_OK = false;
function renderTimeline() {
  TL_OK = true;
  const items = [
    ...D.olaylar.map(o => ({t:o.tarih, kind:'Olay', sub:OTUR[o.tur]||'', tur:o.tur, ad:L(o,'ad'), ozet:L(o,'ozet')})),
    ...D.metinler.map(m => ({t:m.yil, kind:'Metin', sub:MTUR[m.tur]||'', tur:'m-'+m.tur, ad:`${L(m,'baslik')} — ${m.yazarlar.map(a=>(byId[a]||{ad:a}).ad).join(', ')}`, ozet:L(m,'ozet')})),
    ...D.kurumlar.filter(k=>yr(k.kurulus)>=Y0).map(k => ({t:k.kurulus, kind:'Kuruluş', sub:'', tur:'', ad:L(k,'ad'), ozet:L(k,'ozet')}))
  ].sort((a,b) => String(a.t).localeCompare(String(b.t)));
  const nK = items.filter(i => i.tur === 'kongre').length;
  const vis = items.filter(i => TLF[i.kind] && (i.tur !== 'kongre' || TLF.kongre));
  const bt = (k, t, n) => `<button class="${TLF[k] ? 'on' : ''}" onclick="tlToggle('${k}')">${t}${n != null ? ` <i>${n}</i>` : ''}</button>`;
  const bar = `<div class="tl-f">${bt('Olay','Olaylar',items.filter(i=>i.kind==='Olay'&&i.tur!=='kongre').length)}${bt('Metin','Metinler',items.filter(i=>i.kind==='Metin').length)}${bt('Kuruluş','Kuruluşlar',items.filter(i=>i.kind==='Kuruluş').length)}<span class="sep"></span>${bt('kongre','IPA ve bölgesel kongreler',nK)}<small>${vis.length} kayıt</small></div>`;
  // Onyıl başlıkları; bölünme ve siyasi kırılma olayları 'dönüm noktası' olarak vurgulanır
  const dec = i => Math.floor((parseInt(String(i.t)) || 0) / 10) * 10, dn = {}; vis.forEach(i => dn[dec(i)] = (dn[dec(i)] || 0) + 1);
  let lastD = null;
  const jump = `<div class="tl-jump">${Object.keys(dn).sort().map(d => `<a href="#tl${d}" onclick="tlGit(${d});return false">${d}</a>`).join('')}</div>`;
  document.getElementById('tlList').innerHTML = bar.replace('</div>', jump + '</div>') + vis.map(i => { const d = dec(i), hd = d !== lastD ? `<h3 class="tl-dec" id="tl${d}">${d}'ler <small>${dn[d]} kayıt</small></h3>` : ''; lastD = d; return hd + `<div class="tl-item${i.tur === 'bolunme' || i.tur === 'siyasi' ? ' key' : ''}"><div class="tl-date">${tlTarih(i.t)}</div><div><div class="tl-kind">${i.kind}${i.sub ? ' · ' + i.sub : ''}</div><div class="tl-t">${i.ad}</div>${i.ozet?`<div class="tl-s">${i.ozet}</div>`:''}</div></div>`; }).join('');
}
window.tlToggle = k => { TLF[k] = !TLF[k]; renderTimeline(); };

function view(v) {
  const net = v==='net';
  ['cy','chips','yearsBar','legend','searchBox','bandNav','zoomCtl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = net ? '' : 'none'; });
  document.getElementById('timeline').style.display = net ? 'none' : 'block';
  document.getElementById('vNet').classList.toggle('on', net);
  document.getElementById('vTl').classList.toggle('on', !net);
  if (v === 'tl' && !TL_OK) renderTimeline();
  if (!net) closeCard(); else if (cy) fit(); else netKur().then(fit);
}

// Haritadaki karttan Kişi ağı görünümüne geç (ego.js)
function openEgo(id) { if (window.egoGo) { view('ego'); egoGo(id); } }
// Kronoloji tarihi: '1885-10' → '1885' + alt satırda 'Ekim'
function tlTarih(t) { const m = /^(\d{4})-(\d{2})/.exec(String(t)); const AY = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']; return m && AY[+m[2] - 1] ? `${m[1]}<small>${AY[+m[2] - 1]}</small>` : String(t).slice(0, 4); }
