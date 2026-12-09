import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import PodcastCard from '../components/PodcastCard';
import { clearSavedPodcasts, getSavedPodcasts, removeSavedPodcast } from '../utils/storage';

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

  const handleClearAll = () => {
    Alert.alert(
      'Tümünü temizle',
      'Kaydedilen tüm podcast\'ler silinsin mi?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              const nextList = await clearSavedPodcasts();
              setSaved(nextList);
            } catch (e) {
              console.log(e);
            }
          },
        },
      ]
    );
  };

  // 3. EKRAN
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Kaydedilenler</Text>
        {saved.length > 0 && (
          <Pressable style={styles.clearButton} onPress={handleClearAll} hitSlop={8}>
            <Text style={styles.clearText}>Temizle</Text>
          </Pressable>
        )}
      </View>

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
        contentContainerStyle={[
          styles.listContent,
          saved.length === 0 && styles.emptyContainer,
        ]}
        ListHeaderComponent={
          saved.length > 0 ? <Text style={styles.info}>{saved.length} podcast</Text> : null
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="bookmark-outline" size={40} color="#a1a1aa" />
            <Text style={styles.empty}>Henüz kaydedilen podcast yok.</Text>
            <Pressable
              style={styles.discoverButton}
              onPress={() => navigation.navigate('Liste')}
            >
              <Text style={styles.discoverText}>Podcast'leri keşfet</Text>
            </Pressable>
          </View>
        }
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#18181b',
  },
  clearButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#b91c1c',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  info: {
    paddingBottom: 4,
    fontSize: 13,
    color: '#71717a',
  },
  removeButton: {
    padding: 6,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  empty: {
    textAlign: 'center',
    fontSize: 15,
    color: '#71717a',
  },
  discoverButton: {
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#18181b',
  },
  discoverText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
