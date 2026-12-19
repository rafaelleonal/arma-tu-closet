import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useCopy } from '../../i18n';
import {
  useHairFlow,
  type HairFlow as Flow,
  type MirrorPhoto,
} from '../../hooks/useHairFlow';
import { useTheme } from '../../theme/ThemeProvider';
import { mirrorNight } from '../../theme/atelier';
import { Tenue } from '../Tenue';
import { useFeedback } from '../Feedback';
import { QuietLink } from '../try-on/Mirror';
import { Welcome, Source } from './Welcome';
import { Catalog } from './Catalog';
import { Editor, Guide, Preview } from './editor';
import { Choose, Review } from './Choose';
import { Reference, Library } from './Reference';
import { Result } from './Result';

function Content({ flow, width }: { flow: Flow; width: number }) {
  switch (flow.stage) {
    case 'choose':
      return <Welcome flow={flow} width={width} />;
    case 'source':
      return <Source flow={flow} width={width} />;
    case 'edit':
      return <Editor flow={flow} width={width} />;
    case 'marks':
    case 'guide':
      return <Guide flow={flow} width={width} />;
    case 'legacy':
      return <Choose flow={flow} width={width} />;
    case 'review':
      return <Review flow={flow} width={width} />;
    case 'result':
      return <Result flow={flow} width={width} />;
    case 'library':
      return <Library flow={flow} width={width} />;
    case 'card':
    case 'salon':
      return <Reference flow={flow} width={width} />;
    default:
      return (
        <Catalog
          flow={flow}
          width={width}
          preview={<Preview flow={flow} width={58} />}
          guide={
            <Preview flow={flow} width={Math.min(width * 0.8, 254)} guide />
          }
        />
      );
  }
}

function Status({ flow }: { flow: Flow }) {
  const t = useCopy(),
    { palette: p } = useTheme();
  const { problem, picking } = flow.picker;
  const msg =
    problem === 'camera-denied'
      ? t.photo.cameraDenied
      : problem === 'camera-blocked'
        ? t.photo.cameraBlocked
        : t.capture.photoFailed;
  const loading = picking
    ? t.photo.preparingPreview
    : flow.library.saving
      ? t.hair.saving
      : flow.stage === 'library' && !flow.library.ideas && !flow.library.error
        ? t.hair.reading
        : undefined;
  if (loading)
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        <ActivityIndicator color={p.ink} />
        <Text accessibilityLiveRegion="polite" style={{ color: p.ink }}>
          {loading}
        </Text>
      </View>
    );
  if (!problem) return null;
  return (
    <Text
      accessibilityRole="alert"
      style={{ color: p.ink, textAlign: 'center' }}
    >
      {msg}
    </Text>
  );
}

function Background() {
  const { palette: p } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" aria-hidden>
        <Defs>
          <RadialGradient id="hairGlow" cx="52%" cy="45%" rx="65%" ry="48%">
            <Stop offset="0" stopColor={p.rust} stopOpacity={0.21} />
            <Stop offset="1" stopColor={p.rust} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#hairGlow)" />
      </Svg>
    </View>
  );
}

function Header({ flow, close }: { flow: Flow; close: () => void }) {
  const t = useCopy();
  const { palette: p } = useTheme();
  const showBack = flow.canGoBack;
  const hit = {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        minHeight: 52,
      }}
    >
      {showBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.common.back}
          disabled={flow.library.saving || flow.picker.picking}
          onPress={flow.back}
          style={hit}
        >
          <Text style={{ color: p.ink, fontSize: 32 }}>‹</Text>
        </Pressable>
      )}
      <Tenue size={27} festive={false} />
      <Text
        style={{
          color: p.ink,
          fontWeight: '700',
          fontSize: 20,
          letterSpacing: -1,
          flex: 1,
        }}
      >
        {t.common.appName}
      </Text>
      {flow.stage === 'choose' && (
        <QuietLink
          label={t.hair.versions}
          disabled={flow.picker.picking}
          onPress={() => flow.go('library')}
        />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.common.close}
        disabled={flow.library.saving}
        onPress={close}
        style={hit}
      >
        <Text style={{ color: p.ink, fontSize: 27 }}>×</Text>
      </Pressable>
    </View>
  );
}
export function HairFlow({
  start,
  close,
  insets,
  mirror = [],
}: {
  start: 'choose' | 'library';
  close: () => void;
  insets: EdgeInsets;
  mirror?: MirrorPhoto[];
}) {
  const { reduceMotion } = useFeedback();
  const { palette: p, isDark, christmas } = useTheme();
  const t = useCopy(),
    c = t.hair;
  const flow = useHairFlow(start, close, mirror);
  const { stage, cut, library } = flow;
  const titles: Partial<Record<Flow['stage'], string>> = {
    legacy: c.drawings,
    review: c.before,
    result: c.cuts[cut].name,
    library: c.versions,
    card: c.savedTitle,
  };
  const title = titles[stage];
  const screen = useWindowDimensions();
  const height = screen.height - insets.top - insets.bottom;
  const width = Math.min(screen.width - 36, 410, Math.max(270, height * 0.49));
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={() => {
        if (!library.saving) flow.back();
      }}
    >
      <View
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: isDark && !christmas ? mirrorNight : p.paper,
        }}
      >
        <Background />
        <Header flow={flow} close={close} />
        <ScrollView
          key={stage}
          contentContainerStyle={{
            alignSelf: 'center',
            width,
            flexGrow: 1,
            paddingTop: height < 670 ? 0 : 8,
            paddingBottom: 14,
            gap: height < 670 ? 6 : 12,
            justifyContent:
              stage === 'salon'
                ? 'center'
                : title
                  ? 'space-between'
                  : 'flex-start',
          }}
        >
          {!!title && (
            <Text
              accessibilityRole="header"
              style={{
                textAlign: 'center',
                color: p.ink,
                fontSize: width < 330 ? 25 : 31,
                letterSpacing: -1,
                fontWeight: '700',
              }}
            >
              {title}
            </Text>
          )}
          <Status flow={flow} />
          {!!library.error && (
            <View>
              <Text
                accessibilityRole="alert"
                style={{ color: p.ink, textAlign: 'center' }}
              >
                {c[library.error]}
              </Text>
              {library.error === 'unreadable' && (
                <QuietLink label={t.common.retry} onPress={library.reload} />
              )}
            </View>
          )}
          <Content flow={flow} width={width} />
        </ScrollView>
      </View>
    </Modal>
  );
}
