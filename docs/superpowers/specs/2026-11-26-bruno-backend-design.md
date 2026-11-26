# Bruno — Backend ve Hesap Sistemi Tasarım Dokümanı (Faz 2)

Tarih: 2026-11-26 · Durum: taslak, onay bekliyor
İlgili: `docs/superpowers/specs/2026-11-26-bruno-frontend-design.md` (Faz 1 spek; §6 Bruno'nun kişiliği, §9.7 lig, §10 oyunlaştırma, §13 yapay zekâ sözleşmesi, §14.6 servis mimarisi)

## 1. Amaç ve neden

Faz 1'de ön yüz tamamlandı. Bugün bütün veri tarayıcıda (localStorage) duruyor, lig rakipleri üretilmiş, Bruno da hazır yazılmış kurallarla cevap veriyor. Faz 2'nin amacı Bruno'yu gerçek bir ürüne çevirmek:

- Öğrenen bir hesap açar. İlerlemesi her cihazda aynıdır.
- Lig, aynı meslekten gerçek kişilerle haftalık döner.
- Bruno değerlendirmeyi, rol yapmayı, sohbeti ve e-posta incelemesini Gemini ile yapar.

Kullanıcının 2026-11-26 tarihli kararları:

| Konu | Karar |
|---|---|
| Backend | Go + Fiber v3 |
| Veritabanı | MongoDB |
| Yapay zekâ | Gemini; API anahtarını kullanıcı girer, kod hazır olur |
| Giriş | E-posta + şifre ve Google ile giriş |
| E-posta | Cloudflare Email Service SMTP |
| İlerleme | Sunucu esas kaynaktır (XP, can, seri, rozet, ders ilerlemesi, lig) |
| Ön yüz | Bu fazda API'ye bağlanır, yerel ilerleme ilk kayıtta hesaba taşınır |

## 2. Hedefler, hedef dışı, anti-hedefler

### Hedefler

1. `bruno-api`: Fiber v3 + MongoDB ile çalışan, testli, Docker Compose ile tek komutla açılan bir HTTP API.
2. Hesap sistemi: kayıt, giriş, çıkış, oturum yenileme, e-posta doğrulama, şifremi unuttum ve sıfırlama, şifre değiştirme, Google ile giriş, hesap silme.
3. Sunucuda esas ilerleme: ders ve senaryo sonucu, can, bal, kış uykusu, seri, rozet, kariyer seviyesi ve günlük hedef. Kurallar ön yüzdeki `src/lib` ile birebir aynı sonucu verir.
4. Gerçek meslektaş ligi: haftalık gruplar, sıralama, yükselme ve düşme.
5. Gemini entegrasyonu: anahtar girildiği anda çalışır. Anahtar yoksa API bunu açıkça bildirir, ön yüz yerel Bruno'ya döner.
6. Ön yüz: giriş ve kayıt ekranları, Google düğmesi, hesap ayarları; hesaplı kullanıcıda servisler API'ye, misafirde yerel servislere bağlıdır.

### Hedef dışı (bu faz)

E-posta adresi değiştirme, aktif oturum listesi, iki adımlı doğrulama, Apple ile giriş, yönetim paneli, içerik yönetimi (CMS), bildirim ve hatırlatma e-postaları, ödeme, veri dışa aktarma, mobil uygulama, birden fazla API örneğiyle yatay ölçekleme.

### Anti-hedefler (çalışsa bile başarısızlık sayılır)

- Gemini anahtarı veya herhangi bir sır tarayıcıya ya da log'a ulaşır.
- Şifre, token veya yenileme anahtarı düz metin saklanır.
- "Şifremi unuttum" bir e-postanın kayıtlı olup olmadığını belli eder.
- Ağ hatasında tekrar gönderilen bir ders sonucu ikinci kez XP verir.
- Ligde gerçek olmayan rakip gösterilir.
- Gemini kapalı veya hatalıyken ders akışı kilitlenir.
- Misafirin yerel ilerlemesi kayıt sırasında kaybolur.

## 3. Kısıtlar

- **Yığın (2026-11-26 güncel sürümler):** Go 1.27 (makinede kurulu), Fiber v3.7.0, MongoDB 8 (Docker), `go.mongodb.org/mongo-driver/v2` v2.10.1, Gemini için `google.golang.org/genai` v1.79.1, JWT için `golang-jwt/jwt/v5` v5.3.1, şifre için `golang.org/x/crypto/bcrypt`, Google kimlik doğrulaması için `google.golang.org/api/idtoken`. İçerik dışa aktarma betiği ek paket olmadan Node 24 ile çalışır (TS dosyalarını doğrudan okur; denendi).
- **Kendi kalıbın:** Düzen, hata modeli ve kod üslubu `C:\src\backend_projects\kaeu-lms-api` ile aynıdır: `cmd/api`, `internal/<modül>/{controller,service,repository,dto,model}.go`, `internal/httpx` (Türkçe mesajlı `httpx.Error`, merkezi hata işleyici), `internal/config` (ortam değişkenleri), `internal/mail` (`SMTP_HOST=log` geliştirme modu), `slog`, `compose.yaml`, `scripts/start-local.ps1`, Türkçe README. Kod yorumları İngilizce, kullanıcıya giden metinler Türkçe.
- **Cloudflare SMTP:** `smtp.mx.cloudflare.net`, yalnızca 465 numaralı port ve doğrudan TLS (587/STARTTLS çalışmaz). Kullanıcı adı sabit `api_token`, şifre "Email Sending: Edit" izinli bir Cloudflare API token'ıdır. Gönderen alan adı, token'ın ait olduğu Cloudflare hesabında Email Sending'e eklenmiş olmalıdır.
- **Gemini:** Varsayılan model `gemini-3.8-flash`; `GEMINI_MODEL` ile değişir. Anahtar yalnız sunucu ortamında (`GEMINI_API_KEY`) durur.
- **KVKK:** Hesap silme tüm kişisel veriyi kaldırır. IP adresi saklanmaz. Öğrenenin yazdıkları Gemini'ye gider ve bu, arayüzde söylenir (§12.7).
- **Tek örnek:** Hız sınırları bellekte, haftalık lig işi süreç içinde çalışır. Birden fazla örneğe geçilirse ikisi de Redis'e taşınır (hedef dışı).
- **Ön yüz kuralı (Faz 1 §14.6):** Ekranlar veriye servis arayüzleri üzerinden erişir. API servisleri aynı arayüzleri uygular, ekranlar değişmez. Tek istisna senaryo bitişidir (§13.4).

## 4. Yaklaşımlar

### 4.1 Oturum modeli

| | A. Kısa ömürlü JWT + dönen yenileme çerezi (seçildi) | B. Yalnız çerezli sunucu oturumu |
|---|---|---|
| Nasıl | 15 dk'lık erişim JWT'si bellekte, `Authorization: Bearer` başlığında; 30 günlük opak yenileme anahtarı `HttpOnly` çerezde, Mongo'da özetiyle | Her istekte çerezdeki oturum kimliği Mongo'dan okunur |
| Artısı | `kaeu-lms-api` ile aynı. CSRF yalnız yenileme ve çıkış uçlarını ilgilendirir. Mobil istemci yenileme anahtarını gövdede alabilir | İptal anında etkili, kod daha az |
| Eksisi | Erişim token'ı iptalden sonra en çok 15 dk geçerli kalır (oturum kimliği her istekte kontrol edilerek kapatılır, §8.3) | Her mutasyonda CSRF koruması ve her istekte veritabanı turu |

### 4.2 İçeriğin sunucuya ulaşması

| | A. Ön yüz içeriğinden JSON paket üret, backend'e göm (seçildi) | B. İçeriği Mongo'ya taşı, API'den sun | C. İstemci gereken veriyi istekle gönderir |
|---|---|---|---|
| Nasıl | `node scripts/export-content.ts` TS içerikten `bundle.json` ve sürüm özeti üretir; backend `go:embed` ile gömer | İçerik koleksiyonları, ön yüz dersleri API'den çeker | Değerlendirme isteği anahtar kelimeleri, senaryo turu hedefleri taşır |
| Artısı | İçerik tek yerde yazılır, TS doğrulayıcıları korunur. Ön yüz hızlı ve çevrimdışı çalışır. Sunucu ders kimliklerini, kilitleri ve XP'yi doğrular | CMS'e giden yol | En az iş |
| Eksisi | İçerik değişince paket yeniden üretilir; sürüm uyuşmazlığı afişle gösterilir | İçerik yazımı ve doğrulayıcılar yeniden yazılır | Ölçütler istemciden geldiği için hileye açık; gerçek ligle bağdaşmaz |

### 4.3 Misafir ve hesap

| | A. Misafir yerelde dener, hesap senkronlar (seçildi) | B. Hesap zorunlu |
|---|---|---|
| Nasıl | Faz 1 akışı misafir modu olarak kalır. Kayıtta yerel ilerleme bir kez hesaba taşınır | Landing'den sonra önce kayıt |
| Artısı | Denemeden kayıt istemez; kullanıcının "yerel ilerleme taşınsın" kararıyla örtüşür | Tek kod yolu |
| Eksisi | İki servis takımı (yerel ve API) yaşar; ikisi aynı arayüzü uygular | İlk dakikada sürtünme |

Misafirde lig ve Gemini yoktur: lig sayfası hesap açmaya çağırır, Bruno yerel kurallarla cevap verir. Gemini maliyeti yalnız hesaplı kullanıcıda oluşur.

### 4.4 Senaryo (rol yapma)

| | A. Sunucuda senaryo oturumu (seçildi) | B. İstemci geçmişi her turda gönderir, skoru kendisi bildirir |
|---|---|---|
| Nasıl | Oturum Mongo'da; her tur hedefleri sunucuda işaretler; bitişte puanı ve XP'yi sunucu hesaplar | Faz 1 akışının ağ üzerinden aynısı |
| Artısı | XP istemci beyanına dayanmaz; istekler küçük; ipucu sayısı sunucuda | Daha az kod |
| Eksisi | Ön yüzde senaryo bitişi tek çağrıya iner (§13.4) | Skor ve XP sahteye açık, gerçek ligle bağdaşmaz |

### 4.5 Rol yapma turunda Gemini

Seçilen: **önce hedef, sonra cevap.** Tur geldiğinde sunucu (1) içerikteki regex kalıplarıyla ve Gemini'nin yapılandırılmış çıktısıyla karşılanan hedefleri bulur, `goal` olaylarını yollar; (2) karakterdeki İngilizce cevabı akıtır; (3) aynı akışta ayraçtan sonra gelen Türkçe çeviriyi `done` olayına koyar. Alternatif tek JSON akışı token akıtmayı zorlaştırdığı için elendi.

## 5. Mimari

### 5.1 Depo ve düzen

Yeni depo: `C:\src\backend_projects\bruno-api`, Go modülü `bruno-api`.

```
bruno-api/
  cmd/api/main.go                 yapılandırma → Mongo → servisler → Fiber → dinle; zarif kapanış
  internal/
    config/                       ortam değişkenleri, doğrulama, varsayılanlar
    httpx/                        Error, merkezi hata işleyici, istek çözme ve doğrulama, yanıt yardımcıları
    server/                       Fiber uygulaması, ara katmanlar, rotalar, sağlık uçları
    platform/mongox/              istemci, indeksler, test yardımcıları
    platform/clock/               test edilebilir zaman
    auth/                         kayıt, giriş, yenileme, çıkış, doğrulama, sıfırlama, Google, silme
    auth/token/                   erişim JWT'si ve opak anahtarlar
    mail/                         SMTP (doğrudan TLS / STARTTLS) ve log göndericisi, şablonlar
    user/                         profil ve ayarlar
    content/                      gömülü içerik paketi ve sorgular
    progress/rules/               saf oyun kuralları (src/lib'in Go karşılığı)
    progress/                     ilerleme servisi ve deposu
    league/                       gruplar, sıralama, haftalık kapanış
    scenario/                     senaryo oturumları
    ai/                           Gemini istemcisi, istemler, şemalar, AI uçları, kullanım sınırı
  compose.yaml  Dockerfile  .env.example  README.md  docs/API.md  scripts/start-local.ps1
```

### 5.2 İstek akışı

Fiber → ara katmanlar (`requestid`, `recover`, erişim log'u, güvenlik başlıkları, `cors`, hız sınırı) → controller (istek çözme ve doğrulama) → service (kurallar) → repository (Mongo). Hata yanıtı tek biçimdedir:

```json
{ "error": { "code": "invalid_credentials", "message": "E-posta veya şifre hatalı.", "requestId": "..." } }
```

Yanıt alan adları camelCase ve ön yüz tipleriyle (`ProgressSnapshot`, `RewardResult`, `EvaluateResult`, `StreamEvent`…) birebir aynıdır.

## 6. Veri modeli (MongoDB)

| Koleksiyon | Alanlar (özet) | İndeksler |
|---|---|---|
| `users` | `email` (küçük harf), `passwordHash?`, `googleSub?`, `emailVerifiedAt?`, `name`, `profile?` {professionId, level, goals, dailyGoalXp, brunoId, timezone}, `settings` {sound, micConsent}, `createdAt`, `updatedAt` | `email` tekil; `googleSub` tekil, seyrek |
| `sessions` | `userId`, `tokenHash`, `familyId`, `authAt`, `expiresAt`, `revokedAt?`, `userAgent`, `createdAt`, `lastUsedAt` | `tokenHash` tekil; `userId`; `expiresAt` TTL |
| `email_tokens` | `userId`, `purpose` (verify/reset), `tokenHash`, `expiresAt`, `usedAt?` | `tokenHash` tekil; `expiresAt` TTL |
| `progress` | `_id` = userId; `stats` (Faz 1 `ProgressSnapshot.stats` ile aynı); `byProfession`; `league` {week, cohortId, tier, weeklyXp, nextTier?}; `importedAt?`; `version` | `league.cohortId` + `league.weeklyXp` |
| `submissions` | `userId`, `submissionId`, `kind`, `result`, `createdAt` | (`userId`, `submissionId`) tekil; `createdAt` TTL 30 gün |
| `league_cohorts` | `week`, `professionId`, `tier`, `size`, `createdAt`, `finalizedAt?` | (`week`, `professionId`, `tier`, `size`) |
| `scenario_sessions` | `userId`, `scenarioId`, `goalsMet`, `turns` [{role, text, translationTr?, at}], `hintsUsed`, `completedAt?`, `result?`, `expiresAt` | `userId`; `expiresAt` TTL 7 gün |
| `ai_usage` | `userId`, `day`, `count`, `expiresAt` | (`userId`, `day`) tekil; `expiresAt` TTL |

- İlerleme güncellemeleri tek belgede oku-hesapla-yaz döngüsüdür: `version` alanıyla iyimser kilit, çakışmada en çok 3 deneme. İşlem (transaction) gerekmez, Mongo tek düğümde çalışabilir.
- Token'lar ve yenileme anahtarları SHA-256 özetiyle saklanır; ham değer yalnız istemcide veya e-posta bağlantısındadır.

## 7. API uç noktaları

Ön ek `/v1`. "Hesap" sütunu: — herkese açık, ✓ erişim token'ı gerekir, çerez = yenileme çerezi.

| Yöntem ve yol | Hesap | Görev |
|---|---|---|
| `GET /health/live`, `GET /health/ready` | — | Canlılık; Mongo erişimi |
| `GET /v1/meta` | — | İçerik sürümü, `ai.enabled`, `auth.google`, sunucu saati |
| `POST /v1/auth/register` | — | Kayıt (+ isteğe bağlı profil). Oturum açar, doğrulama e-postası yollar |
| `POST /v1/auth/login` | — | E-posta + şifre ile giriş |
| `POST /v1/auth/google` | — | Google kimlik token'ı ile giriş veya kayıt (+ isteğe bağlı profil) |
| `POST /v1/auth/refresh` | çerez | Erişim token'ını yeniler, yenileme anahtarını döndürür |
| `POST /v1/auth/logout` | çerez | Bu oturumu kapatır, çerezi siler |
| `POST /v1/auth/verify-email` | — | Bağlantıdaki token ile e-postayı doğrular |
| `POST /v1/auth/verify-email/resend` | ✓ | Doğrulama e-postasını yeniden yollar |
| `POST /v1/auth/password/forgot` | — | Sıfırlama bağlantısı yollar; yanıt her durumda aynı |
| `POST /v1/auth/password/reset` | — | Token ile yeni şifre; tüm oturumları kapatır |
| `POST /v1/auth/password/change` | ✓ | Mevcut şifreyle değiştirir; diğer oturumları kapatır |
| `GET /v1/me` | ✓ | Kullanıcı, profil, ayarlar |
| `PATCH /v1/me/profile` | ✓ | Ad, meslek, seviye, hedefler, günlük hedef, saat dilimi |
| `PATCH /v1/me/settings` | ✓ | Ses, mikrofon onayı |
| `DELETE /v1/me` | ✓ | Hesabı ve tüm veriyi siler (§8.6) |
| `GET /v1/me/progress` | ✓ | İlerleme özeti |
| `POST /v1/me/progress/lessons` | ✓ | Ders sonucu → `RewardResult` (idempotent, §10.3) |
| `POST /v1/me/progress/hearts/lose` | ✓ | Yanlış cevapta bir can |
| `POST /v1/me/progress/hearts/refill` | ✓ | Balla can doldurma (`full`, `not-enough-honey`) |
| `POST /v1/me/progress/freeze` | ✓ | Kış uykusu satın alma (`limit`, `not-enough-honey`) |
| `POST /v1/me/progress/import` | ✓ | Misafirin yerel ilerlemesini bir kez taşır (§10.5) |
| `GET /v1/me/league` | ✓ | Bu haftanın grubu ve sıralama |
| `POST /v1/scenarios/:scenarioId/sessions` | ✓ | Senaryo oturumu açar |
| `POST /v1/scenarios/sessions/:id/turns` | ✓ | Rol yapma turu (SSE) |
| `POST /v1/scenarios/sessions/:id/hint` | ✓ | İpucu (içerikten; ipucu sayısını artırır) |
| `POST /v1/scenarios/sessions/:id/complete` | ✓ | Değerlendirme + ödül, idempotent |
| `POST /v1/ai/evaluate` | ✓ | `respond` alıştırması değerlendirmesi |
| `POST /v1/ai/email-review` | ✓ | E-posta incelemesi |
| `POST /v1/ai/chat` | ✓ | Serbest sohbet (SSE) |

`docs/API.md` her ucun istek ve yanıt örneğini Türkçe açıklamayla listeler.

## 8. Kimlik doğrulama

### 8.1 Kurallar

- E-posta küçük harfe çevrilir, kenar boşlukları silinir, en çok 254 karakter. Ad 1–40 karakter.
- Şifre en az 8 karakter, en çok 72 bayt (bcrypt sınırı). bcrypt maliyeti 12. Var olmayan e-postayla girişte de sahte bir bcrypt karşılaştırması yapılır (süre farkı e-postayı ele vermez).
- Erişim JWT'si HS256, 15 dk, `sub` = kullanıcı, `sid` = oturum, `auth_time` = son kimlik doğrulama anı. `JWT_SECRET` en az 32 bayt.
- Yenileme anahtarı 32 rastgele bayt (base64url). Çerez: `bruno_rt`, `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/v1/auth`, 30 gün. Her kullanımda yenisiyle değişir; oturumun en uzun ömrü 90 gündür.
- İptal edilmiş bir yenileme anahtarı tekrar kullanılırsa aynı ailedeki bütün oturumlar kapanır (çalınma belirtisi).
- Çerezli uçlar `Origin` başlığını izinli listeyle karşılaştırır.
- Kimliği gereken her istekte oturum kaydının iptal edilmediği kontrol edilir; böylece çıkış ve şifre sıfırlama 15 dk beklemeden etkili olur.

### 8.2 Akışlar

1. **Kayıt:** e-posta, şifre, ad ve isteğe bağlı profil (onboarding verisi). Kayıtlı e-postada "Bu e-posta zaten kayıtlı. Giriş yapmayı dene." döner (hız sınırlı). Oturum hemen açılır, doğrulama e-postası gider. Doğrulanmamış hesap her şeyi kullanır; profilde "E-postanı doğrula" kartı görünür.
2. **E-posta doğrulama:** bağlantı `APP_BASE_URL/eposta-dogrula?token=…`, 48 saat geçerli, tek kullanımlık. Yeniden gönderme saatte en çok 3.
3. **Şifremi unuttum:** her durumda "Bu e-posta kayıtlıysa sıfırlama bağlantısı gönderdik." döner. Bağlantı `APP_BASE_URL/sifre-sifirla?token=…`, 1 saat, tek kullanımlık. Sıfırlama e-postayı da doğrulanmış sayar ve tüm oturumları kapatır. Şifresi olmayan (yalnız Google) hesap bu yolla şifre edinir.
4. **Şifre değiştirme:** mevcut şifre gerekir; bu oturum açık kalır, diğerleri kapanır; "Şifren değişti" bilgi e-postası gider.
5. **Google ile giriş:** ön yüz Google Identity Services ile kimlik token'ı alır; sunucu `idtoken` ile imzayı, `aud` = `GOOGLE_CLIENT_ID`'yi ve `email_verified`'ı doğrular. Eşleştirme sırası: `googleSub` → e-posta → yeni hesap.
   - E-postası eşleşen hesap doğrulanmışsa Google bağlanır.
   - Doğrulanmamışsa Google sahibi gerçek sahip sayılır: hesap doğrulanır, varsa şifre silinir, oturumlar kapanır (önceden açılmış sahte hesapla ele geçirmeyi önler). Kullanıcı isterse "Şifremi unuttum" ile yeni şifre belirler.
6. **Çıkış:** bu oturum kapanır, çerez silinir. Erişim token'ı ön yüz belleğinden atılır.

### 8.3 Hız sınırları (varsayılanlar, ortamdan değişir)

| Uç | Sınır |
|---|---|
| Kayıt | IP başına saatte 5 |
| Giriş | IP başına 15 dk'da 10; e-posta başına 15 dk'da 5 |
| Şifremi unuttum | e-posta başına saatte 3; IP başına saatte 10 |
| Doğrulama yeniden gönderme | kullanıcı başına saatte 3 |
| Yenileme | IP başına dakikada 30 |
| Yapay zekâ | kullanıcı başına dakikada 20, günde 200 |

Aşılınca `429` ve `Retry-After`. IP yalnız bellekteki sayaçta kullanılır, saklanmaz.

### 8.4 Hesap silme

`DELETE /v1/me`; gövdede `confirm: "SİL"`. Şifreli hesapta şifre gerekir. Yalnız Google hesabında oturumun `auth_time` değeri 10 dakikadan yeni olmalıdır; değilse `reauth_required` döner, ön yüz Google ile yeniden giriş ister. Kullanıcı, oturumlar, token'lar, ilerleme, gönderimler, senaryo oturumları ve kullanım sayaçları silinir; "Hesabın silindi" e-postası gider.

## 9. E-posta

- `mail.Sender` arayüzü; üç gönderici: `log` (geliştirme; e-postayı log'a yazar, bağlantı oradan kopyalanır), `smtp` doğrudan TLS (465, Cloudflare), `smtp` STARTTLS (587, başka sağlayıcılar için). Seçim `SMTP_HOST` ve `SMTP_TLS=implicit|starttls` ile yapılır.
- Cloudflare için `.env`: `SMTP_HOST=smtp.mx.cloudflare.net`, `SMTP_PORT=465`, `SMTP_TLS=implicit`, `SMTP_USERNAME=api_token`, `SMTP_PASSWORD=<Email Sending: Edit izinli API token>`, `SMTP_FROM="Bruno <bruno@alanadin.com>"`.
- Şablonlar Türkçe, metin + basit HTML (marka renkleri, tek düğme, görsel yok): e-posta doğrulama, şifre sıfırlama, şifren değişti, hesabın silindi. Bruno'nun sesi Faz 1 §6.3'e uyar: kısa, sıcak, emoji yok.
- Gönderim isteği bekletmez: kayıt ve sıfırlama yanıtı e-postayı arka planda yollar; hata log'lanır, kullanıcıya genel mesaj döner.

## 10. İlerleme (sunucu esas)

### 10.1 Kuralların taşınması

`src/lib` ve `src/services/progress` içindeki kurallar `internal/progress/rules` paketine taşınır: tarih ve gün anahtarı (`dates`), seri (`streak`), can (`hearts`), ödül (`rewards`), kariyer seviyesi (`career`), rozetler (`badges`), yol kilidi (`path` içindeki `nextLessonId`) ve lig kademesi. Ön yüzdeki testlerin örnek girdi ve çıktıları Go tablo testlerine aynen taşınır; iki taraf aynı vakalarda aynı sonucu verir. Ön yüzdeki kurallar misafir modu için kalır.

### 10.2 Zaman

- Gün sınırı kullanıcının saat dilimindedir (`profile.timezone`, tarayıcıdan IANA adı; varsayılan `Europe/Istanbul`). Seri ve günlük hedef bu güne göre hesaplanır.
- Lig haftası herkes için `Europe/Istanbul` saatiyle pazartesi 00:00'da başlar.

### 10.3 Ders sonucu

`POST /v1/me/progress/lessons` gövdesi: `submissionId` (istemcinin ürettiği UUID), `professionId`, `lessonId`, `mistakes`, `maxCombo`, `correct`, `total`, `durationMs`. Sunucu şunları doğrular:

- Ders içerik paketinde o mesleğe ait.
- Ders açık: daha önce tamamlanmış veya yoldaki sıradaki ders.
- `1 ≤ total ≤ dersteki alıştırma sayısı`, `0 ≤ correct ≤ total`, `0 ≤ maxCombo ≤ total`, `0 ≤ mistakes ≤ 50`, `durationMs ≥ 10 000`.

Aynı `submissionId` tekrar gelirse ilk sonuç aynen döner, ödül ikinci kez verilmez. Tekrar oynanan ders normal ödül verir (Faz 1 kararı).

### 10.4 Can, bal, kış uykusu

Kurallar Faz 1 ile aynı: 5 can, 4 saatte bir dolar; doldurma 50 bal ve doluyken reddedilir (`full`); kış uykusu 40 bal, en çok 2. Yanlış cevapta ön yüz `hearts/lose` çağırır.

### 10.5 Yerel ilerlemenin taşınması

`POST /v1/me/progress/import`; hesap başına bir kez, hesap açıldıktan sonraki 24 saat içinde ve sunucudaki ilerleme boşken kabul edilir. Değerler temizlenir ve sınırlanır: toplam XP en çok 2000, bal en çok 300, seri en çok 60 gün, kış uykusu en çok 2; ders ve rozet kimlikleri içerikte olmalıdır. Taşınan XP bu haftanın ligine sayılmaz.

### 10.6 Ağ hatası

Ders sonucu gönderilemezse ön yüz sonucu yerel kuyruğa alır, "İlerlemen kaydedilemedi. Bağlantı gelince tekrar denenecek." der ve bağlantı gelince aynı `submissionId` ile yeniden yollar (Faz 1 §14.6).

## 11. Lig

- **Grup:** (hafta, aktif meslek, kademe) başına en çok 30 kişi. Kullanıcı haftanın ilk XP'sini kazandığında açık bir gruba katılır; boş yer yoksa yeni grup açılır. Hafta ortasında meslek değişirse grup değişmez; yeni meslek bir sonraki haftadan geçerlidir (Faz 1 §14.6).
- **Kademe:** Çiçek → Kestane → Çam → Karakovan → Anzer, hesap düzeyinde. Yeni hesap Çiçek'ten başlar.
- **Sıralama:** grubun üyeleri haftalık XP'ye göre sıralanır; eşitlikte önce XP'ye ulaşan önde. Satırda ad, Bruno kimliğinden üretilen baş harf ve XP görünür; e-posta asla görünmez.
- **Kapanış:** hafta bitince her grup bir kez kapanır (süreç içi zamanlayıcı her 10 dakikada kontrol eder; lig sayfası açılınca da tetiklenir; `finalizedAt` ile tek seferlik). Sıralamada ilk 7'deki ve XP'si 0'dan büyük olanlar bir kademe yükselir. Grup en az 13 kişiyse son 5 düşer. O hafta XP kazanmayan üyeler de bir kademe düşer. Kademeler sınırların dışına çıkmaz.
- **Az kişi:** grupta tek başına veya birkaç kişiyken gerçek sayı gösterilir: "Bu hafta liginde 3 kişisiniz." Rakip uydurulmaz.
- **Misafir:** lig sayfası "Ligde yarışmak için hesap aç" der.

## 12. Yapay zekâ (Gemini)

### 12.1 Yapılandırma

`GEMINI_API_KEY` (boşsa yapay zekâ kapalı), `GEMINI_MODEL` (varsayılan `gemini-3.8-flash`), `AI_RATE_PER_MINUTE`, `AI_DAILY_LIMIT`. Sunucu açılışta anahtarın varlığını log'a yazar, değerini asla yazmaz.

### 12.2 İstemci katmanı

`ai.Model` arayüzü iki işlem sunar: yapılandırılmış üretim (JSON şema) ve metin akışı. Gerçek uygulama `genai` istemcisini sarar; testlerde sahte model kullanılır. Yapılandırılmış çağrılar için 20 sn, akışlar için 45 sn zaman aşımı. İstemci bağlantıyı kopardığında Gemini çağrısı da iptal edilir. Sohbet ve rol yapmada gecikmeyi düşürmek için düşük düşünme düzeyi kullanılır (`ThinkingConfig{ThinkingLevel: genai.ThinkingLevelLow}`); değerlendirme ve incelemede modelin varsayılanı kalır.

### 12.3 İstemler

Sistem talimatı Faz 1 §6'dan kurulur: Bruno'nun kimliği ve kişiliği, konuşma kuralları (açıklama Türkçe, pratik İngilizce, balon başına en çok 2 kısa cümle, emoji yok, sahte övgü yok, insan olduğunu iddia etmez), öğrenen bağlamı (meslek, seviye, hedefler, ad) ve güvenlik kuralları (tıbbi ve hukuki senaryolarda dil pratiği uyarısı). İstemler `internal/ai/prompts` altında ayrı dosyalardadır ve testlerle sabitlenir.

### 12.4 Uçlar ve davranış

| Uç | Girdi | Gemini | Çıktı ve kural |
|---|---|---|---|
| `evaluate` | `exerciseId`, `answer` (≤ 500 karakter) | JSON şema: verdict, score, feedbackTr, corrections, betterVersions | Sunucu alıştırmayı içerikten bulur. Anahtar kelime grupları taban kuraldır: her grup karşılanmadıysa sonuç `incorrect` olur, Gemini düzeltmeleri yine gösterir. `mood` verdict'ten kuralla türetilir |
| `email-review` | metin (≤ 5000 karakter) | JSON şema: correctedText, changes, toneTr | Değişiklik varsa `oops`, yoksa `happy` |
| `chat` (SSE) | son 12 mesaj, yeni mesaj (≤ 1000 karakter) | metin akışı | Türkçe cevap akar; sondaki ayraçtan sonra gelen ifade listesi (`phrases`) `done` olayına konur |
| senaryo turu (SSE) | kullanıcı metni (≤ 600 karakter); oturumda en çok 30 tur | (1) JSON şema: karşılanan hedefler; (2) metin akışı | §4.5. Hedefler regex ∪ Gemini; cevap karakterde İngilizce akar; ayraçtan sonraki Türkçe çeviri `done.message.translationTr` olur |
| senaryo ipucu | — | yok | İlk karşılanmamış hedefin içerikteki ipucu |
| senaryo bitişi | — | JSON şema: kullanıcı turlarındaki düzeltmeler | Puan = round(karşılanan / toplam × 5), en az 1; XP Faz 1 formülüyle (ipucu sayısı dahil); ödül bir kez verilir |

### 12.5 Akış biçimi (SSE)

Her olay `event: <type>` ve `data: <StreamEvent JSON>` satırlarıyla gelir; olay sırası Faz 1 MockBrain ile aynıdır: `mood: thinking` → (`goal`…) → `mood: talking` → `token`… → `mood: <son>` → `done`. Hata `error` olayıyla biter ve Türkçe mesaj taşır.

### 12.6 Anahtar yokken ve hata olunca

- Anahtar yoksa AI uçları `503 ai_unavailable` ("Bruno'nun yapay zekâsı şu an kapalı.") döner ve `/v1/meta` `ai.enabled=false` der; ön yüz yerel Bruno'yu kullanır.
- Gemini hata verirse veya zaman aşımına uğrarsa: `evaluate` anahtar kelime taban kuralıyla sonuç verir (geri bildirimde "Bruno şu an kısa değerlendirme yapabiliyor" der), akışlar `error` olayıyla biter ve ön yüz tekrar deneme düğmesi gösterir. Ders akışı hiçbir durumda kilitlenmez.
- Günlük sınır dolunca `429 ai_limit` ("Bugünlük Bruno ile pratik hakkın doldu. Yarın devam edelim.").

### 12.7 Gizlilik

Öğrenenin cevapları ve mesajları Gemini'ye gider. Yapay zekâ ekranlarında kısa bir not bunu söyler: "Yazdıkların değerlendirme için Google Gemini'ye gönderilir." İsteğe yalnız ad, meslek, seviye ve hedefler eklenir; e-posta eklenmez. Gemini API'nin ücretsiz katmanında Google içerikleri ürün geliştirme için kullanabilir; canlı ortamda faturalandırması açık bir proje kullanılmalıdır (README'de yazılır).

## 13. Ön yüz değişiklikleri

### 13.1 Altyapı

- `src/services/api/client.ts`: `VITE_API_URL` tabanlı `fetch` sarmalayıcısı. Erişim token'ı yalnız bellekte. `401` gelince tek seferlik yenileme (eşzamanlı isteklerde tek yenileme), sonra isteği bir kez tekrarlar. Hatalar `ApiError(code, message, status)` olur; mesaj Türkçe gösterilir.
- `src/services/api/sse.ts`: `fetch` gövdesinden SSE çözümleyip `AsyncIterable<StreamEvent>` üretir; `AbortSignal` destekler.
- Uygulama açılışında `refresh` denenir: başarılıysa hesap, değilse misafir modu.
- İçerik sürümü: dışa aktarma betiği `src/content/version.ts` üretir. `/v1/meta` farklı sürüm söylerse "Bruno'nun yeni sürümü hazır. Sayfayı yenile." afişi çıkar.

### 13.2 Servis seçimi

Hesaplı kullanıcıda `ProgressService`, `ProfileService`, `LeagueService` ve (`ai.enabled` ise) `BrunoBrain` API uygulamalarına geçer; misafirde Faz 1 yerel uygulamaları kalır. Ekran bileşenleri değişmez.

### 13.3 Yeni ekranlar ve değişen yerler

- Rotalar: `/giris`, `/kayit`, `/sifremi-unuttum`, `/sifre-sifirla`, `/eposta-dogrula`. Faz 1 marka diline uyar (Bruno balonu, 3B düğmeler, mobil önce).
- "Google ile devam et" düğmesi (Google Identity Services; `VITE_GOOGLE_CLIENT_ID`) giriş ve kayıt ekranlarında.
- Onboarding'in son adımı "Profilini kaydet": kayıt formu ve Google düğmesi, altında "Şimdilik misafir devam et". Kayıtta onboarding verisi profile, yerel ilerleme `import` ile hesaba geçer.
- Landing ve uygulama kabuğu: "Giriş yap" bağlantısı; hesaplıyken kabukta çıkış.
- Profil: "Hesap" kartı (e-posta, doğrulama durumu ve yeniden gönderme, şifre değiştirme, çıkış, hesabı silme onayı).
- Lig: hesaplıda gerçek sıralama ve boş durum; misafirde hesap açma çağrısı.
- Sohbet ve e-posta atölyesi: Gemini açıkken "önizleme" notları kalkar, gizlilik notu görünür.

### 13.4 Senaryo bitişi

Bugün `ScenarioPage` önce `brain.debrief`, sonra `submitScenario` çağırıyor. Hesaplı modda puan ve XP sunucuda tek adımda hesaplandığı için ikisi tek çağrıya iner: `finishScenario(...) → { debrief, reward }`. Misafirde yerel debrief ve yerel ödül aynı fonksiyonun arkasında kalır.

## 14. Yapılandırma (`.env.example`)

| Değişken | Örnek / varsayılan | Not |
|---|---|---|
| `HTTP_ADDR` | `127.0.0.1:8080` | |
| `APP_BASE_URL` | `http://localhost:5173` | E-posta bağlantıları |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Virgülle |
| `MONGO_URI`, `MONGO_DB` | `mongodb://127.0.0.1:27018`, `bruno` | Compose portu |
| `JWT_SECRET` | (en az 32 bayt) | Zorunlu |
| `COOKIE_SECURE` | `true` | |
| `SMTP_HOST` | `log` | Cloudflare için §9 |
| `SMTP_PORT`, `SMTP_TLS`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM` | `465`, `implicit`, `api_token`, —, — | |
| `GOOGLE_CLIENT_ID` | (boşsa Google girişi kapalı) | Ön yüzde `VITE_GOOGLE_CLIENT_ID` ile aynı |
| `GEMINI_API_KEY` | (boşsa yapay zekâ kapalı) | Kullanıcı girer |
| `GEMINI_MODEL` | `gemini-3.8-flash` | |
| `AI_RATE_PER_MINUTE`, `AI_DAILY_LIMIT` | `20`, `200` | |

Ön yüz: `VITE_API_URL=http://localhost:8080`, `VITE_GOOGLE_CLIENT_ID`.

## 15. Test stratejisi

- **Kurallar:** ön yüz testlerinden taşınan tablo testleri (seri, can, ödül, kariyer, rozet, yol kilidi, lig kapanışı).
- **Servisler:** sahte saat, sahte e-posta göndericisi, sahte Gemini modeliyle birim testleri.
- **Depo ve uçlar:** gerçek MongoDB'ye karşı entegrasyon testleri (Compose'daki `mongo`; `MONGO_TEST_URI` yoksa atlanır) ve Fiber `app.Test` ile uç testleri: kayıt → doğrulama → giriş → yenileme → yenileme anahtarının ikinci kullanımı → çıkış; şifre sıfırlama; ders sonucu ve aynı `submissionId` ile tekrar; lig kapanışı.
- **E-posta:** doğrudan TLS göndericisi süreç içi sahte bir TLS SMTP sunucusuna karşı test edilir.
- **Gemini:** istem ve şema çözümleme testleri sahte modelle; anahtar ortamda varsa çalışan, isteğe bağlı tek bir canlı test.
- **Ön yüz:** API istemcisi (tek yenileme, tekrar), SSE çözümleyici, servis seçimi için Vitest; akışlar tarayıcıda uçtan uca (kayıt → log'dan doğrulama bağlantısı → ders → lig → çıkış → şifre sıfırlama).

## 16. Geliştirme ve çalıştırma

- `compose.yaml`: `mongo` (MongoDB 8, `127.0.0.1:27018`, kalıcı birim) ve `api` (Dockerfile ile; `--profile api`). Geliştirmede API genelde `go run ./cmd/api` ile çalışır.
- `scripts/start-local.ps1`: Mongo'yu açar, `.env`'i yükler, API'yi başlatır.
- README (Türkçe): kurulum, `.env`, Cloudflare SMTP adımları (alan adını Email Sending'e ekleme, token izni), Google OAuth istemcisi (Web uygulaması; yetkili JavaScript kaynağı `http://localhost:5173`), Gemini anahtarı, içerik paketini yenileme komutu, test komutları.

## 17. Builder'a bırakılanlar

İstem metinlerinin son hali, e-posta şablonlarının görünümü, Fiber ara katmanlarının ayrıntılı ayarı, Mongo indeks adları, `docs/API.md` biçimi, ekranların yerleşimi (Faz 1 bileşenleriyle).

## 18. Verdiğim kararlar

1. Oturum: 15 dk JWT + dönen yenileme çerezi; `kaeu-lms-api` ile aynı kalıp.
2. İçerik tek kaynak kalır (ön yüz TS); sunucu dışa aktarılan paketi gömer.
3. Misafir modu kalır; lig ve Gemini yalnız hesapta.
4. Senaryolar sunucu oturumuyla yürür; puan ve XP sunucuda.
5. Kayıtta "bu e-posta kayıtlı" açıkça söylenir (kullanılabilirlik; hız sınırıyla), şifremi unuttumda söylenmez.
6. Doğrulanmamış hesap uygulamayı kullanır; doğrulama zorunlu değil, hatırlatılır.
7. Google eşleştirmesinde doğrulanmamış hesabın şifresi silinir (önceden açılmış hesapla ele geçirmeye karşı).
8. Hesap silme kalıcıdır; yalnız Google hesabında 10 dakikalık yeniden doğrulama istenir.
9. Lig grupları meslek ve kademeye göre, 30 kişi; az kişide rakip uydurulmaz; 0 XP'li üye düşer.
10. Taşınan yerel ilerleme sınırlanır ve bu haftanın ligine sayılmaz.
11. Ders sonucunda hata sayısı istemci beyanıdır (ders motoru istemcide); sunucu sınırları ve ders kilidini doğrular. Tam sunucu tarafı ders oturumu bu fazın dışında.
12. Varsayılan model `gemini-3.8-flash`; değerlendirmede anahtar kelime grupları taban kural.
13. IP adresi saklanmaz; hız sınırları ve lig zamanlayıcısı tek örnek varsayar.
