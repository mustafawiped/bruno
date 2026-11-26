# Bruno — Frontend Tasarım Dokümanı (Faz 1)

- Tarih: 26 Kasım 2026
- Durum: Onay bekliyor
- Kapsam: Marka, maskot, tasarım sistemi, ekranlar, etkileşim ve animasyonlar. Backend ve gerçek Gemini entegrasyonu Faz 2.
- Görsel referans: `docs/design/brand-board.html` (canlı tasarım panosu; tarayıcıda açılır). Pano bağlayıcıdır: temel ayı çizimi, 11 ruh hali, Yazılımcı/Bilgisayarcı/Doktor kıyafetleri, logo işareti, marka ikonları (çay bardağı, bal damlası, kalp, altıgen düğüm), butonlar, seçim kartları, kelime çipleri, ilerleme çubuğu ve geri bildirim alt sayfası oradadır. React'e taşınırken koordinatlar ve renkler korunur.

---

## 1. Amaç ve neden

Bruno, Türkçe konuşan çalışanlara ve meslek adaylarına **mesleki İngilizce** öğreten, Duolingo tarzı oyunlaştırılmış bir web platformu. Genel İngilizce öğretmez. Kullanıcı mesleğini seçer ve o mesleğin gerçek iş durumlarında kullanılan İngilizceyi öğrenir: yazılımcı daily standup'ta durumunu anlatır, doktor hastadan anamnez alır, bilgisayarcı bir help desk çağrısını yönetir.

Neden önemli (varsayım, yanlışsa düzeltilecek):

- Yabancı şirketlere uzaktan çalışan yazılımcılar, sağlık turizmi ve turizm sektörü, Türkiye'de mesleki İngilizceyi günlük bir ihtiyaca çevirdi.
- Genel İngilizce uygulamaları iş yerinde gereken kalıpları öğretmiyor.
- Yapay zekâ (Gemini) ile her mesleğe özel rol yapma (roleplay) pratiği ucuz ve ölçeklenebilir hale geldi.

**Varsayım:** Bu, gerçek bir ürünün MVP'si. Faz 1 çıktısı; mock veri ve mock yapay zekâ ile uçtan uca tıklanabilir, animasyonları bitmiş bir frontend. Faz 1 herkese açık yayınlanmaz; ekip içi inceleme ve demo içindir. Gerçek kullanıcılar Faz 2'de (backend, hesaplar, Gemini) gelir. Faz 2'de frontend'de yalnızca servis katmanı değişir.

### Faz 1 başarı ölçütleri

1. Yeni kullanıcı landing → onboarding → ilk ders → ders sonu kutlaması → path akışını takılmadan tamamlar.
2. Animasyonlar Duolingo kalitesindedir: 60 fps, yaylı (spring) hareket, her kullanıcı eylemine anlamlı ve anında geri bildirim.
3. Bruno her önemli olaya tepki verir ve canlı hissettirir.
4. Backend geldiğinde ekranlar değişmez: tüm veri erişimi async servis arayüzlerinin arkasındadır (§14.6) ve yalnızca bu servislerin mock uygulamaları API uygulamalarıyla değiştirilir.

## 2. Hedefler, hedef dışı, anti-hedefler

### Hedefler

- 12 meslek seçilebilir. Zorunlu üçü (Yazılımcı, Bilgisayarcı, Doktor) tam içerikli.
- Ders oynatıcı 8 egzersiz tipini destekler (bkz. §9.4).
- Bruno: 11 ruh hali, 12 meslek kıyafeti, yapay zekâdan gelen `mood` alanıyla canlanma.
- Oyunlaştırma: XP, kariyer seviyesi, seri, bal (para birimi), can, haftalık lig, rozetler.
- Responsive: 360 px mobilden 1440 px masaüstüne.
- Erişilebilirlik: klavye ile tam kullanım, görünür odak, AA kontrast, reduced motion.

### Hedef dışı (Faz 1)

- Gerçek kimlik doğrulama, ödeme, abonelik.
- Gerçek Gemini çağrıları (mock ile simüle edilir).
- Backend, veritabanı, cihazlar arası senkronizasyon (localStorage yeterli).
- Native mobil uygulama.
- Karanlık mod (token yapısı buna hazır kurulur, tema Faz 2).
- Seviye tespit sınavı.
- Meslek alt uzmanlıkları (frontend/backend, dahiliye/cerrahi gibi).

### Anti-hedefler (teknik olarak çalışsa bile başarısızlık sayılır)

- Çocuksu ton. Profesyonellerle bebek diliyle konuşmak.
- Suçluluk pazarlaması: "Bruno seni özledi, çok üzgün" türü manipülatif mesajlar, confirmshaming, sahte aciliyet.
- İşte söylenmeyecek genel cümleler ("The apple is red").
- Takılan animasyon: düşük fps, gecikmeli dokunma tepkisi, layout kayması.
- Süs için hareket: kullanıcı eylemine bağlı olmayan, dikkat dağıtan animasyon (Bruno'nun boşta canlılığı hariç).

## 3. Kısıtlar

- Frontend klasörü: `C:/src/web_projects/bruno`. Backend (Faz 2): `C:/src/backend_projects/bruno-api`.
- Yapay zekâ Gemini API'dir ve yalnızca backend üzerinden çağrılır. API anahtarı tarayıcıya hiçbir koşulda çıkmaz.
- Arayüz dili Türkçe, öğrenilen içerik İngilizce.
- Tüm fontlar Türkçe karakterleri (ğ ü ş ı İ ö ç) desteklemek zorunda. Seçilen üç font latin-ext alt kümesiyle doğrulandı.
- Fontlar kendi sunucumuzdan servis edilir (KVKK; Google Fonts CDN kullanılmaz).
- Geliştirme ortamı: Windows, Node 24, npm 11 (pnpm kurulu değil).

## 4. Yaklaşımlar

Yapım tercihleri bana bırakıldı. Değerlendirdiğim seçenekler ve kararım:

### 4.1 Framework

| Seçenek | Artı | Eksi |
|---|---|---|
| **React 19 + Vite 8 + Motion 14** (seçim) | Motion (eski adıyla Framer Motion) web'deki en olgun animasyon kütüphanesi: spring fiziği, layout ve paylaşılan eleman (`layoutId`) animasyonları, gesture, `AnimatePresence`. Kelime çiplerinin bankadan cevap satırına uçması gibi Duolingo hareketleri doğrudan desteklenir. İleride React Native'e mantık paylaşımı yolu açık. | Svelte'ye göre biraz daha büyük bundle. |
| Vue 3 + motion-v | Vue ekosistemi, benzer API | motion-v daha genç; layout animasyonları daha az olgun. |
| SvelteKit | Yerleşik transition'lar, küçük bundle | Karmaşık layout ve paylaşılan eleman animasyonlarında ekosistem zayıf. |

Next.js yerine Vite SPA: Uygulama büyük ölçüde etkileşimli bir SPA ve backend ayrı bir proje. SEO yalnızca landing için önemli; gerekirse Faz 2'de landing prerender edilir.

### 4.2 Maskot tekniği

| Seçenek | Artı | Eksi |
|---|---|---|
| **Parçalı SVG + Motion** (seçim) | Göz, kaş, ağız, kol, kulak ayrı parçalar; her biri kodla canlandırılır. Kıyafetler katman. Ruh hali React state'iyle yönetilir. Ek araç ve lisans gerektirmez, küçüktür. | Rive kadar serbest deformasyon yok. |
| Rive | Duolingo'nun kullandığı araç, güçlü state machine | Rive editöründe çizim gerekir; koddan üretilemez. |
| Lottie | Yaygın | Etkileşimli durumlar zayıf; After Effects gerekir. |

İleride bir illüstratör Bruno'yu Rive'da yeniden çizerse `BrunoMascot` bileşeninin dış API'si (`mood`, `outfit`, `lookAt`, `size`) aynı kalır, yalnızca içi değişir.

### 4.3 Stil

Tailwind CSS v4 ve CSS değişkeni token'ları. Token'lar `@theme` ile tek yerde tanımlanır, bileşenler hızlı yazılır. CSS Modules daha fazla dosya ve tekrar demek. Karmaşık keyframe'ler (Bruno, bal dolumu) ayrı CSS dosyasında durur.

## 5. Marka

- **İsim: Bruno.** Maskotun adı da Bruno; platform adını maskottan alır (Duolingo ve Duo modeli). Gerekçe: "Bruno" gerçek bir insan adı gibi durduğu için unvan alabilir: Dr. Bruno, Kaptan Bruno, Şef Bruno. Mesleki tema adın kendisinde taşınır. Ayrı bir maskot adı bu bağı koparırdı.
- **Konumlandırma:** "Genel İngilizce değil, işinin İngilizcesi."
- **Ses:** Sıcak, esprili, dürüst, profesyonel. Kullanıcıya "sen" diye hitap eder. Çocuksu değildir.
- **Logo (Faz 1):** Bricolage Grotesque ExtraBold ile küçük harf "bruno" kelime markası ve Bruno'nun kafa silüeti. Favicon: Bruno'nun kafası.

## 6. Maskot: Bruno karakter kitabı

### 6.1 Kimlik

- **Tür:** Boz ayı. Genç yetişkin; sevimli oranlar (büyük kafa, küçük gövde), ama yavru değil.
- **Hikâye:** Bruno dünyayı dolaşmış ve 40 farklı meslekte çalışmış bir ayı. Her işte İngilizceyi sahada, hata yaparak öğrendi. İlk toplantısında "I'm agree" dediğini hâlâ gülerek anlatır. Her işten bir yaka kartı biriktirdi. Şimdi öğrendiklerini sana öğretiyor.
- **Görünüm:** Karamel kahve kürk, krem burun bölgesi, iri koyu gözler, mercan yanaklar. Seçtiğin mesleğin kıyafetini giyer (§6.5).

### 6.2 Kişilik

| Özellik | Davranıştaki karşılığı |
|---|---|
| Sıcak | Hatada önce empati, sonra çözüm: "Olur böyle. Doğrusu şu…" |
| Esprili | Mesleğe özel, kuru iş yeri esprisi: "Bu cümle prod'a hazır." / "Teşhis: kusursuz telaffuz." |
| Dürüst | Sahte övgü yok. "Neredeyse" doğruya "neredeyse" der ve farkı gösterir. |
| Deneyimli | Türk öğrenenlerin tipik hatalarını kendi geçmişinden anlatır: "Ben de eskiden 'informations' derdim." |
| Meraklı | Hedeflerini sorar ve hatırlar (AI hafızası, Faz 2): "Mülakatın nasıl geçti?" |
| Titiz | Telaffuz ve doğal ifade konusunda ısrarcı, ama nazik. |

**Tuhaflıkları:** Bala ve demli çaya düşkün. Kış uykusunu sever (seri dondurma = "kış uykusu"). Boşta kalınca etrafına bakar, uzun süre boşta kalınca esner.

### 6.3 Konuşma kuralları

- Açıklama Türkçe, pratik İngilizce: "Harika. 'Could you elaborate?' toplantılarda çok işe yarar."
- Ders içinde balon başına en fazla 2 kısa cümle.
- En fazla bir ünlem. Büyük harfle bağırmak yok. Arayüzde emoji yok.
- Rol yaparken karakterde kalır. Rol bitince Türkçe değerlendirme yapar.
- Tıbbi ve hukuki senaryolarda bunun bir dil pratiği olduğunu belirtir.
- Bruno insan olduğunu iddia etmez.

### 6.4 Ruh halleri (animasyon durumları)

| `mood` | Görünüm | Tetikleyici |
|---|---|---|
| `idle` | Nefes alır, 2–6 sn arası rastgele göz kırpar, ara sıra kulak oynatır; 20 sn hareketsizlikte esner | Varsayılan |
| `wave` | Sağ kolla el sallar, gülümser | Uygulama açılışı, onboarding başı |
| `listening` | Kafa hafif yana eğik, bir kulak dik | Mikrofon açık, kullanıcı yazıyor |
| `thinking` | Gözler yukarıda, pati çenede, düşünce noktaları | Yapay zekâ yanıt üretiyor |
| `talking` | Ağız açılıp kapanır, yazı akışıyla senkron | Yapay zekâ yanıtı akarken |
| `happy` | Zıplar (squash & stretch), gözler ^^, ağız açık | Doğru cevap |
| `surprised` | Gözler büyür, kaşlar kalkar, küçük sıçrama | 3 ve üstü doğru seri (kombo) |
| `oops` | Endişeli kaşlar, kısık gözler, düşük kulaklar, küçük sarsılma; ardından cesaretlendirme | Yanlış cevap |
| `celebrate` | Kollar havada dans, konfeti | Ders veya ünite bitti, seviye atladı |
| `proud` | Göğüs kabarık, rozet tutar | Rozet kazandı |
| `sleepy` | Gözler kapalı, Zzz, yavaş nefes | Seri dondurma, uzun pasiflik |

Kurallar:

- Tek seferlik durumlar (`wave`, `happy`, `surprised`, `oops`, `celebrate`, `proud`) bitince `idle`'a döner.
- Geçişler kesintisizdir; yeni bir mood geldiğinde eskisi yumuşakça biter.
- Reduced motion açıkken zıplama ve dans yapılmaz; yalnızca yüz ifadesi değişir.
- Sekme görünmezken boşta animasyonları durur.
- Masaüstünde (landing hero ve onboarding) gözler imleci takip eder.

### 6.5 Meslek kıyafetleri ve unvanlar

| Meslek | Kıyafet | Bruno'nun unvanı |
|---|---|---|
| Yazılımcı | Yuvarlak gözlük, kapüşonlu sweatshirt, göğüste `</>` | Bruno, Senior Dev |
| Bilgisayarcı (teknik destek, donanım, ağ) | Mikrofonlu kulaklık, "IT" yaka kartı | Bruno, IT Destek |
| Doktor | Alın aynası, steteskop, beyaz önlük | Dr. Bruno |
| Hemşire | Kalp amblemli başlık, turkuaz forma | Hemşire Bruno |
| Mühendis | Sarı baret, reflektörlü yelek | Müh. Bruno |
| Avukat | Koyu ceket, kravat | Av. Bruno |
| Pilot ve kabin ekibi | Kanat rozetli kaptan şapkası | Kaptan Bruno |
| Turizm ve otelcilik | Bellboy şapkası, papyon | Bruno, Concierge |
| Aşçı ve şef | Aşçı şapkası, boyun fuları | Şef Bruno |
| Satış ve pazarlama | Blazer ceket, sunum kumandası | Bruno, Sales |
| Dış ticaret ve lojistik | Güvenlik yeleği, klipsli dosya | Bruno, Lojistik |
| Finans ve muhasebe | Yeşil siperlik, hesap makinesi | Bruno, Finans |

Kıyafet değişimi "puf" geçişiyle olur: eski kıyafet küçülerek kaybolur, küçük bir duman halkası çıkar, yenisi yaylı biçimde büyür (450 ms). Onboarding'de meslek seçilince ve landing hero'da kullanılır.

### 6.6 Yapay zekâ davranışı

Faz 2'de Gemini, Faz 1'de mock.

- **Sistem talimatı:** Bruno kimliği, kullanıcı bağlamı (meslek, seviye, hedefler, zayıf noktalar), pedagoji (anlaşılır girdi, düzeltmeyi doğru hali yeniden söyleyerek verme, kısa Türkçe açıklama) ve güvenlik kuralları.
- **Mood köprüsü:** Her yapay zekâ yanıtı bir `mood` alanı taşır ve frontend Bruno'yu bu alana göre oynatır. "Yapay zekâ destekli maskot" tam olarak budur: modelin değerlendirmesi maskotun yüzüne yansır.
- Değerlendirme ve rol sonu raporu yapılandırılmış çıktı (JSON şema) ile, sohbet ve rol yapma akış (stream) ile gelir.
- Yapay zekâ geri bildirimi arayüzde "Bruno'nun değerlendirmesi" olarak etiketlenir.

## 7. Tasarım token'ları

### 7.1 Renk

Çekirdek palet İznik çinilerinden beslenir (turkuaz, mercan, altın) ve Bruno'nun dünyasıyla birleşir (bal).

| Ad | Hex | Rol |
|---|---|---|
| Turkuaz | `#1CC8B4` | Ana eylem, doğru cevap, ilerleme, mevcut ders |
| Bal | `#FFB627` | Kazanılan her şey: XP, bal, tamamlanan ders, seri |
| Mercan | `#FF5A4E` | Yanlış cevap, can, hata |
| Mürekkep | `#0E2F35` | Metin; koyu yüzey (yapay zekâ rol ekranı) |
| Sis | `#F2F7F6` | Bölge zemini, pasif dolgu |
| Beyaz | `#FFFFFF` | Ana yüzey |

Ton skalaları (lip, kenar ve metin için):

| Skala | 50 | 100 | 300 | 500 | 600 | 700 | 900 |
|---|---|---|---|---|---|---|---|
| Turkuaz | `#E7FAF7` | `#C6F1EA` | `#72DFCF` | `#1CC8B4` | `#12A897` | `#0B8478` | `#064A44` |
| Bal | `#FFF7E1` | `#FFE8AE` | `#FFCF5C` | `#FFB627` | `#E89B0C` | `#A86F00` | `#5A3B00` |
| Mercan | `#FFEEEC` | `#FFD4CF` | `#FF978E` | `#FF5A4E` | `#E23E33` | `#B3261C` | `#5E1009` |

Nötr skala (Sis): 0 `#FFFFFF`, 50 `#F2F7F6`, 100 `#E4EEEC`, 200 `#D1E0DD`, 300 `#B3C8C4`, 500 `#5A7471`, 700 `#35514F`, 900 `#0E2F35`.

Bruno (yalnızca maskot): kürk `#B8743A`, koyu kürk `#96592A`, kol `#A9682F`, burun ve göbek `#F3D5AC`, iç kulak `#E39A72`, göz ve burun `#2B1A12`, kaş `#6B3F1F`, yanak `#FF8F7A` (%50 opaklık).

Kurallar:

- Turkuaz ve Bal üzerindeki metin Mürekkep olur (kontrast ~6.7:1 ve ~10:1). Turkuaz üzerinde beyaz metin kullanılmaz (2.1:1).
- Mercan butonların yüzü `#E23E33`, metni beyaz (4.2:1, kalın büyük metin).
- Soluk metin `#5A7471` (beyaz üzerinde 5.0:1). Metin için daha açık ton kullanılmaz.
- Renk tek başına anlam taşımaz: doğru/yanlış ikon ve metinle de söylenir.
- Gradyan yok. Yumuşak gri gölge yok; yalnızca açılır yüzeylerde (popover, modal) tek bir gölge.

### 7.2 Tipografi

| Rol | Font | Neden |
|---|---|---|
| Marka, başlıklar, butonlar, arayüz etiketleri | **Bricolage Grotesque** (variable, opsz 12–96, 400–800) | Karakterli, çağdaş ve yetişkin; kalın ağırlıkta esprili. Bruno'nun sesi. |
| Öğrenme içeriği, gövde metni, giriş alanları | **Atkinson Hyperlegible Next** (200–800) | Okunurluk için tasarlandı; I/l/1 ve O/0 ayrımı net. Dil öğrenenin harf karıştırmasını azaltır. |
| Kod (yalnızca yazılımcı ve bilgisayarcı içeriği) | **Atkinson Hyperlegible Mono** | Aynı ailenin mono kesimi; sadece gerçek kod ve terminal içeriğinde. |

Ölçek (Bringhurst klasik ölçeği): 12 / 14 / 16 / 18 / 21 / 24 / 36 / 48 / 60 / 72 px.

| Kullanım | Boyut | Font, ağırlık | Satır aralığı |
|---|---|---|---|
| Hero | 72 (mobil 48) | Bricolage 800, harf aralığı -0.02em | 1.0 |
| H1 | 48 (mobil 36) | Bricolage 800 | 1.05 |
| H2 | 36 (mobil 24) | Bricolage 700 | 1.1 |
| H3 | 21 | Bricolage 700 | 1.2 |
| Ders cümlesi | 24 (mobil 21) | Atkinson 600 | 1.35 |
| Gövde | 16–18 | Atkinson 400 | 1.5 |
| Buton | 17 | Bricolage 700 | 1 |
| Küçük | 14 | Atkinson 500 | 1.4 |
| En küçük (yardımcı etiket) | 12 | Atkinson 600 | 1.3 |

- Satır uzunluğu en fazla ~68 karakter.
- Butonlar ve etiketler cümle düzeninde yazılır; tamamı büyük harf kullanılmaz (Türkçe İ/I dönüşüm hatalarını da önler).

### 7.3 Boşluk, köşe, derinlik

- Boşluk: 4 px taban; 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- Köşe yarıçapı hiyerarşiye göre: çip 12, buton 16, kart 20, alt sayfa (sheet) üst köşeler 28, avatar ve rozetler tam yuvarlak; path düğümleri altıgen.
- Derinlik "dudak" (lip) sistemiyle verilir: elemanın altında aynı rengin koyu tonu, düz ve bulanıklıksız. Buton 4 px, path düğümü 6 px, kart ve çip 2 px. Basılınca eleman lip kadar aşağı iner, lip kaybolur.
- Kenarlık: 2 px Sis-200.

### 7.4 Hareket token'ları

- Süreler: dokunma 90 ms, hızlı 150 ms, temel 250 ms, yavaş 450 ms, kutlama 1200 ms.
- Yaylar (Motion):
  - `snappy` { stiffness 600, damping 32 }: butonlar, seçimler
  - `bouncy` { stiffness 380, damping 14 }: ödüller, Bruno'nun zıplaması
  - `soft` { stiffness 160, damping 22 }: sayfa ve sheet geçişleri
  - `layout` { stiffness 500, damping 40 }: kelime çipleri
- Yay olmayan geçişler için eğriler: out `cubic-bezier(0.22, 1, 0.36, 1)`, inOut `cubic-bezier(0.65, 0, 0.35, 1)`, back `cubic-bezier(0.34, 1.56, 0.64, 1)`.
- Yalnızca `transform` ve `opacity` canlandırılır (60 fps).
- İlke: hareket kullanıcının eylemine cevap verir. Kullanıcıdan bağımsız hareket yalnızca iki yerde var: Bruno'nun boşta canlılığı ve mevcut path düğümünün dikkat çeken nabzı.
- `prefers-reduced-motion`: zıplama, sallanma, konfeti ve kayma kapanır; yerini opaklık geçişleri alır.

### 7.5 Ses

Web Audio API ile sentezlenen kısa efektler (ses dosyası yok): doğru cevap (iki notalı çan), yanlış cevap (alçak kısa ton), ders sonu (arpej), çip tıklaması (pop). Ayarlardan kapatılabilir; varsayılan açık.

## 8. Bileşen dili

- **Button3D:** varyantlar `primary` (turkuaz), `reward` (bal), `danger` (mercan), `secondary` (beyaz ve kenarlık), `ghost`. Durumlar: hover (hafif parlaklık), active (lip kadar iniş), focus (3 px Turkuaz-300 halka, 2 px ofset), loading (üç nokta), hazır değil (Sis-100 zemin; basılınca neden hazır olmadığını söyleyen ipucu gösterir, gerçek `disabled` kullanılmaz).
- **ChoiceCard:** 2 px kenarlık ve 2 px lip. Seçilince Turkuaz-50 zemin ve Turkuaz-500 kenar. Köşede klavye numarası (1–4).
- **WordChip:** beyaz, 2 px kenarlık ve lip. Bankadan cevap satırına layout animasyonuyla uçar; bankada yeri gri bir boşluk olarak kalır.
- **ProgressBar:** turkuaz dolgu, yaylı genişlik; artışta üzerinden bir parlama geçer. 3+ kombo'da bal rengine döner ve "3 doğru üst üste" etiketi zıplar.
- **FeedbackSheet:** alttan yaylı kayar. Doğru: Turkuaz-50 zemin, Turkuaz-700 metin. Yanlış: Mercan-50 zemin, Mercan-700 metin. İçinde Bruno'nun küçük tepkisi. `aria-live` ile okunur.
- **HexNode (path düğümü):** sivri üstlü altıgen, 80 px, 6 px lip. Durumlar: kilitli (Sis), mevcut (turkuaz, nabız halkası, yanında Bruno), tamamlandı (bal dolgulu), senaryo (daha büyük altıgen, Bruno yüzü ikonu).
- **StatPill:** seri (çay bardağı), bal (bal damlası), can (kalp).
- **ContextCard:** mesleğin gerçek eserleri: `code` (PR yorumu, terminal), `ticket` (destek talebi), `chart` (hasta kartı), `chat` (mesajlaşma), `email`. Egzersizin bağlamı bu kartlarla verilir.
- **Sheet / Modal:** tek gölgeli açılır yüzey; çıkış onayı gibi durumlar için.

## 9. Bilgi mimarisi ve ekranlar

### Rotalar

| Rota | Ekran |
|---|---|
| `/` | Landing |
| `/baslangic` | Onboarding |
| `/ogren` | Öğren: path (ana ekran) |
| `/ders/:lessonId` | Ders oynatıcı (ders sonu ekranları dahil) |
| `/bruno` | Bruno ile konuş: senaryolar ve serbest sohbet |
| `/bruno/senaryo/:scenarioId` | Yapay zekâ rol oyunu |
| `/lig` | Meslektaş ligi |
| `/profil` | Profil (yaka kartı) ve ayarlar |
| `/tasarim` | Yaşayan stil rehberi (yalnızca geliştirme ortamında) |

Onboarding'i bitirmemiş kullanıcı uygulama rotalarına girerse `/baslangic`'a yönlendirilir.

### 9.1 Landing (`/`)

```
┌──────────────────────────────────────────────────────────────────┐
│ bruno                                     Hesabım var  [Mesleğini seç] │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Genel İngilizce değil,              ╭──────────────────────────╮ │
│  işinin İngilizcesi.                 │ What brings you in today?│ │
│                                      │ Sizi buraya ne getirdi?  │ │
│  Bruno mesleğine özel cümlelerle     ╰────────────┬─────────────╯ │
│  günde 10 dakika pratik yaptırır.            (BRUNO, doktor)     │
│                                                                  │
│  [Mesleğini seç]   Hesabım var    (Yazılımcı)(Bilgisayarcı)(Doktor)… │
└──────────────────────────────────────────────────────────────────┘
```

- Sayfanın tek orkestre anı hero'dadır: açılışta Bruno yaylı biçimde belirir ve el sallar, sonra her 3.5 sn'de bir meslek değiştirir. Kıyafet "puf" geçişiyle değişir, balonda o mesleğin İngilizce cümlesi ve altında Türkçesi görünür. Meslek çiplerine tıklanınca döngü durur ve seçilen meslek gösterilir.
- Başlık: "Genel İngilizce değil, işinin İngilizcesi." Alt metin: "Bruno, mesleğine özel cümlelerle günde 10 dakika pratik yaptırır. Gerçek iş durumlarını yapay zekâyla seninle canlandırır."
- Ana CTA "Mesleğini seç" → `/baslangic`. İkincil "Hesabım var": Faz 1'de yerel profil varsa `/ogren`'e gider, yoksa onboarding'e.
- Hero altı bölümler: (1) 12 meslek ızgarası (Bruno kıyafet ikonlarıyla), (2) nasıl çalışır: gerçek bir sıra olduğu için numaralı 3 adım (meslek seç → günlük ders → Bruno ile senaryo), (3) doktor senaryosundan 4 mesajlık örnek ve değerlendirme kartı, (4) son CTA.
- Her bölüme kaydırmada fade-up uygulanmaz. Sahte kullanıcı yorumu ve sahte istatistik yok.

### 9.2 Onboarding (`/baslangic`)

Üstte ince ilerleme çubuğu ve geri butonu. Bruno her adımda üstte durur ve balonda konuşur.

1. **Karşılama:** Bruno el sallar: "Selam, ben Bruno. 40 meslekte çalıştım, hepsinin İngilizcesini sahada öğrendim. Sıra sende." [Başlayalım]
2. **Meslek:** "Hangi işi yapıyorsun?" 12 meslek kartı (masaüstünde 4 sütun, mobilde 2). Seçilince Bruno o kıyafete geçer ve mesleğe özel bir cümle söyler. [Devam et]
3. **Seviye:** "İngilizcen ne durumda?" Dört seçenek: "Yeni başlıyorum" (A1–A2), "Basit cümleler kurabiliyorum" (A2–B1), "Toplantıları takip edebiliyorum" (B1–B2), "Akıcıyım, mesleki terimlerde gelişmek istiyorum" (B2+).
4. **Hedef:** "Ne için öğreniyorsun?" Çoklu seçim: İş görüşmesi, Günlük işim, Yurt dışında çalışmak, Terfi, Sunum ve konferans, Yabancı müşteri veya hasta.
5. **Günlük hedef:** 5 dk Rahat (10 XP), 10 dk Düzenli (20 XP), 15 dk Ciddi (30 XP), 20 dk Yoğun (50 XP).
6. **İsim:** "Sana nasıl seslenelim?" Boşken ilerlenmez; satır içi hata gösterilir.
7. **Plan:** Bruno özetler: "Plan hazır: Yazılımcı İngilizcesi, günde 10 dakika. İlk durak: Daily standup." [İlk derse başla] doğrudan ilk derse götürür.

Adımlar arası geçiş: yöne duyarlı yatay kayma ve opaklık.

### 9.3 Öğren (`/ogren`)

Masaüstü:

```
┌─────────────┬────────────────────────────────────┬──────────────────┐
│ bruno       │  ┌──────────────────────────────┐  │ (çay) 12  (bal) 240  (can) 5 │
│             │  │ Ünite 1                [Rehber]│  │ ┌──────────────┐ │
│ ● Öğren     │  │ Daily standup                 │  │ │ Günlük hedef │ │
│ ○ Bruno     │  └──────────────────────────────┘  │ │ 12/20 XP     │ │
│ ○ Lig       │            ⬡ tamamlandı           │  └──────────────┘ │
│ ○ Profil    │                ⬡ tamamlandı       │ ┌──────────────┐ │
│             │            ⬡ mevcut  ← (BRUNO)     │ │ Kestane ligi │ │
│             │                ⬡ kilitli          │ │ 4. sıra      │ │
│             │            ⬢ senaryo              │ └──────────────┘ │
│             │                                    │ ┌──────────────┐ │
│             │                                    │ │ Bruno'nun    │ │
│             │                                    │ │ ipucu        │ │
└─────────────┴────────────────────────────────────┴──────────────────┘
```

Mobil:

```
┌───────────────────────────┐
│ [Yazılımcı ▾]  12  240  5 │
├───────────────────────────┤
│ Ünite 1                   │
│ Daily standup    [Rehber] │
│        ⬡                  │
│            ⬡              │
│        ⬡  ← (BRUNO)       │
│            ⬡              │
│        ⬢                  │
├───────────────────────────┤
│ Öğren   Bruno   Lig  Profil │
└───────────────────────────┘
```

- Ünite kartı: "Ünite 1" ve başlık, "Rehber" butonu (ünitenin kalıpları, kelimeleri ve Türklerin sık yaptığı hatalar).
- Düğümler sinüs biçiminde zikzak çizer. Mevcut düğümün yanında Bruno (meslek kıyafetiyle) ve "Başla" balonu durur.
- Düğüme tıklayınca popover: ders adı, "Ders 2/3", [Derse başla, +15 XP].
- Ünite sonunda senaryo düğümü: Bruno ile yapay zekâ rol oyunu.
- Tamamlanan dersten dönüşte: düğüm bal ile dolar (dalga yükselir), pop yapar, bal damlacıkları saçılır; sonra sıradaki düğüm turkuaza döner ve Bruno oraya kayar.
- Sağ ray (masaüstü): seri, günlük hedef halkası, lig özeti, "Bruno'nun ipucu" (mesleğe özel tipik Türk hatası).
- Mobil üst bar: meslek değiştirici, seri, bal, can.

### 9.4 Ders oynatıcı (`/ders/:lessonId`)

```
┌──────────────────────────────────────┐
│ ✕   ▓▓▓▓▓▓▓▓░░░░░░░░░░░░       ♥ 5   │
├──────────────────────────────────────┤
│ Bu cümleyi İngilizce kur              │
│                                      │
│ (BRUNO)  ╭────────────────────────╮  │
│          │ Bugün bir engelim var.  │  │
│          ╰────────────────────────╯  │
│ ──────────────────────────────────── │
│  [I] [have] [a] [blocker]            │ ← cevap satırı
│ ──────────────────────────────────── │
│  [today] [▒▒] [meeting] [▒▒] [the]   │ ← kelime bankası (boşalan yerler gri)
├──────────────────────────────────────┤
│ [Atla]                   [Kontrol et] │
└──────────────────────────────────────┘

Geri bildirim (alttan kayar):
├──────────────────────────────────────┤
│ (BRUNO happy)  Harika!                │
│ Daha doğal: "I'm blocked today."      │
│                          [Devam et]   │
└──────────────────────────────────────┘
```

Akış: egzersiz → Kontrol et → geri bildirim → Devam et → sonraki egzersiz. Yanlış cevaplanan egzersizler dersin sonuna yeniden eklenir. Canlar biterse "Canın bitti" ekranı: bal ile doldur veya bekle (Faz 1 mock).

Klavye: 1–4 seçim, Enter kontrol ve devam, Esc çıkış onayı, Backspace son çipi geri alır.

Çıkış onayı metni: "Dersten çıkarsan bu dersteki ilerlemen kaydedilmez." Butonlar: [Derse devam et] [Çık]. Confirmshaming yok.

| Tip | İçerik | Değerlendirme |
|---|---|---|
| `intro` Yeni kalıp | Kalıp veya kelime kartı: İngilizce, Türkçe, örnek cümle, dinle | Yok; Devam et |
| `choice` Durum seçimi | Bir iş durumu verilir, doğru İngilizce ifade seçilir (3–4 seçenek) | Kesin |
| `build` Cümle kur | Türkçe cümle kelime çipleriyle İngilizce kurulur | Normalize eşleşme; birden fazla doğru |
| `match` Eşleştir | 5 çift İngilizce ↔ Türkçe terim | Anlık |
| `fill` Boşluk doldur | ContextCard içinde boşluk (PR yorumu, hasta notu, ticket) | Seçenekli veya yazmalı |
| `listen` Dinle ve kur | TTS cümleyi okur, çiplerle kurulur; yavaş dinle butonu | Normalize eşleşme |
| `respond` Serbest yanıt | "Hastan şöyle diyor… Ne cevap verirsin?" serbest metin | Yapay zekâ (Faz 1: mock kurallar) |
| `speak` Söyle | Cümleyi sesli söyle (Web Speech API) | Faz 1: basit benzerlik; tarayıcı desteklemiyorsa egzersiz gösterilmez |

Cevap normalizasyonu: büyük/küçük harf, noktalama, fazla boşluk, kısaltma eşdeğerleri (I'm = I am), kabul edilen alternatifler listesi. Tek harflik yazım hatası "neredeyse" sayılır: doğru kabul edilir, sheet'te düzeltme gösterilir.

**Mikrofon ve gizlilik:** Chrome'da `SpeechRecognition` sesi tanıma için Google sunucularına gönderir. Bu yüzden mikrofon varsayılan olarak kapalıdır. Kullanıcı ilk kez mikrofonlu bir özelliğe geldiğinde tek seferlik bir açıklama görür: "Konuşman, metne çevrilmek için tarayıcının ses hizmetine gönderilir (Chrome'da Google)." [Mikrofonu aç] [Şimdilik yazarak devam et]. Reddederse `speak` egzersizleri atlanır ve senaryoda yalnızca yazı girişi kalır; karar ayarlardan değiştirilebilir. Faz 2'de ses tanıma backend'e (KVKK kapsamında sözleşmeli bir hizmete) taşınabilir.

### 9.5 Ders sonu

```
┌──────────────────────────────────────┐
│         (BRUNO celebrate + konfeti)  │
│              Ders tamam              │
│   ┌────────┐ ┌────────┐ ┌────────┐   │
│   │ +15 XP │ │  %92   │ │  3:12  │   │
│   └────────┘ └────────┘ └────────┘   │
│                          [Devam et]   │
└──────────────────────────────────────┘
```

- Konfeti tek patlama; Bruno `celebrate`.
- Üç istatistik kartı 120 ms arayla yaylı gelir: XP (sayarak artar), doğruluk yüzdesi, süre.
- Günün ilk dersiyse seri ekranı: çay bardağı dolar, buhar yükselir, sayı odometre gibi döner ("+1 gün").
- Seviye atlandıysa veya rozet kazanıldıysa ayrı ekran (Bruno `proud`).
- [Devam et] → `/ogren` (bal dolum animasyonu).

### 9.6 Bruno ile konuş (`/bruno`) ve senaryo

- **Hub:** mesleğe özel senaryo kartları (kilitli/açık), "Serbest sohbet" (iş İngilizcesiyle ilgili soru sor), "E-posta atölyesi" (yazdığın iş e-postasını Bruno düzeltir ve açıklar).
- **Serbest sohbet (Faz 1):** MockBrain küçük bir niyet tablosuyla yanıt verir (selamlaşma, "X'i İngilizce nasıl derim", toplantı kalıpları, mesleğe özel 10–15 sık soru). Tabloda olmayan sorularda dürüst bir yanıt verir: "Bu soruyu şu an yanıtlayamıyorum. Şunları sorabilirsin:" ve 3 öneri çipi. Faz 2'de Gemini ile serbest yanıt.
- **E-posta atölyesi (Faz 1):** her zorunlu meslek için bir örnek taslak (örneğin yazılımcının müşteriye gecikme e-postası) ve "Kendi taslağını yapıştır" alanı. Örnek taslaklar için hazır, ayrıntılı inceleme gösterilir. Yapıştırılan metin, Türk öğrenenlerin bilinen hatalarından oluşan bir kural setiyle (§12 hata listesi ve benzerleri, yaklaşık 30 kural) taranır; bulunanlar işaretlenir, bulunamazsa "Bilinen hata kalıplarından birine rastlamadım" denir. Değerlendirme `reviewEmail` metoduyla yapılır (§13).

```
┌──────────────────────────────────────┐  koyu Mürekkep zemin
│ ←  Anamnez senaryosu        Hedef 1/3 │
│        (BRUNO, hasta rolünde)        │
│  Bruno, hastan Mr. Smith rolünde     │
│ ╭────────────────────────────────╮   │
│ │ Doctor, I've had a headache    │   │
│ │ for three days.     [Türkçesi] │   │
│ ╰────────────────────────────────╯   │
│            ╭─────────────────────╮   │
│            │ When did it start?  │   │
│            ╰─────────────────────╯   │
│ [İpucu]  [ Mesajını yaz…    ] [mik] [gönder] │
└──────────────────────────────────────┘
```

- Senaryo ekranı koyu Mürekkep zeminlidir (görüntülü görüşme hissi). Üstte rol etiketi, hedef listesi (örneğin: ağrının süresini öğren, şiddetini sor, alerji sor); hedefler tamamlandıkça işaretlenir.
- Bruno'nun mesajlarında "Türkçesi" aç/kapat. Giriş: metin, mikrofon, "İpucu" (Bruno bir kalıp önerir; senaryo XP'sini biraz düşürür).
- Bruno durumları: kullanıcı yazarken `listening`, yapay zekâ üretirken `thinking` (üç nokta balonu), yanıt akarken `talking`, bitince yanıttaki `mood`.
- Bitiş kartı: tamamlanan hedefler, 5 üzerinden puan, düzeltmeler (senin cümlen → daha doğal hali + Türkçe neden), kazanılan XP.
- Tıbbi ve hukuki senaryolarda altta sabit not: "Bu bir dil pratiği senaryosudur; tıbbi tavsiye değildir."

### 9.7 Lig (`/lig`)

- Meslektaş ligi: aynı meslekteki kullanıcılarla haftalık XP sıralaması (Faz 1 mock veri).
- Kademeler Türk ballarıyla: Çiçek → Kestane → Çam → Karakovan → Anzer. İlk 7 yükselir, son 5 düşer.
- Kullanıcının satırı vurgulanır; açılışta listede kendi satırına kayar.

### 9.8 Profil (`/profil`)

```
┌──────────────────────────────────────┐
│               ┃ ip ┃                 │
│        ┌──────────────────┐          │
│        │ bruno             │          │
│        │   (AY)            │          │
│        │ Ayşe Yılmaz       │          │
│        │ Junior Yazılımcı  │          │
│        │ Bruno ID 004213   │          │
│        └──────────────────┘          │
│  Toplam XP   En uzun seri   Ders     │
│  Rozetler: ⬡ ⬡ ⬡ ⬡                   │
│  Ayarlar                              │
└──────────────────────────────────────┘
```

- Yaka kartı: ipe asılı kart, sayfa açılışında hafifçe sallanır (bu sayfanın tek orkestre anı). Kartta baş harf avatarı, ad, meslek ve kariyer unvanı, Bruno ID, katılım tarihi.
- İstatistikler: toplam XP, en uzun seri, tamamlanan ders sayısı, lig kademesi.
- Rozetler: altıgen; kazanılanlar bal renginde, kazanılmayanlar Sis.
- Ayarlar: ses, günlük hedef, meslek değiştir, ilerlemeyi sıfırla (onaylı).

### 9.9 Durumlar (tüm ekranlar)

| Durum | Uygulama |
|---|---|
| Boş | Davet eder, özür dilemez: "İlk dersin seni bekliyor" ve CTA. Lig boşsa: "Bu hafta bir ders bitir, lige katıl." |
| Yükleniyor | Küçük Bruno `thinking` ve kısa metin; path için iskelet. 300 ms'den kısa yüklemede hiçbir şey gösterilmez. |
| Hata | Ne olduğunu ve ne yapılacağını söyler: "Bruno'ya ulaşılamadı. Bağlantını kontrol et ve tekrar dene." [Tekrar dene] |
| Başarı | Bruno tepkisi ve kısa metin ("Kaydedildi"). |
| Odak | Tüm etkileşimli elemanlarda 3 px Turkuaz-300 halka, 2 px ofset. |
| Hazır değil | Gerçek disabled yerine pasif görünüm ve açıklayıcı ipucu: cevapsız "Kontrol et" → "Önce bir cevap seç". |

## 10. Oyunlaştırma

- **XP (deneyim):** ders 10–20 XP, kombo bonusu, senaryo 25–40 XP.
- **Kariyer seviyesi:** 6 basamak: Stajyer (0), Junior (300), Mid (1000), Senior (3000), Lead (7000), Uzman (15000 XP). Unvan meslekle birleşir: "Junior Yazılımcı", "Senior Doktor". Mesleğe özel unvan listesi data'da opsiyonel.
- **Seri:** Türk çay bardağı. O gün ders yapıldıysa buharlıdır. Yapılmadıysa ve gün bitimine 4 saatten az kaldıysa "Çayın soğuyor" (soğuk mavi ton, buhar yok). Seri dondurma = "Kış uykusu" (Bruno `sleepy`, bal ile alınır).
- **Bal:** para birimi. Ders sonu, görev ve senaryodan kazanılır; can doldurma ve kış uykusuna harcanır.
- **Can:** 5 adet. Yanlış cevapta 1 azalır (kalp kırılıp düşer). 4 saatte 1 dolar (mock zamanlayıcı).
- **Lig:** §9.7.
- **Rozetler:** mesleğe özel kilometre taşları ("İlk standup", "İlk anamnez", "İlk ticket kapandı") ve genel olanlar ("7 gün seri", "100 kalıp").
- **Hatırlatmalar (Faz 2):** suçluluk yok. Örnek: "Bugünkü 5 dakikan hazır."

## 11. Animasyon kataloğu

| Olay | Hareket |
|---|---|
| Buton basma | Lip kadar iniş (90 ms), bırakınca `snappy` yay |
| Seçenek seçme | Scale 0.97 → 1 `bouncy`; kenar rengi 150 ms |
| Çip tıklama | Bankadan cevap satırına layout animasyonu, pop sesi |
| Doğru cevap | Sheet yükselir, Bruno `happy` zıplar, çan sesi, ilerleme çubuğu parlar |
| Yanlış cevap | Cevap alanı yatay sarsılır (6 px, 3 döngü, 300 ms), sheet mercan, kalp kırılır ve düşer, Bruno `oops` sonra cesaretlendirir |
| 3+ kombo | Çubuk bal rengine döner, "3 doğru üst üste" etiketi zıplar, Bruno `surprised` |
| Eşleştirme doğru | İki kart turkuaza parlar, küçülüp söner |
| Eşleştirme yanlış | İki kart mercan renkte sarsılır, geri döner |
| Ders sonu | Konfeti tek patlama, Bruno `celebrate`, istatistikler 120 ms arayla, XP sayacı 800 ms |
| Seri artışı | Çay bardağı dolar, buhar yükselir, sayı odometre gibi döner |
| Path dönüşü | Altıgen bal ile dolar (700 ms), pop, damlacıklar; sıradaki düğüm aktifleşir, Bruno kayarak yer değiştirir |
| Kıyafet değişimi | Eski kıyafet küçülür, duman halkası, yenisi `bouncy` büyür (450 ms) |
| Sayfa geçişi | Onboarding: yöne duyarlı yatay kayma. Uygulama içi: 150 ms opaklık |
| Yapay zekâ düşünüyor | Bruno `thinking` ve üç nokta nabzı |
| Yapay zekâ konuşuyor | Yazı akışı ve `talking` ağzı; bitince yanıttaki `mood` |

## 12. Meslekler ve içerik kapsamı

12 meslek: §6.5'teki tablo.

Tam içerik (Faz 1):

- **Yazılımcı.** Ünite 1 "Daily standup": Ders 1 Standup kalıpları, Ders 2 Engelleri anlatmak, Ders 3 Tahmin ve süre vermek, Senaryo "Standup'ta durumunu anlat". Ünite 2 "Code review" ve Ünite 3 "Teknik mülakat" kilitli başlık olarak görünür.
- **Bilgisayarcı.** Ünite 1 "Help desk çağrısı": Ders 1 Sorunu anlamak, Ders 2 Adım adım yönlendirmek, Ders 3 Talebi kapatmak, Senaryo "Yazıcısı çalışmayan kullanıcıya yardım et". Ünite 2 "Donanım ve parçalar", Ünite 3 "Ağ ve güvenlik" kilitli.
- **Doktor.** Ünite 1 "Hasta karşılama ve anamnez": Ders 1 Hastayı karşılamak, Ders 2 Şikâyeti sormak, Ders 3 Ağrıyı değerlendirmek, Senaryo "Baş ağrısıyla gelen hastadan anamnez al". Ünite 2 "Muayene talimatları", Ünite 3 "Tanı ve tedaviyi açıklamak" kilitli.

Diğer 9 meslek: bir tanıtım dersi ("İlk gün": o mesleğin temel kalıpları, 6 egzersiz), kilitli ünite başlıkları ve dürüst bir "Bu meslek için yeni dersler yakında" notu.

İçerik kuralları:

- Her ders 6–8 egzersiz ve en az 3 farklı tip içerir.
- Her cümle o meslekte gerçekten kurulan bir cümledir.
- Türk öğrenenlerin tipik hataları içerikte işlenir: "I'm agree", "informations", "make a photo", "since" ile geniş zaman, "sympathetic ≠ sempatik", "actually ≠ aktüel", "control ≠ check"; telaffuzda /θ/–/t/, /w/–/v/ ve kelime vurgusu.
- İçerik TypeScript data dosyalarında durur (şema §14.3); backend gelince API'den gelir.

## 13. Yapay zekâ entegrasyon sözleşmesi

Frontend yalnızca `BrunoBrain` arayüzüne bağımlıdır. Faz 1'de `MockBrain`, Faz 2'de `ApiBrain`.

```ts
type BrunoMood =
  | 'idle' | 'wave' | 'listening' | 'thinking' | 'talking'
  | 'happy' | 'surprised' | 'oops' | 'celebrate' | 'proud' | 'sleepy';

interface LearnerContext {
  professionId: ProfessionId;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  goals: GoalId[];
  name: string;
}

interface EvaluateRequest {
  exerciseId: string;
  promptTr?: string;
  promptEn?: string;
  userAnswer: string;
  acceptedAnswers?: string[];
  context: LearnerContext;
}

interface EvaluateResult {
  verdict: 'correct' | 'almost' | 'incorrect';
  score: number;                 // 0–100
  feedbackTr: string;            // en fazla 2 cümle
  corrections: { from: string; to: string; reasonTr: string }[];
  betterVersions: string[];      // daha doğal alternatifler
  mood: BrunoMood;
}

type StreamEvent =
  | { type: 'mood'; mood: BrunoMood }
  | { type: 'token'; text: string }
  | { type: 'goal'; goalId: string; done: boolean }
  | { type: 'done'; message: { id: string; text: string; translationTr?: string } }
  | { type: 'error'; messageTr: string };

interface DebriefResult {
  goals: { id: string; labelTr: string; done: boolean }[];
  score: number;                 // 1–5
  corrections: { from: string; to: string; reasonTr: string }[];
  xp: number;
  mood: BrunoMood;
}

interface EmailReview {
  correctedText: string;
  changes: { from: string; to: string; reasonTr: string }[];
  toneTr: string;                // ton hakkında tek cümle: "Kibar ama biraz dolaylı."
  mood: BrunoMood;
}

interface BrunoBrain {
  evaluate(req: EvaluateRequest, signal?: AbortSignal): Promise<EvaluateResult>;
  reviewEmail(text: string, ctx: LearnerContext, signal?: AbortSignal): Promise<EmailReview>;
  roleplayTurn(scenarioId: string, history: ChatMessage[], userText: string,
               ctx: LearnerContext, signal?: AbortSignal): AsyncIterable<StreamEvent>;
  chat(history: ChatMessage[], userText: string,
       ctx: LearnerContext, signal?: AbortSignal): AsyncIterable<StreamEvent>;
  debrief(scenarioId: string, history: ChatMessage[], ctx: LearnerContext): Promise<DebriefResult>;
  hint(scenarioId: string, history: ChatMessage[], ctx: LearnerContext): Promise<string>;
}
```

Faz 2 için önerilen backend uç noktaları: `POST /api/ai/evaluate`, `POST /api/ai/email-review`, `POST /api/ai/roleplay/:id/turn` (SSE), `POST /api/ai/chat` (SSE), `POST /api/ai/roleplay/:id/debrief`, `POST /api/ai/roleplay/:id/hint`. Backend Gemini'yi sistem talimatı, JSON şema (evaluate, debrief) ve akış (chat, roleplay) ile çağırır. `mood` alanı ya modelin yapılandırılmış çıktısından ya da kuralla (`verdict` → `mood`) üretilir. Model adı Faz 2'de güncel Gemini listesine göre seçilir (düşük gecikmeli Flash sınıfı).

**MockBrain davranışı:** her senaryo için önceden yazılmış diyalog ağacı ve anahtar kelime eşleştirme. `thinking` için 600–1200 ms gecikme, token'lar 20–40 ms arayla akar. Küçük varyasyonlar içerir; test modunda deterministiktir.

## 14. Teknik yapı

### 14.1 Yığın (Kasım 2026 güncel sürümleri)

- Vite 8, React 19.3, TypeScript (strict). TypeScript 7 araç zinciriyle uyumsuzluk çıkarsa builder bir önceki ana sürüme sabitleyebilir.
- React Router 8 (SPA). API'si sürüm değiştirdiği için uygulamadan önce güncel dokümana bakılmalı.
- Motion 14 (`motion/react`).
- Tailwind CSS 4.3 (`@tailwindcss/vite`), token'lar CSS değişkeni olarak.
- Zustand 5 ve `persist` (localStorage): kullanıcı, ilerleme, ayarlar.
- canvas-confetti.
- İkonlar: marka ikonları özel SVG (çay bardağı, bal damlası, altıgen, kalp); genel ikonlar Phosphor (bold ve fill).
- Fontlar: Fontsource variable paketleri (`@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/atkinson-hyperlegible-next`, `@fontsource-variable/atkinson-hyperlegible-mono`); yalnızca latin ve latin-ext alt kümeleri.
- Web Speech API (TTS: `speechSynthesis`, en-US/en-GB sesleri; STT: `SpeechRecognition`), Web Audio (efektler).
- Test: Vitest ve Testing Library (cevap normalizasyonu, store'lar, path kilit mantığı, MockBrain). Görsel doğrulama tarayıcıda ekran görüntüsüyle.
- Kalite: ESLint, Prettier, TypeScript strict.

### 14.2 Klasör yapısı (öneri)

```
bruno/
  docs/
    design/brand-board.html
    superpowers/specs/
  src/
    app/            router, layout'lar, provider'lar, route guard
    design/         tokens.css, motion.ts (yay ve süre sabitleri), sfx.ts
    components/     Button3D, ChoiceCard, WordChip, ProgressBar, FeedbackSheet,
                    HexNode, StatPill, ContextCard, Sheet, SpeechBubble
    mascot/         BrunoMascot.tsx, parts/, outfits/, moods.ts, useBrunoController.ts
    features/
      landing/
      onboarding/
      learn/        path, ünite kartı, sağ ray
      lesson/       oynatıcı, exercises/<tip>, ders sonu, seri ekranı
      bruno-chat/   hub, senaryo, serbest sohbet, e-posta atölyesi
      league/
      profile/
    content/        professions.ts, courses/<meslek>.ts, scenarios/<meslek>.ts
    services/
      ai/           BrunoBrain.ts (tipler), mockBrain.ts, apiBrain.ts (Faz 2 iskeleti)
      content/      ContentService + yerel uygulama
      progress/     ProgressService + mock (kurallar src/lib'den)
      league/       LeagueService + mock rakipler
      profile/      ProfileService + localStorage uygulaması
      speech/       tts.ts, stt.ts (onay adımıyla)
    stores/         userStore.ts, progressStore.ts, settingsStore.ts
    lib/            answerCheck.ts, xp.ts, streak.ts
```

### 14.3 İçerik şeması (öneri)

```ts
interface Profession {
  id: ProfessionId;
  nameTr: string;
  descTr: string;           // "Teknik destek, donanım, ağ"
  outfit: OutfitId;
  brunoTitle: string;       // "Dr. Bruno"
  sampleLine: { en: string; tr: string };
  units: Unit[];
}
interface Unit {
  id: string;
  index: number;
  titleEn: string;
  titleTr: string;
  guide: { patternEn: string; meaningTr: string; noteTr?: string }[];
  lessons: Lesson[];
  scenarioId?: string;
  locked?: boolean;
}
interface Lesson { id: string; titleTr: string; xp: number; exercises: Exercise[] }
type Exercise = IntroEx | ChoiceEx | BuildEx | MatchEx | FillEx | ListenEx | RespondEx | SpeakEx;
```

### 14.4 Performans bütçesi

- İlk yük JS ≤ 200 KB gzip (landing). Ders oynatıcı, senaryo ve lig lazy yüklenir.
- Bruno SVG ≤ 15 KB. Fontlar toplam ≤ 150 KB.
- Yalnızca `transform` ve `opacity` animasyonu.
- LCP < 2.5 sn.
- **60 fps hedef cihazı:** orta segment Android telefon (2021 orta sınıf, Chrome) ve masaüstü Chrome, Edge, Safari. Faz 1'de ölçüm Chrome DevTools'ta 4x CPU yavaşlatma ve mobil görünümle yapılır; gerçek cihaz testi Faz 2 yayın öncesine kalır.
- Bu hedef için sınırlar: ekranda aynı anda en fazla bir Bruno boşta döngüsü oynar (diğerleri görünür alana girince oynar, çıkınca durur); konfeti mobilde en fazla 80 parçacık; layout animasyonu yalnızca kelime çipleri, eşleştirme kartları ve sekme göstergesinde.

### 14.5 Erişilebilirlik

- `<html lang="tr">`; İngilizce içerik `lang="en"` ile işaretlenir (ekran okuyucu doğru telaffuz eder).
- Bruno SVG'si `aria-hidden`; balon metni gerçek metindir.
- Geri bildirim `aria-live="polite"` ile duyurulur.
- Tüm kontroller klavyeyle kullanılır; odak görünür; kontrast AA; reduced motion.

### 14.6 Durum ve servis mimarisi

Ekranlar veriye doğrudan değil, async servis arayüzleri üzerinden erişir. Her servisin Faz 1'de bir mock uygulaması (localStorage'a yazar), Faz 2'de bir API uygulaması olur.

| Servis | Sorumluluk | Faz 1 | Faz 2 |
|---|---|---|---|
| `BrunoBrain` | Değerlendirme, rol yapma, sohbet, e-posta incelemesi | MockBrain | Backend + Gemini |
| `ContentService` | Meslekler, üniteler, dersler, senaryolar | `src/content` data dosyaları | API |
| `ProgressService` | Ders sonucu gönderme; XP, seri, can, bal, rozet, kariyer seviyesi | Kurallar istemcide (`src/lib`) | Sunucu tek doğru kaynak |
| `LeagueService` | Haftalık sıralama ve kademe | Üretilmiş mock rakipler | API |
| `ProfileService` | Ad, meslek, hedefler, ayarlar | localStorage | Hesap API'si |

- Oyun kuralları (XP hesabı, seri, can dolumu, lig yükselmesi) bileşenlerde değil, `src/lib` içindeki saf fonksiyonlardadır ve yalnızca mock servisler tarafından çağrılır. Faz 2'de aynı kurallar sunucuya taşınır; istemci sonucu servisten bekler.
- Ders sonu akışı her iki fazda aynıdır: `ProgressService.submitLesson()` çağrılır, sonuç (kazanılan XP, yeni seri, seviye, rozet) dönene kadar kutlama animasyonu oynar. Faz 1'de sonuç anında döner. Faz 2'de 1.5 sn'yi aşarsa istatistik kartları iskelet gösterir; hata olursa sonuç yerelde kuyruğa alınır ve "İlerlemen kaydedilemedi. Bağlantı gelince tekrar denenecek." mesajı gösterilir.
- Zustand store'ları yalnızca arayüz durumunu ve servislerden gelen verinin önbelleğini tutar.

**Meslek modeli:** Kullanıcının aynı anda bir aktif mesleği vardır ve istediği zaman değiştirebilir.

- Meslek başına tutulanlar: path ilerlemesi, meslek XP'si ve ona bağlı kariyer unvanı ("Junior Yazılımcı").
- Hesap düzeyinde tutulanlar: toplam XP, seri, bal, can, rozetler, günlük hedef.
- Meslektaş ligi aktif mesleğe göre eşleşir. Hafta ortasında meslek değişirse o haftanın ligi değişmez; yeni meslek ligi bir sonraki haftadan başlar.
- Meslek değiştirme onaylı bir eylemdir ve ilerleme kaybolmaz: "Doktor yoluna geçiyorsun. Yazılımcı ilerlemen kayıtlı kalır."

## 15. Kalite ölçütü

Tasarım Dieter Rams'ın on ilkesine göre değerlendirilir. Öncelik sırası: kullanışlı (#2), anlaşılır (#4), olabildiğince az tasarım (#10), dürüst (#6), ayrıntıya kadar özenli (#8). Faz 1 bitince çalışan arayüz bu ilkelere göre denetlenir (`DESIGN-IS-<tarih>/`).

## 16. Builder'a bırakılanlar

- Bileşen iç yapısı, dosya adları, hook tasarımı.
- Egzersiz metinlerinin tam hali (§12'deki ünite ve ders başlıkları ile hata listesi çerçevesinde).
- §6.5'teki 9 kıyafetin çizim detayları (tarif edilen öğelerle; Yazılımcı, Bilgisayarcı ve Doktor kıyafetleri tasarım panosunda çizildi).
- Path zikzak genliği ve düğüm aralıkları.
- Ses efektlerinin frekans ve zarf detayları.
- Mock lig verisi ve kullanıcı adları.

## 17. Verdiğim kararlar

Bunlar benim kararlarım; itiraz edilirse değişir:

1. React + Vite + Motion.
2. Maskot boz ayı, adı Bruno (platformla aynı), 40 meslek geçmişi ve meslek unvanları.
3. Renk: Turkuaz, Bal, Mercan, Mürekkep (İznik ilhamı).
4. Font: Bricolage Grotesque ve Atkinson Hyperlegible Next.
5. Path düğümleri altıgen petek; ders bitince bal ile dolar.
6. Seri ikonu Türk çay bardağı; uyarı "Çayın soğuyor".
7. Lig kademeleri Türk balları (Çiçek → Anzer).
8. Seviye sistemi kariyer unvanları (Stajyer → Uzman).
9. 12 meslek listesi.
10. Türkçe rota adları.
11. Karanlık mod Faz 2'de.
12. Bu bir ürün MVP'si; Faz 1 tamamen frontend ve mock, herkese açık yayınlanmaz.
13. Tüm veri erişimi servis arayüzleri arkasında; oyun kuralları Faz 1'de istemcide, Faz 2'de sunucuda.
14. Tek aktif meslek; ilerleme meslek başına saklanır, seri ve bal hesap düzeyinde.
15. Mikrofon varsayılan kapalı; ilk kullanımda sesin Google'a gittiğini söyleyen onay adımı.
16. E-posta atölyesi Faz 1'de örnek taslaklar ve bilinen hata kuralları ile çalışır; serbest sohbet dürüst bir niyet tablosuyla.
17. 60 fps hedefi orta segment Android ve masaüstü; Faz 1'de DevTools yavaşlatmasıyla ölçülür.
