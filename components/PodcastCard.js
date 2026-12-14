import { Pressable, StyleSheet, Text, View } from 'react-native';

import Artwork from './Artwork';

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
      accessibilityRole="button"
      accessibilityLabel={`${podcast.collectionName || ''}, ${podcast.artistName || ''}`}
    >
      <Artwork uri={podcast.artworkUrl100} size={artworkSize} borderRadius={12} />

      <View style={styles.cardText}>
        <Text style={styles.name} numberOfLines={2}>
          {podcast.collectionName}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {podcast.artistName}
        </Text>
        {showGenre && (podcast.language || podcast.primaryGenreName) && (
          <View style={styles.badgesRow}>
            {!!podcast.language && (
              <Text style={styles.languageBadge}>{podcast.language}</Text>
            )}
            {!!podcast.primaryGenreName && (
              <Text style={styles.genre}>{podcast.primaryGenreName}</Text>
            )}
          </View>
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
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  languageBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e',
    backgroundColor: '#fef3c7',
  },
  genre: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '600',
    color: '#3f3f46',
    backgroundColor: '#f4f4f5',
  },
});
