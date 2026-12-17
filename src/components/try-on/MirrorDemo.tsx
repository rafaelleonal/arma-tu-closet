import React, { useState, useEffect } from 'react';
import { Modal, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { useFeedback } from '../Feedback';
import { QuietLink } from './Mirror';
import { LookViewer } from './LookViewer';

const showGenerated = __DEV__ || process.env.EXPO_PUBLIC_TRY_ON_EXAMPLE === '1';

const examples = [
  require('../../../assets/demo/mirror-original.jpg'),
  require('../../../assets/demo/mirror-denim.jpg'),
  require('../../../assets/demo/mirror-blazer.jpg'),
];

export function MirrorDemo() {
  const [sample, setSample] = useState<'demo' | 'generated' | null>(null);
  const copy = useCopy().tryOn;
  const { reduceMotion } = useFeedback();
  const close = () => setSample(null);
  return (
    <>
      <QuietLink label={copy.seeExample} onPress={() => setSample('demo')} />
      {showGenerated && (
        <QuietLink
          label={copy.seeGenerated}
          onPress={() => setSample('generated')}
        />
      )}
      {sample && (
        <Modal
          animationType={reduceMotion ? 'none' : 'slide'}
          onRequestClose={close}
        >
          <ExampleViewer generated={sample === 'generated'} onClose={close} />
        </Modal>
      )}
    </>
  );
}

export function ExampleViewer({
  generated,
  onClose,
}: {
  generated: boolean;
  onClose: () => void;
}) {
  const sources =
    showGenerated && generated
      ? [
          require('../../../assets/demo/tenue-try-on-original.jpg'),
          require('../../../assets/demo/tenue-try-on-result.jpg'),
        ]
      : examples;
  const [index, setIndex] = useState(generated ? 1 : 0);
  const [playing, setPlaying] = useState(false);
  const copy = useCopy().tryOn;
  const { palette } = useUI();
  const insets = useSafeAreaInsets();
  const names = [copy.original, copy.denim, copy.blazer];
  const looks = sources.map((source, i) => ({
    key: String(i),
    source,
    name: names[i],
    badge: generated && i === 1 ? copy.generatedExample : copy.example,
  }));
  const count = sources.length;
  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => setIndex((i) => (i + 1) % count), 1600);
    return () => clearInterval(interval);
  }, [playing, count]);
  return (
    <LookViewer
      looks={looks}
      current={String(index)}
      insets={insets}
      onClose={onClose}
      onPick={(key) => {
        setPlaying(false);
        setIndex(Number(key));
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text style={{ flex: 1, fontWeight: '600', color: palette.ink }}>
          {names[index]}
        </Text>
        <QuietLink
          label={playing ? copy.pause : copy.play}
          onPress={() => setPlaying((value) => !value)}
        />
      </View>
    </LookViewer>
  );
}
