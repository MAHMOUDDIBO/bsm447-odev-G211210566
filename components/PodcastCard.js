import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * Liste ve Kaydedilenler ekranlarında ortak kullanılan podcast kartı.
 */
export default function PodcastCard({
  podcast,
  onPress,
  showGenre = false,
  artworkSize = 80,
  rightAccessory = null,
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <Image
        source={{ uri: podcast.artworkUrl100 }}
        style={[styles.artwork, { width: artworkSize, height: artworkSize }]}
      />

      <View style={styles.cardText}>
        <Text style={styles.name} numberOfLines={2}>
          {podcast.collectionName}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {podcast.artistName}
        </Text>
        {showGenre && !!podcast.primaryGenreName && (
          <Text style={styles.genre}>{podcast.primaryGenreName}</Text>
        )}
      </View>

      {rightAccessory}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
});
