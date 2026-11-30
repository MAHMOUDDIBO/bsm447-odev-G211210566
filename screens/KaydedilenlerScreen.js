import { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'kaydedilenler'; // Detay ekranındaki anahtarın aynısı

export default function KaydedilenlerScreen({ navigation }) {
  // 1. DURUM (STATE)
  const [saved, setSaved] = useState([]);

  // 2. KAYDEDİLENLERİ OKU (telefonda saklanan liste)
  const loadSaved = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      setSaved(data ? JSON.parse(data) : []);
    } catch (e) {
      console.log(e);
    }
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
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => navigation.navigate('Detay', { podcast: item })}
          >
            <Image source={{ uri: item.artworkUrl100 }} style={styles.artwork} />

            <View style={styles.cardText}>
              <Text style={styles.name} numberOfLines={2}>{item.collectionName}</Text>
              <Text style={styles.detail} numberOfLines={1}>{item.artistName}</Text>
            </View>
          </Pressable>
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
    width: 64,
    height: 64,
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
  empty: {
    padding: 32,
    textAlign: 'center',
    color: '#a1a1aa',
  },
});
