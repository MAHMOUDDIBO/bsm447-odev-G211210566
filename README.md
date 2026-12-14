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
https://itunes.apple.com/search?limit=25&term=tarih&entity=podcast&country=tr
https://itunes.apple.com/search?limit=25&term=%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE&entity=podcast
https://itunes.apple.com/lookup?id=<collectionId>&entity=podcastEpisode&limit=10
```

Anahtar alan: `collectionId`

## Ekranlar

| Liste | Detay | Kaydedilenler |
|---|---|---|
| ![Liste](screenshots/liste.jpg) | ![Detay](screenshots/detay.jpg) | ![Kaydedilenler](screenshots/kaydedilenler.jpg) |

- **Liste:** Podcast adı, yapımcı ve kapak görseli. Ad/yapımcı bazlı büyük/küçük harfe duyarsız arama, arama temizleme, dil çipleri (Tümü / Türkçe / Arapça / İngilizce), tür çipleriyle süzme ve aşağı çekerek yenileme.
- **Detay:** Dil, tür, bölüm sayısı, son bölüm tarihi ("x gün önce"), Kaydet / Kaydedilenlerden çıkar, "Apple Podcasts'ta aç", "Paylaş" düğmeleri ve uygulama içi bölüm oynatıcısı (`expo-audio`).
- **Kaydedilenler:** Kaydedilen podcast'ler, toplam sayı ve hızlı kaldırma düğmesi; uygulama kapatılıp açılınca da durur.

Gezinme: Liste ve Kaydedilenler alt sekmelerde (Bottom Tab), Detay bunların üstünde Stack ile açılır. Kayıt Detay'a `route.params` ile gönderilir.

## Bağlantılar

- **APK:** [Android APK İndir (EAS Build)](https://expo.dev/artifacts/eas/VIHfoSyQhGeVxWwuvhLO95vrk1hsf3ln8MqN2Rcw09I.apk)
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
components/PodcastPlayer.js    Uygulama içi bölüm listesi ve ses oynatıcısı (expo-audio)
screens/ListeScreen.js         Liste, arama, dil/tür çipleri, yenileme
screens/DetayScreen.js         Detay, kaydet, oynatıcı, Apple Podcasts, paylaş
screens/KaydedilenlerScreen.js Kaydedilenler (AsyncStorage)
utils/format.js                Tarih ve süre biçimlendirme yardımcıları
utils/itunesApi.js             Çok dilli iTunes Search ve bölüm lookup istekleri
utils/storage.js               AsyncStorage kaydetme/okuma yardımcıları
eas.json                       EAS APK derleme yapılandırması
```