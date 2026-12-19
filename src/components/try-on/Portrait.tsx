import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

// The full photo stays visible. Extend only the margins when the camera and frame differ.
export function Portrait({
  uri,
  onLoad,
  onError,
}: {
  uri: string;
  onLoad?: () => void;
  onError?: () => void;
}) {
  const source = { uri };
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
    >
      <Image
        accessible={false}
        source={source}
        resizeMode="cover"
        blurRadius={30}
        fadeDuration={0}
        style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.18 }] }]}
      />
      <Image
        accessible={false}
        source={source}
        resizeMode="contain"
        fadeDuration={0}
        style={StyleSheet.absoluteFill}
        onLoad={onLoad}
        onError={onError}
      />
    </View>
  );
}
