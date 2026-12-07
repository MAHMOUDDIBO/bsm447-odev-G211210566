import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import PodcastCard from '../components/PodcastCard';
import { getSavedPodcasts, removeSavedPodcast } from '../utils/storage';

export default function KaydedilenlerScreen({ navigation }) {
  // 1. DURUM (STATE)
  const [saved, setSaved] = useState([]);

  // 2. KAYDEDİLENLERİ OKU (telefonda saklanan liste)
  const loadSaved = async () => {
    const list = await getSavedPodcasts();
    setSaved(list);
  };

  // Sekmeye her dönüldüğünde listeyi yeniden oku
  // (Detay'da kayıt eklenip çıkarılınca güncel görünsün)
  useEffect(() => {
    loadSaved();
    const unsubscribe = navigation.addListener('focus', loadSaved);
    return unsubscribe;
  }, [navigation]);

  const handleRemove = async (collectionId) => {
    try {
      const nextList = await removeSavedPodcast(collectionId);
      setSaved(nextList);
    } catch (e) {
      console.log(e);
    }
  };

  // 3. EKRAN
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Kaydedilenler</Text>

      <FlatList
        data={saved}
        keyExtractor={(item) => String(item.collectionId)}
        renderItem={({ item }) => (
          <PodcastCard
            podcast={item}
            artworkSize={64}
            onPress={() => navigation.navigate('Detay', { podcast: item })}
            rightAccessory={
              <Pressable
                style={styles.removeButton}
                onPress={() => handleRemove(item.collectionId)}
                hitSlop={8}
              >
                <Ionicons name="bookmark" size={20} color="#f59e0b" />
              </Pressable>
            }
          />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          saved.length > 0 ? <Text style={styles.info}>{saved.length} podcast</Text> : null
        }
        ListEmptyComponent={<Text style={styles.empty}>Henüz kaydedilen podcast yok.</Text>}
      />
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  info: {
    paddingBottom: 4,
    fontSize: 13,
    color: '#71717a',
  },
  removeButton: {
    padding: 6,
  },
  empty: {
    padding: 32,
    textAlign: 'center',
    color: '#a1a1aa',
  },
});
