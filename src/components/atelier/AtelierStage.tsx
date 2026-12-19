import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';
import { LogoGhost } from '../LogoGhost';
import { ChristmasLights } from '../christmas/ChristmasLights';

export function AtelierStage({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  const { palette } = useTheme();
  const { width, height } = useWindowDimensions();
  const size = Math.min(375, width - 16, height * 0.55);
  const t = useCopy();
  return (
    <>
      <View style={styles.brand}>
        <LogoGhost size={21} />
        <Text style={[styles.name, { color: palette.ink }]}>
          {t.common.appName}
        </Text>
      </View>
      <View
        aria-hidden
        pointerEvents="none"
        style={{ width: size, height: size * 0.8 }}
      >
        <ChristmasLights height={size * 0.8} snowOnly />
        {children}
      </View>
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          {subtitle}
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  name: { fontSize: 21, fontWeight: '700', letterSpacing: -1 },
  copy: { paddingHorizontal: 24, alignItems: 'center', gap: 7, marginTop: 12 },
  title: {
    fontSize: 25,
    fontWeight: '600',
    letterSpacing: -1,
    textAlign: 'center',
  },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
});
