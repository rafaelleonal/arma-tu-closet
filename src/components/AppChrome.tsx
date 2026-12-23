import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Palette } from '../theme/ThemeProvider';
import { useFeedback } from './Feedback';
import { ChristmasLights } from './christmas/ChristmasLights';
import { Button, useUI } from './ui';
import { WardrobeIcon } from './WardrobeIcon';
import { useCopy } from '../i18n';

export type Tab = 'today' | 'shop' | 'closet' | 'style';

function TabIcon({
  tab,
  day,
  color,
  eye,
}: {
  tab: Tab;
  day: number;
  color: string;
  eye: string;
}) {
  if (tab === 'today') {
    return (
      <Text
        allowFontScaling={false}
        style={{
          color,
          fontSize: 18,
          lineHeight: 22,
          fontWeight: '700',
          fontVariant: ['tabular-nums'],
        }}
      >
        {day}
      </Text>
    );
  }
  if (tab === 'shop')
    return <WardrobeIcon name="tag" size={22} color={color} />;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      {tab === 'closet' ? (
        <Path
          d="M9.5 6a2.5 2.5 0 1 1 4.2 1.8L12 9.2v1.9l9 5.2c1.1.6.7 2.4-.6 2.4H3.6c-1.3 0-1.7-1.8-.6-2.4l9-5.2"
          fill="none"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <>
          <Path
            d="M3 20.5V11a9 9 0 0 1 18 0v9.5q0 .7-.7.7H3.7q-.7 0-.7-.7Z"
            fill={color}
          />
          <Ellipse cx={9.4} cy={10.6} rx={1.15} ry={2.15} fill={eye} />
          <Ellipse cx={14.6} cy={10.6} rx={1.15} ry={2.15} fill={eye} />
        </>
      )}
    </Svg>
  );
}

export function TabBar({
  tab,
  tabs,
  today,
  onChange,
}: {
  tab: Tab;
  tabs: readonly Tab[];
  today: string;
  onChange: (tab: Tab) => void;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const feedback = useFeedback();
  const t = useCopy();
  const labels: Record<Tab, string> = {
    today: t.today.title,
    shop: t.purchase.title,
    closet: t.closet.title,
    style: t.style.title,
  };
  return (
    <SafeAreaView edges={['bottom']} style={styles.tabBar}>
      <View style={styles.tabInner}>
        {tabs.map((value) => {
          const selected = tab === value;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={labels[value]}
              accessibilityState={{ selected }}
              aria-selected={selected}
              key={value}
              onPress={() => {
                if (selected) return;
                feedback.selection();
                onChange(value);
              }}
              style={[styles.tab, selected && styles.tabSelected]}
            >
              <TabIcon
                tab={value}
                day={Number(today.slice(-2))}
                color={
                  selected || value === 'style' ? palette.rust : palette.muted
                }
                eye={palette.white}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  color: selected ? palette.ink : palette.muted,
                  fontWeight: selected ? '700' : '400',
                }}
              >
                {labels[value]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

/** Inline, unlike the notice: it needs a retry action. */
export function SaveErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  if (!message) return null;
  return (
    <View style={styles.error}>
      <Text
        accessibilityRole="alert"
        style={{ color: palette.rust, flex: 1, fontSize: 12 }}
      >
        {message}
      </Text>
      <Button secondary small label={t.common.retryShort} onPress={onRetry} />
    </View>
  );
}

/** Floats over the content so showing or hiding it never moves the buttons under a tap. */
export function FloatingNotice({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  if (!message) return null;
  return (
    <Pressable
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityHint={t.common.tapToClose}
      onPress={onClose}
      style={styles.notice}
    >
      {message === t.notices.outfitSaved && (
        <ChristmasLights height={44} snowOnly />
      )}
      <Text style={{ color: palette.ink, fontSize: 13, lineHeight: 19 }}>
        {message}
      </Text>
    </Pressable>
  );
}

/** Leaving the example deletes the saved outfits that use it, so it asks once. */
export function DemoBanner({ onStart }: { onStart: () => void }) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const [asking, setAsking] = useState(false);
  const t = useCopy();
  const action = (label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={{ fontSize: 13, color: palette.rust, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <View style={[styles.demo, asking && { flexWrap: 'wrap', columnGap: 24 }]}>
      <Text
        accessibilityRole={asking ? 'alert' : undefined}
        style={[
          { color: palette.green, flex: 1, fontSize: 12, lineHeight: 17 },
          asking && {
            flexBasis: '100%',
            paddingTop: 10,
            color: palette.ink,
            fontSize: 13,
          },
        ]}
      >
        {asking ? t.demo.confirm : t.demo.banner}
      </Text>
      {asking ? (
        <>
          {action(t.demo.keep, () => setAsking(false))}
          {action(t.demo.leave, onStart)}
        </>
      ) : (
        action(t.demo.useMine, () => setAsking(true))
      )}
    </View>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    tabBar: {
      paddingHorizontal: 16,
      paddingVertical: 6,
    },
    tabInner: {
      flexDirection: 'row',
      maxWidth: 520,
      alignSelf: 'center',
      width: '100%',
      padding: 5,
      borderRadius: 36,
      backgroundColor: palette.white,
      shadowColor: '#000',
      shadowOpacity: 0.09,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 3,
    },
    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 5,
      gap: 2,
      minHeight: 50,
      borderRadius: 28,
    },
    tabSelected: {
      backgroundColor: palette.wash,
    },
    notice: {
      position: 'absolute',
      left: 16,
      right: 16,
      bottom: 12,
      backgroundColor: palette.wash,
      paddingVertical: 13,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.line,
      shadowColor: '#000',
      shadowOpacity: 0.12,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },
    error: {
      backgroundColor: palette.errorBg,
      flexDirection: 'row',
      gap: 12,
      alignItems: 'center',
      padding: 14,
    },
    demo: {
      backgroundColor: palette.wash,
      paddingHorizontal: 14,
      paddingVertical: 4,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 10,
      gap: 6,
    },
  });
