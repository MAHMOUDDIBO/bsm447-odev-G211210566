import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Kapak görselini yükler; görsel yoksa veya yüklenemezse yer tutucu ikon gösterir.
 */
export default function Artwork({ uri, size, borderRadius = 12, style }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [uri]);

  if (!uri || hasError) {
    return (
      <View
        style={[
          styles.placeholder,
          { width: size, height: size, borderRadius },
          style,
        ]}
      >
        <Ionicons name="mic-outline" size={Math.round(size * 0.4)} color="#71717a" />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      onError={() => setHasError(true)}
      style={[styles.image, { width: size, height: size, borderRadius }, style]}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: '#e4e4e7',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e4e4e7',
  },
});
