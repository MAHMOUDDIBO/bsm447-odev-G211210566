import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'kaydedilenler';

/**
 * Kaydedilen podcast listesini AsyncStorage'dan okur.
 */
export async function getSavedPodcasts() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.log(e);
    return [];
  }
}

/**
 * Verilen podcast'in kaydedilip kaydedilmediğini döndürür.
 */
export async function isPodcastSaved(collectionId) {
  const list = await getSavedPodcasts();
  return list.some((item) => item.collectionId === collectionId);
}

/**
 * Podcast'i kaydedilenlere ekler veya varsa çıkarır; yeni durumu (boolean) döndürür.
 */
export async function toggleSavedPodcast(podcast) {
  const list = await getSavedPodcasts();
  const exists = list.some((item) => item.collectionId === podcast.collectionId);
  const nextList = exists
    ? list.filter((item) => item.collectionId !== podcast.collectionId)
    : [...list, podcast];

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
  return !exists;
}

/**
 * Verilen podcast'i kaydedilenlerden çıkarır ve güncel listeyi döndürür.
 */
export async function removeSavedPodcast(collectionId) {
  const list = await getSavedPodcasts();
  const nextList = list.filter((item) => item.collectionId !== collectionId);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
  return nextList;
}

/**
 * Kaydedilen tüm podcast'leri temizler.
 */
export async function clearSavedPodcasts() {
  await AsyncStorage.removeItem(STORAGE_KEY);
  return [];
}
