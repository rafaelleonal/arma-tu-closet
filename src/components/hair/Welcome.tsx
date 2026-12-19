import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { HairFlow } from '../../hooks/useHairFlow';
import { useCopy } from '../../i18n';
import { cuts } from '../../storage/hairIdeas';
import { useTheme } from '../../theme/ThemeProvider';
import { useFeedback } from '../Feedback';
import { QuietLink } from '../try-on/Mirror';
import { useSwipe } from '../try-on/useSwipe';
import { GhostScene } from './Art';
import { PhotoActions } from './PhotoActions';
import { Caption } from './Controls';
import { Companion } from './Companion';
import type { Sample as ExampleId } from './editor/samples';
import { Portrait as Sample } from './CatalogPortrait';

type Props = { flow: HairFlow; width: number };
export function Welcome({ flow, width }: Props) {
  const { hair: c } = useCopy();
  const w = c.welcome;
  const { palette: p } = useTheme();
  const { selection } = useFeedback();
  const next = (step = 1) => {
    selection();
    flow.setCut(
      cuts[(cuts.indexOf(flow.cut) + step + cuts.length) % cuts.length],
    );
  };
  const { pan, tap } = useSwipe(next);
  return (
    <View style={{ gap: 8 }}>
      <Text
        style={{
          fontSize: 12,
          letterSpacing: 1.5,
          color: p.muted,
          textTransform: 'uppercase',
          textAlign: 'center',
          fontWeight: '700',
        }}
      >
        {w.section}
      </Text>
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 28,
          lineHeight: 33,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {w.title}
      </Text>
      <View {...pan.panHandlers} style={{ alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${w.changeHair}. ${c.cuts[flow.cut].name}`}
          accessibilityHint={w.changeHair}
          onPress={tap(() => next())}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) =>
            next(nativeEvent.actionName === 'decrement' ? -1 : 1)
          }
        >
          <GhostScene cut={flow.cut} width={Math.min(214, width * 0.61)} />
          <Text
            aria-hidden
            style={{
              position: 'absolute',
              top: 12,
              right: 15,
              color: p.rust,
              fontSize: 26,
            }}
          >
            ✧
          </Text>
          <Text
            aria-hidden
            style={{
              position: 'absolute',
              top: '30%',
              left: 9,
              color: p.rust,
              fontSize: 18,
            }}
          >
            ✧
          </Text>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              right: 4,
              bottom: 10,
              borderRadius: 24,
              width: 44,
              height: 44,
              backgroundColor: p.wash,
              borderColor: p.rust,
              borderWidth: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: p.rust, fontSize: 25 }}>↻</Text>
          </View>
        </Pressable>
      </View>
      <Caption strong>{w.intro[flow.cut]}</Caption>
      <Caption>{w.advice}</Caption>
      <PhotoActions flow={flow} />
      <Pressable
        accessibilityRole="button"
        disabled={flow.picker.picking}
        accessibilityState={{ disabled: flow.picker.picking }}
        onPress={() => flow.example('M06')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          minHeight: 54,
          padding: 6,
        }}
      >
        <View style={{ flexDirection: 'row' }}>
          <Sample id="M06" size={35} />
          <Sample id="F05" size={35} />
        </View>
        <Text style={{ color: p.rust, fontWeight: '600', flexShrink: 1 }}>
          {w.example}
        </Text>
      </Pressable>
      <QuietLink
        label={w.skip}
        disabled={flow.picker.picking}
        onPress={flow.noPhoto}
      />
      <QuietLink
        label={w.legacy}
        disabled={flow.picker.picking}
        onPress={() => flow.go('legacy')}
      />
    </View>
  );
}

export function Source({ flow, width }: Props) {
  const {
    hair: { welcome: c },
  } = useCopy();
  const { palette: p } = useTheme();
  const size = Math.max(44, Math.min(100, (width - 24) / 3));
  const examples: { id: ExampleId; label: string }[] = [
    { id: 'M06', label: c.dark },
    { id: 'F05', label: c.front },
    { id: 'M02', label: c.profile },
  ];
  return (
    <View style={{ gap: 16 }}>
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 26,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {c.source}
      </Text>
      <Companion text={c.sourceAdvice} />
      <PhotoActions flow={flow} />
      {flow.mirror.map((photo, index) => (
        <QuietLink
          key={index}
          label={flow.mirror.length === 1 ? c.mirror : photo.name}
          disabled={flow.picker.picking}
          onPress={() => flow.useMirror(index)}
        />
      ))}
      <Caption strong>{c.samples}</Caption>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        {examples.map(({ id, label }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={label}
            disabled={flow.picker.picking}
            accessibilityState={{ disabled: flow.picker.picking }}
            onPress={() => flow.example(id)}
            style={{
              alignItems: 'center',
              gap: 8,
              flex: 1,
              opacity: flow.picker.picking ? 0.5 : 1,
            }}
          >
            <View style={{ borderRadius: 16, overflow: 'hidden' }}>
              <Sample id={id} size={size} />
              {id === 'M06' && (
                <View
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: p.overlay,
                  }}
                />
              )}
            </View>
            <Caption>{label}</Caption>
          </Pressable>
        ))}
      </View>
      <QuietLink
        label={c.skip}
        disabled={flow.picker.picking}
        onPress={flow.noPhoto}
      />
    </View>
  );
}
