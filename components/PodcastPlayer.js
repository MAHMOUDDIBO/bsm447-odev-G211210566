import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import { formatTime, gunOnce } from '../utils/format';
import { fetchPodcastEpisodes } from '../utils/itunesApi';

/**
 * Podcast bölümlerini iTunes Lookup üzerinden getirir ve expo-audio ile uygulama içinde oynatır.
 */
export default function PodcastPlayer({ collectionId }) {
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState(null);

  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch((e) => console.log(e));
  }, []);

  const loadEpisodes = async (isCancelledRef = { current: false }) => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchPodcastEpisodes(collectionId, 10);
      if (isCancelledRef.current) return;
      setEpisodes(list);
      setSelectedEpisode(list[0] || null);
      setLoadedUrl(null);
    } catch (e) {
      console.log(e);
      if (!isCancelledRef.current) {
        setError('Bölümler yüklenemedi.');
      }
    } finally {
      if (!isCancelledRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const isCancelledRef = { current: false };
    loadEpisodes(isCancelledRef);
    return () => {
      isCancelledRef.current = true;
    };
  }, [collectionId]);

  const handleTogglePlay = async (episode = selectedEpisode) => {
    if (!episode?.episodeUrl) return;

    try {
      if (loadedUrl === episode.episodeUrl) {
        if (status.didJustFinish) {
          await player.seekTo(0);
          player.play();
        } else if (status.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      setSelectedEpisode(episode);
      setLoadedUrl(episode.episodeUrl);
      player.replace({ uri: episode.episodeUrl });
      player.play();
    } catch (e) {
      console.log(e);
    }
  };

  const handleSeekBy = async (deltaSeconds) => {
    if (!loadedUrl || !status.isLoaded) return;
    const total = status.duration || selectedEpisode?.durationSeconds || 0;
    const target = Math.max(
      0,
      total > 0
        ? Math.min(total, status.currentTime + deltaSeconds)
        : status.currentTime + deltaSeconds
    );
    try {
      await player.seekTo(target);
    } catch (e) {
      console.log(e);
    }
  };

  const isCurrentLoaded = Boolean(loadedUrl && selectedEpisode?.episodeUrl === loadedUrl);
  const totalDuration =
    isCurrentLoaded && status.duration > 0
      ? status.duration
      : selectedEpisode?.durationSeconds || 0;
  const currentTime = isCurrentLoaded ? status.currentTime : 0;
  const progressPct = totalDuration > 0 ? Math.min(100, (currentTime / totalDuration) * 100) : 0;
  const isPlayingCurrent = isCurrentLoaded && status.playing;
  const isBufferingCurrent = isCurrentLoaded && status.isBuffering && !status.playing;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Bölümleri Dinle</Text>

      {loading && (
        <View style={styles.stateBox}>
          <ActivityIndicator size="small" color="#18181b" />
          <Text style={styles.stateText}>Bölümler yükleniyor...</Text>
        </View>
      )}

      {!loading && error && (
        <View style={styles.stateBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={() => loadEpisodes()}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && episodes.length === 0 && (
        <View style={styles.stateBox}>
          <Text style={styles.stateText}>Oynatılabilir bölüm bulunamadı.</Text>
        </View>
      )}

      {!loading && !error && selectedEpisode && (
        <>
          <View style={styles.playerCard}>
            <Text style={styles.nowLabel}>
              {isPlayingCurrent ? 'Şimdi oynatılıyor' : 'Seçili bölüm'}
            </Text>
            <Text style={styles.episodeTitle} numberOfLines={2}>
              {selectedEpisode.trackName}
            </Text>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>

            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
              <Text style={styles.timeText}>{formatTime(totalDuration)}</Text>
            </View>

            {isCurrentLoaded && !!status.error && (
              <Text style={styles.playerError}>Ses oynatılamadı: {status.error}</Text>
            )}

            <View style={styles.controlsRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.seekButton,
                  (!isCurrentLoaded || !status.isLoaded) && styles.controlDisabled,
                  pressed && styles.pressed,
                ]}
                onPress={() => handleSeekBy(-15)}
                disabled={!isCurrentLoaded || !status.isLoaded}
                accessibilityRole="button"
                accessibilityLabel="15 saniye geri sar"
              >
                <Ionicons name="play-back" size={18} color="#18181b" />
                <Text style={styles.seekText}>15s</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
                onPress={() => handleTogglePlay(selectedEpisode)}
                accessibilityRole="button"
                accessibilityLabel={isPlayingCurrent ? 'Duraklat' : 'Oynat'}
              >
                {isBufferingCurrent ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons
                    name={isPlayingCurrent ? 'pause' : 'play'}
                    size={22}
                    color="#fff"
                  />
                )}
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.seekButton,
                  (!isCurrentLoaded || !status.isLoaded) && styles.controlDisabled,
                  pressed && styles.pressed,
                ]}
                onPress={() => handleSeekBy(15)}
                disabled={!isCurrentLoaded || !status.isLoaded}
                accessibilityRole="button"
                accessibilityLabel="15 saniye ileri sar"
              >
                <Text style={styles.seekText}>15s</Text>
                <Ionicons name="play-forward" size={18} color="#18181b" />
              </Pressable>
            </View>
          </View>

          <View style={styles.episodeList}>
            {episodes.map((ep) => {
              const active = ep.trackId === selectedEpisode.trackId;
              const playingThis = loadedUrl === ep.episodeUrl && status.playing;
              return (
                <Pressable
                  key={String(ep.trackId)}
                  style={({ pressed }) => [
                    styles.episodeRow,
                    active && styles.episodeRowActive,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => handleTogglePlay(ep)}
                  accessibilityRole="button"
                  accessibilityLabel={ep.trackName}
                >
                  <View style={styles.episodeInfo}>
                    <Text
                      style={[styles.episodeName, active && styles.episodeNameActive]}
                      numberOfLines={2}
                    >
                      {ep.trackName}
                    </Text>
                    <Text style={styles.episodeMeta}>
                      {gunOnce(ep.releaseDate)}
                      {ep.durationSeconds > 0 ? ` · ${formatTime(ep.durationSeconds)}` : ''}
                    </Text>
                  </View>
                  <Ionicons
                    name={playingThis ? 'pause-circle' : 'play-circle'}
                    size={28}
                    color={active ? '#d97706' : '#18181b'}
                  />
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#18181b',
    marginBottom: 12,
  },
  stateBox: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    gap: 8,
  },
  stateText: {
    fontSize: 14,
    color: '#71717a',
  },
  errorText: {
    fontSize: 14,
    color: '#b91c1c',
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#18181b',
  },
  retryText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  playerCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  nowLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#d97706',
  },
  episodeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#18181b',
    marginTop: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#e4e4e7',
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#d97706',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  timeText: {
    fontSize: 12,
    color: '#71717a',
    fontVariant: ['tabular-nums'],
  },
  playerError: {
    marginTop: 8,
    fontSize: 12,
    color: '#b91c1c',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 12,
  },
  seekButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#f4f4f5',
  },
  seekText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#18181b',
  },
  controlDisabled: {
    opacity: 0.4,
  },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#18181b',
  },
  pressed: {
    opacity: 0.7,
  },
  episodeList: {
    marginTop: 12,
    gap: 8,
  },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e4e4e7',
  },
  episodeRowActive: {
    borderColor: '#f59e0b',
    backgroundColor: '#fffbeb',
  },
  episodeInfo: {
    flex: 1,
  },
  episodeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#18181b',
  },
  episodeNameActive: {
    color: '#92400e',
  },
  episodeMeta: {
    fontSize: 12,
    color: '#71717a',
    marginTop: 4,
  },
});
