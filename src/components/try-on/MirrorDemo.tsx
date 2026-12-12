import React, { useState, useEffect } from 'react';
import { Modal, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { useFeedback } from '../Feedback';
import { QuietLink } from './Mirror';
import { LookViewer } from './LookViewer';

const examples = [
  require('../../../assets/demo/mirror-original.jpg'),
  require('../../../assets/demo/mirror-denim.jpg'),
  require('../../../assets/demo/mirror-blazer.jpg'),
];

export function MirrorDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const copy = useCopy().tryOn;
  const { palette } = useUI();
  const { reduceMotion } = useFeedback();
  const insets = useSafeAreaInsets();
  const names = [copy.original, copy.denim, copy.blazer];
  const looks = examples.map((source, i) => ({
    key: String(i),
    source,
    name: names[i],
    badge: copy.example,
  }));
  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(
      () => setIndex((i) => (i + 1) % examples.length),
      1600,
    );
    return () => clearInterval(interval);
  }, [playing]);
  function close() {
    setPlaying(false);
    setOpen(false);
    setIndex(0);
  }
  return (
    <>
      <QuietLink label={copy.seeExample} onPress={() => setOpen(true)} />
      {open ? (
        <Modal
          animationType={reduceMotion ? 'none' : 'slide'}
          onRequestClose={close}
        >
          <LookViewer
            looks={looks}
            current={String(index)}
            insets={insets}
            onClose={close}
            onPick={(key) => {
              setPlaying(false);
              setIndex(Number(key));
            }}
          >
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <Text style={{ flex: 1, fontWeight: '600', color: palette.ink }}>
                {names[index]}
              </Text>
              <QuietLink
                label={playing ? copy.pause : copy.play}
                onPress={() => setPlaying((value) => !value)}
              />
            </View>
          </LookViewer>
        </Modal>
      ) : null}
    </>
  );
}
