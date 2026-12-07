import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PodcastCard from '../components/PodcastCard';
import { getSavedPodcasts } from '../utils/storage';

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
    const unsubscribe = navigation.addListener('focus', loadSaved);
    return unsubscribe;
  }, [navigation]);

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
          />
        )}
        contentContainerStyle={styles.listContent}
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
  empty: {
    padding: 32,
    textAlign: 'center',
    color: '#a1a1aa',
  },
});
