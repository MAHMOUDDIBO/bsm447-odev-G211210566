import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import PodcastCard from '../components/PodcastCard';
import { getSavedPodcasts } from '../utils/storage';

// K27-b · Tarih podcast'leri (iTunes Search)
const API_URL = 'https://itunes.apple.com/search?limit=25&term=history&entity=podcast';

export default function ListeScreen({ navigation }) {
  // 1. DURUM (STATE)
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('Tümü');
  const [savedIds, setSavedIds] = useState(() => new Set());

  const loadSavedIds = async () => {
    const list = await getSavedPodcasts();
    setSavedIds(new Set(list.map((item) => item.collectionId)));
  };

  // 2. VERİYİ ÇEK
  const loadPodcasts = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Sunucu hatası: ${response.status}`);
      }
      const json = await response.json();
      const results = Array.isArray(json.results) ? json.results : [];
      setPodcasts(results);
      if (genre !== 'Tümü' && !results.some((item) => item.primaryGenreName === genre)) {
        setGenre('Tümü');
      }
    } catch (e) {
      console.log(e);
      setError('Podcast\'ler yüklenemedi. İnterneti kontrol edin.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPodcasts();
    loadSavedIds();
    const unsubscribe = navigation.addListener('focus', loadSavedIds);
    return unsubscribe;
  }, [navigation]);

  // Tür çipleri: verideki türler, tekrar etmeden
  const genres = ['Tümü'];
  podcasts.forEach((item) => {
    if (item.primaryGenreName && !genres.includes(item.primaryGenreName)) {
      genres.push(item.primaryGenreName);
    }
  });

  // Arama (büyük/küçük harfe duyarsız, ad ve yapımcı) + tür süzgeci
  const query = search.trim().toLowerCase();
  const filtered = podcasts.filter((item) => {
    const nameMatch = (item.collectionName || '').toLowerCase().includes(query);
    const artistMatch = (item.artistName || '').toLowerCase().includes(query);
    const genreMatch = genre === 'Tümü' || item.primaryGenreName === genre;
    return (nameMatch || artistMatch) && genreMatch;
  });

  // 3. EKRAN
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Tarih Podcast'leri</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#71717a" />
        <TextInput
          style={styles.searchInput}
          placeholder="Podcast veya yapımcı ara..."
          placeholderTextColor="#71717a"
          returnKeyType="search"
          clearButtonMode="never"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color="#71717a" />
          </Pressable>
        )}
      </View>

      {genres.length > 1 && (
        <View>
          <FlatList
            data={genres}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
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
      )}

      {loading && <ActivityIndicator size="large" color="#18181b" style={styles.loader} />}

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retry} onPress={() => loadPodcasts()}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.collectionId)}
          renderItem={({ item }) => (
            <PodcastCard
              podcast={item}
              showGenre
              onPress={() => navigation.navigate('Detay', { podcast: item })}
              rightAccessory={
                savedIds.has(item.collectionId) ? (
                  <Ionicons name="bookmark" size={18} color="#f59e0b" />
                ) : null
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadPodcasts(true)}
              tintColor="#18181b"
            />
          }
          ListHeaderComponent={<Text style={styles.info}>{filtered.length} podcast</Text>}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.empty}>Sonuç bulunamadı.</Text>
              {(query.length > 0 || genre !== 'Tümü') && (
                <Pressable
                  style={styles.resetButton}
                  onPress={() => {
                    setSearch('');
                    setGenre('Tümü');
                  }}
                >
                  <Text style={styles.resetText}>Filtreleri temizle</Text>
                </Pressable>
              )}
            </View>
          }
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#e4e4e7',
  },
  searchInput: {
    flex: 1,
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
  emptyBox: {
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  empty: {
    textAlign: 'center',
    color: '#a1a1aa',
  },
  resetButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#18181b',
  },
  resetText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});
