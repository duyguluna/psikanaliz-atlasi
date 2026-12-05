# Veri sözlüğü — Psikanaliz Tarihi Atlası

Ana dosya `data/atlas.json` (tüm tablolar, iç içe alanlarla, Türkçe + bazı `*_en` alanlar). Aynı veri düz tablo olarak `data/export/*.csv` içindedir (UTF-8, Excel için BOM'lu). CSV'de liste alanları ` ; ` ile ayrılır. Sürüm ve tarih: `atlas.json` > `meta`. Lisans: CC BY 4.0 (`LICENSE.md`). Ne anlama geldiği ve sınırlar: `site/yontem.html`.

## Ortak alanlar
| alan | anlam |
|---|---|
| `id` | Kalıcı kayıt kimliği (kişi/kurum/metin/olay kısa ad; bağlantı `w2-N` kimlikleri her yeniden yapımda KAYAR, bağlantıyı kalıcı anmak için kaynak+hedef+tür+başlangıç kullanın) |
| `kaynaklar` | `kaynakca` tablosundaki girdilerin `id`leri |
| `webKaynaklar` | Kayıt için açılıp kontrol edilen web adresleri (ad + url) |
| `durum` | `dogrulandi` = ana iddia en az bir ikincil kaynak sayfasında teyit edildi (birincil kaynakla sayfa düzeyinde doğrulama DEĞİL); `taslak` = teyit edilemedi |
| `guven` | `yuksek` kaynaklar uyuşuyor/resmî kayıt; `orta` tek kaynak ya da küçük farklar; `tartismali` kaynaklar çelişiyor ya da kısmen teyitli |
| `ozet` | Kısa Türkçe özet |
| `not` | Kaynak ve doğrulama ayrıntıları, çelişkiler |
| tarihler | `YYYY`, `YYYY-MM` veya `YYYY-MM-DD`; `~` yaklaşık |

## kisiler
`ad`, `dogum`, `olum`, `dogumYeri`, `olumYeri`, `roller` (serbest metin etiketler), `merkezler` (şehir + başlangıç/bitiş yılı; başlangıç çoğunlukla "atlastaki ilk belgelenmiş yıl"dır, taşınma yılı olmayabilir). `wikidata`, `viaf`, `gnd`: dış kimlikler (Wikidata öğesi, VIAF ve GND otorite kaydı; kaynaktaki Vikipedi maddesiyle ya da ad + doğum/ölüm yılıyla eşleştirildi, belirsizlerde editör kararı).

## kurumlar
`ad`, `tur` (dernek, enstitu, dergi, klinik, grup, okul, kres, yayinevi), `sehir`, `kurulus`, `kapanis`.

## metinler
`baslik`, `baslikOrijinal`, `yazarlar` (kişi id'leri), `yil`.

## olaylar
`ad`, `tarih`, `bitis`, `sehir`, `katilimcilar` (kişi id'leri).

## baglantilar
`kaynak`, `hedef` (kişi ya da kurum id'si), `tur`, `baslangic`, `bitis`.
| tur | anlam | yön |
|---|---|---|
| analiz | analist → analizan | yönlü |
| hocalik | hoca/şef → öğrenci/asistan | yönlü |
| supervizyon | süpervizör → süpervizyon alan (kontrol analizi dahil) | yönlü |
| aile | eş, ebeveyn → çocuk, kardeş (alt tür notta) | eşlerde yönsüz |
| etki | etkileyen → etkilenen | yönlü |
| tedavi | klinik ilişki (eğitim amaçlı olmayan) | yönlü |
| isbirligi | ortak çalışma | yönsüz |
| kopus | kuramsal ya da kurumsal ayrılık | yönsüz |
| kurucu | kişi → kurum (kurucusu) | yönlü |
| uyelik | kişi → kurum (üyesi/eğitim alanı) | yönlü |

## kaynakca
`id`, `kunye` (serbest metin künye), `urller` (varsa: künyeye ait web adresleri; temel eserler için OpenLibrary/DOI, diğerleri için kaydın doğrulandığı sayfalar).

## Kalıcı adresler (site)
Bir kişiye doğrudan bağlantı: `site/index.html?v=daire&k=<kişi-id>` (Daire) ya da `?v=ego&k=<kişi-id>` (Kişi ağı); soy ağacı `?v=soy&k=<kişi-id>`. Kişi id'leri kalıcıdır.

## Eleştiri 2 ile eklenen alanlar (0.8.0, 2026-12-04)
| alan | tablo | anlam |
|---|---|---|
| `kaynakSayisi` | hepsi | Kayıt için açılıp kontrol edilen ayrı kaynak sayısı (aynı adres bir kez sayılır) |
| `kaynakTurleri` | hepsi | Kaynak türleri, güçlüden zayıfa: birincil, kitap, akademik, ansiklopedi, kurum, arsiv, yayinevi, kisisel, vikipedi, diger. Yalnız `vikipedi` = Vikipedi dışı kaynak bulunamadı |
| `katki`, `kavramlar`, `katkiKaynak` | kisiler | Çekirdek kişilerde psikanalize katkısının 1–2 cümlelik özeti, kaynakta geçen kavramlar ve kaynak adresi (IDP) ya da 'kayıt kaynakları' |
| `cinsiyet`, `cinsiyetKaynak` | kisiler | `kadin` / `erkek`; kaynakta belirlenemezse alan yok. Kaynak: Wikidata P21, psychoanalytikerinnen.de ya da kaynak metindeki zamirler; addan tahmin yok |
| `tur` | metinler | kuram, vaka, teknik, kultur, tarih, basvuru, arastirma, derleme, deneme, ceviri (Yöntem sayfası 'Metin seçimi') |
| `tur` | olaylar | kongre, toplanti, kurum, bolunme, siyasi, yasam, meslek, kultur |

Yeni bağ türleri: `supervizyon` (süpervizör → süpervizyon alan; kontrol analizi dahil, yönlü), `aile` (eş, ebeveyn → çocuk, kardeş; alt tür `not` alanında).
