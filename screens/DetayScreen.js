import { useEffect, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'kaydedilenler'; // Kaydedilenler bu anahtarla telefonda saklanır

// Son bölüm tarihini "x gün önce" biçimine çevirir
const gunOnce = (tarih) => {
  const fark = Date.now() - new Date(tarih).getTime(); // milisaniye
  const gun = Math.floor(fark / (1000 * 60 * 60 * 24));
  if (gun <= 0) {
    return 'Bugün';
  }
  return `${gun} gün önce`;
};

export default function DetayScreen({ route, navigation }) {
  // 1. VERİ: Liste ekranından navigasyon parametresiyle gelen kayıt
  const { podcast } = route.params;
  const [isSaved, setIsSaved] = useState(false);

  // Ekran açılınca: bu podcast daha önce kaydedilmiş mi?
  const checkSaved = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    const list = data ? JSON.parse(data) : [];
    setIsSaved(list.some((item) => item.collectionId === podcast.collectionId));
  };

  useEffect(() => {
    checkSaved();
  }, []);

  // 2. DÜĞMELER
  // Kaydet / Kaydedilenlerden çıkar
  const toggleSave = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      let list = data ? JSON.parse(data) : [];

      if (isSaved) {
        list = list.filter((item) => item.collectionId !== podcast.collectionId);
      } else {
        list.push(podcast);
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      setIsSaved(!isSaved);
    } catch (e) {
      console.log(e);
    }
  };

  const openApple = () => {
    Linking.openURL(podcast.collectionViewUrl);
  };

  // Ek kural 9: kaydın adını ve bağlantısını paylaş
  const sharePodcast = async () => {
    try {
      await Share.share({
        message: `${podcast.collectionName}\n${podcast.collectionViewUrl}`,
      });
    } catch (e) {
      console.log(e);
    }
  };

  // 3. EKRAN
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Kendi başlığımız: Android'de telefon dili Arapça olunca hazır başlık ters çıkıyordu */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#18181b" />
        </Pressable>
        <Text style={styles.headerTitle}>Podcast Detayı</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: podcast.artworkUrl600 }} style={styles.artwork} />

        <Text style={styles.name}>{podcast.collectionName}</Text>
        <Text style={styles.artist}>{podcast.artistName}</Text>

        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tür</Text>
            <Text style={styles.infoValue}>{podcast.primaryGenreName}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bölüm sayısı</Text>
            <Text style={styles.infoValue}>{podcast.trackCount}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Son bölüm</Text>
            <Text style={styles.infoValue}>{gunOnce(podcast.releaseDate)}</Text>
          </View>
        </View>

        <Pressable style={[styles.saveButton, isSaved && styles.saveButtonActive]} onPress={toggleSave}>
          <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={18} color={isSaved ? '#fff' : '#18181b'} />
          <Text style={[styles.saveText, isSaved && styles.saveTextActive]}>
            {isSaved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
          </Text>
        </Pressable>

        <Pressable style={styles.primaryButton} onPress={openApple}>
          <Ionicons name="logo-apple" size={18} color="#fff" />
          <Text style={styles.primaryText}>Apple Podcasts'ta aç</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={sharePodcast}>
          <Ionicons name="share-outline" size={18} color="#18181b" />
          <Text style={styles.secondaryText}>Paylaş</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// 4. STİLLER
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#18181b',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  artwork: {
    width: 220,
    height: 220,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 8,
    backgroundColor: '#e4e4e7',
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#18181b',
    textAlign: 'center',
    marginTop: 20,
  },
  artist: {
    fontSize: 15,
    color: '#71717a',
    textAlign: 'center',
    marginTop: 6,
  },
  infoBox: {
    marginTop: 24,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  infoLabel: {
    fontSize: 15,
    color: '#71717a',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#18181b',
  },
  separator: {
    height: 1,
    backgroundColor: '#f4f4f5',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#f59e0b',
    backgroundColor: '#fff',
  },
  saveButtonActive: {
    backgroundColor: '#f59e0b',
  },
  saveText: {
    color: '#18181b',
    fontSize: 16,
    fontWeight: '700',
  },
  saveTextActive: {
    color: '#fff',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#18181b',
  },
  primaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d4d4d8',
    backgroundColor: '#fff',
  },
  secondaryText: {
    color: '#18181b',
    fontSize: 16,
    fontWeight: '700',
  },
});
