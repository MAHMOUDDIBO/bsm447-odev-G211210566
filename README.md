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

- **Liste:** Podcast adı, yapımcı ve kapak görseli. Ad/yapımcı bazlı büyük/küçük harfe duyarsız arama, arama temizleme, tür çipleriyle süzme ve aşağı çekerek yenileme.
- **Detay:** Tür, bölüm sayısı, son bölüm tarihi ("x gün önce"), Kaydet / Kaydedilenlerden çıkar, "Apple Podcasts'ta aç" ve "Paylaş" düğmeleri.
- **Kaydedilenler:** Kaydedilen podcast'ler, toplam sayı ve hızlı kaldırma düğmesi; uygulama kapatılıp açılınca da durur.

Gezinme: Liste ve Kaydedilenler alt sekmelerde (Bottom Tab), Detay bunların üstünde Stack ile açılır. Kayıt Detay'a `route.params` ile gönderilir.

## Bağlantılar

- **APK:** [Android APK İndir (EAS Build)](https://expo.dev/artifacts/eas/aTo0tdDFbAN2AlfFfiK338EBezJ1UsmsUmLYTfulcrA.apk)
- **Ekran kaydı (en fazla 1 dk):** _eklenecek_

## Çalıştırma

```
npm install
npx expo start
```

Android APK oluşturmak için:

```
npx eas-cli@latest build --platform android --profile preview
```

## Klasör yapısı

```
App.js                         Navigasyon (Stack + Bottom Tab) ve StatusBar
components/Artwork.js          Kapak görseli ve yer tutucu bileşeni
components/PodcastCard.js      Ortak podcast kartı bileşeni
screens/ListeScreen.js         Liste, arama, yenileme, tür çipleri
screens/DetayScreen.js         Detay, kaydet, Apple Podcasts, paylaş
screens/KaydedilenlerScreen.js Kaydedilenler (AsyncStorage)
utils/storage.js               AsyncStorage kaydetme/okuma yardımcıları
eas.json                       EAS APK derleme yapılandırması
```