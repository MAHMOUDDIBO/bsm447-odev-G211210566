import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Artwork from '../components/Artwork';
import PodcastPlayer from '../components/PodcastPlayer';
import { gunOnce } from '../utils/format';
import { isPodcastSaved, toggleSavedPodcast } from '../utils/storage';

export default function DetayScreen({ route, navigation }) {
  // 1. VERİ: Liste ekranından navigasyon parametresiyle gelen kayıt
  const { podcast } = route.params;
  const [isSaved, setIsSaved] = useState(false);

  // Ekran açılınca: bu podcast daha önce kaydedilmiş mi?
  const checkSaved = async () => {
    const savedState = await isPodcastSaved(podcast.collectionId);
    setIsSaved(savedState);
  };

  useEffect(() => {
    checkSaved();
    const unsubscribe = navigation.addListener('focus', checkSaved);
    return unsubscribe;
  }, [navigation, podcast.collectionId]);

  // 2. DÜĞMELER
  // Kaydet / Kaydedilenlerden çıkar
  const toggleSave = async () => {
    try {
      const nextSaved = await toggleSavedPodcast(podcast);
      setIsSaved(nextSaved);
    } catch (e) {
      console.log(e);
    }
  };

  const openApple = async () => {
    const url = podcast.collectionViewUrl;
    if (!url) {
      Alert.alert('Bağlantı yok', 'Bu podcast için Apple Podcasts bağlantısı bulunamadı.');
      return;
    }
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        Alert.alert('Açılamadı', 'Apple Podcasts bağlantısı bu cihazda açılamıyor.');
        return;
      }
      await Linking.openURL(url);
    } catch (e) {
      console.log(e);
      Alert.alert('Hata', 'Bağlantı açılırken bir sorun oluştu.');
    }
  };

  // Ek kural 9: kaydın adını ve bağlantısını paylaş
  const sharePodcast = async () => {
    try {
      const message = podcast.collectionViewUrl
        ? `${podcast.collectionName}\n${podcast.collectionViewUrl}`
        : podcast.collectionName;
      await Share.share({ message });
    } catch (e) {
      console.log(e);
    }
  };

  // 3. EKRAN
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Kendi başlığımız: Android'de telefon dili Arapça olunca hazır başlık ters çıkıyordu */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Geri dön"
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={24} color="#18181b" />
        </Pressable>
        <Text style={styles.headerTitle}>Podcast Detayı</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Artwork
          uri={podcast.artworkUrl600 || podcast.artworkUrl100}
          size={220}
          borderRadius={20}
          style={styles.artwork}
        />

        <Text style={styles.name}>{podcast.collectionName}</Text>
        <Text style={styles.artist}>{podcast.artistName}</Text>

        <View style={styles.infoBox}>
          {!!podcast.language && (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Dil</Text>
                <Text style={styles.infoValue}>{podcast.language}</Text>
              </View>
              <View style={styles.separator} />
            </>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tür</Text>
            <Text style={styles.infoValue}>{podcast.primaryGenreName || 'Bilinmiyor'}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bölüm sayısı</Text>
            <Text style={styles.infoValue}>{podcast.trackCount ?? '-'}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Son bölüm</Text>
            <Text style={styles.infoValue}>{gunOnce(podcast.releaseDate)}</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            isSaved && styles.saveButtonActive,
            pressed && styles.buttonPressed,
          ]}
          onPress={toggleSave}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
        >
          <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={18} color={isSaved ? '#fff' : '#18181b'} />
          <Text style={[styles.saveText, isSaved && styles.saveTextActive]}>
            {isSaved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
          onPress={openApple}
          accessibilityRole="button"
          accessibilityLabel="Apple Podcasts'ta aç"
        >
          <Ionicons name="logo-apple" size={18} color="#fff" />
          <Text style={styles.primaryText}>Apple Podcasts'ta aç</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          onPress={sharePodcast}
          accessibilityRole="button"
          accessibilityLabel="Paylaş"
        >
          <Ionicons name="share-outline" size={18} color="#18181b" />
          <Text style={styles.secondaryText}>Paylaş</Text>
        </Pressable>

        <PodcastPlayer collectionId={podcast.collectionId} />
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
    alignSelf: 'center',
    marginTop: 8,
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 14,
  },
  infoLabel: {
    fontSize: 15,
    color: '#71717a',
  },
  infoValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '600',
    color: '#18181b',
  },
  buttonPressed: {
    opacity: 0.75,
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
