import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// K27-b · Tarih podcast'leri (iTunes Search)
const API_URL = 'https://itunes.apple.com/search?limit=25&term=history&entity=podcast';

export default function ListeScreen({ navigation }) {
  // 1. DURUM (STATE)
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('Tümü');

  // 2. VERİYİ ÇEK
  const loadPodcasts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Sunucu hatası: ${response.status}`);
      }
      const json = await response.json();
      setPodcasts(json.results);
    } catch (e) {
      console.log(e);
      setError('Podcast\'ler yüklenemedi. İnterneti kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPodcasts();
  }, []);

  // Tür çipleri: verideki türler, tekrar etmeden
  const genres = ['Tümü'];
  podcasts.forEach((item) => {
    if (!genres.includes(item.primaryGenreName)) {
      genres.push(item.primaryGenreName);
    }
  });

  // Arama (büyük/küçük harfe duyarsız) + tür süzgeci
  const filtered = podcasts.filter((item) => {
    const nameMatch = item.collectionName.toLowerCase().includes(search.toLowerCase());
    const genreMatch = genre === 'Tümü' || item.primaryGenreName === genre;
    return nameMatch && genreMatch;
  });

  // 3. EKRAN
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Tarih Podcast'leri</Text>

      <TextInput
        style={styles.search}
        placeholder="Podcast ara..."
        value={search}
        onChangeText={setSearch}
      />

      <View>
        <FlatList
          data={genres}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.chipList}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.chip, genre === item && styles.chipActive]}
              onPress={() => setGenre(item)}
            >
              <Text style={[styles.chipText, genre === item && styles.chipTextActive]}>{item}</Text>
            </Pressable>
          )}
        />
      </View>

      {loading && <ActivityIndicator size="large" color="#18181b" style={styles.loader} />}

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retry} onPress={loadPodcasts}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.collectionId)}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => navigation.navigate('Detay', { podcast: item })}
            >
              <Image source={{ uri: item.artworkUrl100 }} style={styles.artwork} />

              <View style={styles.cardText}>
                <Text style={styles.name} numberOfLines={2}>{item.collectionName}</Text>
                <Text style={styles.detail} numberOfLines={1}>{item.artistName}</Text>
                <Text style={styles.genre}>{item.primaryGenreName}</Text>
              </View>
            </Pressable>
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={<Text style={styles.info}>{filtered.length} podcast</Text>}
          ListEmptyComponent={<Text style={styles.empty}>Sonuç bulunamadı.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

// 4. STİLLER
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f5',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#18181b',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  loader: {
    marginTop: 40,
  },
  info: {
    paddingBottom: 8,
    fontSize: 13,
    color: '#71717a',
  },
  errorBox: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#fef2f2',
  },
  errorText: {
    color: '#b91c1c',
    textAlign: 'center',
  },
  retry: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#b91c1c',
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
  search: {
    height: 46,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#e4e4e7',
    fontSize: 16,
    color: '#18181b',
  },
  chipList: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e4e4e7',
  },
  chipActive: {
    backgroundColor: '#18181b',
    borderColor: '#18181b',
  },
  chipText: {
    color: '#3f3f46',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  cardPressed: {
    opacity: 0.6,
  },
  artwork: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#e4e4e7',
  },
  cardText: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#18181b',
  },
  detail: {
    fontSize: 13,
    color: '#71717a',
    marginTop: 4,
  },
  genre: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '600',
    color: '#3f3f46',
    backgroundColor: '#f4f4f5',
  },
  empty: {
    padding: 32,
    textAlign: 'center',
    color: '#a1a1aa',
  },
});
