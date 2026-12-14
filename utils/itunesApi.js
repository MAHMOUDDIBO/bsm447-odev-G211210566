export const LANGUAGES = ['Tümü', 'Türkçe', 'Arapça', 'İngilizce'];

const LANGUAGE_SOURCES = [
  {
    language: 'Türkçe',
    url: 'https://itunes.apple.com/search?limit=25&term=tarih&entity=podcast&country=tr',
  },
  {
    language: 'Arapça',
    url: 'https://itunes.apple.com/search?limit=25&term=%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE&entity=podcast',
  },
  {
    language: 'İngilizce',
    url: 'https://itunes.apple.com/search?limit=25&term=history&entity=podcast',
  },
];

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sunucu hatası: ${response.status}`);
  }
  return response.json();
}

/**
 * Türkçe, Arapça ve İngilizce tarih podcast'lerini paralel çeker,
 * dil etiketi ekler, tekrarları temizler ve dengeli biçimde birleştirir.
 */
export async function fetchAllHistoryPodcasts() {
  const settled = await Promise.allSettled(
    LANGUAGE_SOURCES.map(async ({ language, url }) => {
      const json = await fetchJson(url);
      const results = Array.isArray(json.results) ? json.results : [];
      return results.map((item) => ({ ...item, language }));
    })
  );

  const buckets = settled
    .filter((res) => res.status === 'fulfilled')
    .map((res) => res.value);

  if (buckets.length === 0) {
    throw new Error('Podcast listesi yüklenemedi.');
  }

  // Tüm dillerden karma ve dengeli bir sıra oluştur (round-robin)
  const combined = [];
  const seenIds = new Set();
  const maxLen = Math.max(...buckets.map((list) => list.length));

  for (let i = 0; i < maxLen; i += 1) {
    for (const list of buckets) {
      const item = list[i];
      if (item && !seenIds.has(item.collectionId)) {
        seenIds.add(item.collectionId);
        combined.push(item);
      }
    }
  }

  return combined;
}

/**
 * Seçili podcast'in son bölümlerini ve ses dosyası bağlantılarını getirir.
 */
export async function fetchPodcastEpisodes(collectionId, limit = 10) {
  const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(collectionId)}&entity=podcastEpisode&limit=${limit}`;
  const json = await fetchJson(url);
  const results = Array.isArray(json.results) ? json.results : [];

  return results
    .filter((item) => item.wrapperType === 'podcastEpisode' && item.episodeUrl)
    .map((item) => ({
      trackId: item.trackId,
      trackName: item.trackName || 'İsimsiz bölüm',
      episodeUrl: item.episodeUrl,
      durationSeconds: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 0,
      releaseDate: item.releaseDate || null,
    }));
}
