# Geçmişin Sesi · Tarih Podcast'leri

BSM447 Mobil Programlama dönem ödevi.

| | |
|---|---|
| **Öğrenci No** | G211210566 |
| **Konu** | K27 · Podcast ve Sesli Kitap (iTunes Search) |
| **Varyant** | b · Tarih podcast'leri |
| **Ek kural** | 9 · Paylaş: Detay ekranındaki "Paylaş" düğmesi podcast'in adını ve bağlantısını paylaşır |
| **Kalıcı veri yöntemi** | AsyncStorage (`@react-native-async-storage/async-storage`) |

## API

```
https://itunes.apple.com/search?limit=25&term=history&entity=podcast
```

Anahtar alan: `collectionId`

## Ekranlar

| Liste | Detay | Kaydedilenler |
|---|---|---|
| ![Liste](screenshots/liste.jpg) | ![Detay](screenshots/detay.jpg) | ![Kaydedilenler](screenshots/kaydedilenler.jpg) |

- **Liste:** Podcast adı, yapımcı ve kapak görseli. Büyük/küçük harfe duyarsız arama ve tür çipleriyle süzme.
- **Detay:** Tür, bölüm sayısı, son bölüm tarihi ("x gün önce"), Kaydet / Kaydedilenlerden çıkar, "Apple Podcasts'ta aç" ve "Paylaş" düğmeleri.
- **Kaydedilenler:** Kaydedilen podcast'ler; uygulama kapatılıp açılınca da durur.

Gezinme: Liste ve Kaydedilenler alt sekmelerde (Bottom Tab), Detay bunların üstünde Stack ile açılır. Kayıt Detay'a `route.params` ile gönderilir.

## Bağlantılar

- **APK:** _eklenecek_
- **Ekran kaydı (en fazla 1 dk):** _eklenecek_

## Çalıştırma

```
npm install
npx expo start
```

## Klasör yapısı

```
App.js                         Navigasyon (Stack + Bottom Tab)
screens/ListeScreen.js         Liste, arama, tür çipleri
screens/DetayScreen.js         Detay, kaydet, Apple Podcasts, paylaş
screens/KaydedilenlerScreen.js Kaydedilenler (AsyncStorage)
```