# Antrenman Defteri, iPhone sürümü

Kaynak `../Antrenman` klasörü. Oradaki değişiklik `npm run hazirla` ile buraya gelir. `www` elle düzenlenmez.

| Komut | Ne yapar |
|---|---|
| `npm run hazirla` | `www` klasörünü kurar |
| `npm test` | Telefon boyutunda, dış bağlantı kapalı dener |
| `node betik/gorsel.mjs` | Mağaza görsellerini yeniler |
| `node betik/simge.mjs` | Simge ve açılış ekranını yeniler |
| `node betik/yayinla.mjs` | GitHub Pages bağlantısını günceller (önce `npm run hazirla`) |

iPhone kısmı `kaynak/yerli.js`. `cap sync` Windows'ta bağlantı izni yüzünden durur, bulut Mac'te çalışır.

## Mağazaya giden yol
1. Klasörü özel bir GitHub deposuna gönder. `Derle` işi (`.github/workflows/derle.yml`) kendiliğinden çalışır.
2. Sanal iPhone görüntüleri `goruntuler` dalında durur. Bu iş Apple üyeliği istemez.
3. Apple Developer Program üyeliğini al (kullanıcı).
4. App Store Connect'te uygulama kaydını aç. Kimlik: `com.antrenmandefteri.app`. İlk yüklemeden sonra değişmez.
5. App Store Connect anahtarını Codemagic'e `Antrenman` adıyla ekle (kullanıcı), sertifika ve profili oluştur.
6. `testflight` işini çalıştır, gerçek iPhone'da dene: bildirim, titreşim, yedek paylaşma, dosyadan yükleme, saat çubuğu rengi, 3B akıcılık.
7. `magaza/metinler.md` ve görselleri gir, gizlilik sayfasını bir adrese koy, incelemeye gönder.

Güncel Xcode ve SDK şartı: https://developer.apple.com/news/upcoming-requirements/
