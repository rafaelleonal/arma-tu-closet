import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  useSafeAreaInsets,
  type EdgeInsets,
} from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { QuietLink } from '../try-on/Mirror';
import type { TryOnSession } from '../try-on/session';
import { HairGhost } from './Art';
import { HairFlow } from './HairFlow';

// Paused for the friends beta. Keep the editor and saved references intact.
const showHair = false;

export function HairEntry() {
  return showHair ? <StyleEntry /> : null;
}

export function HairLink(props: React.ComponentProps<typeof MirrorEntry>) {
  return showHair ? <MirrorEntry {...props} /> : null;
}

function StyleEntry() {
  const c = useCopy().hair;
  const { palette: p } = useUI();
  const insets = useSafeAreaInsets();
  const [start, setStart] = useState<'choose' | 'library'>();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 6,
        marginVertical: 14,
        padding: 10,
        backgroundColor: p.wash,
        borderRadius: 22,
      }}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => setStart('choose')}
        style={{
          flexDirection: 'row',
          minWidth: 165,
          flexGrow: 1,
          alignItems: 'center',
          gap: 8,
          paddingTop: 6,
        }}
      >
        <HairGhost cut="bob" size={48} tilt />
        <View>
          <Text style={{ color: p.ink, fontWeight: '700', fontSize: 15 }}>
            {c.title}
          </Text>
          <Text style={{ color: p.muted, fontSize: 13 }}>{c.entry} ›</Text>
        </View>
      </Pressable>
      <QuietLink label={c.versions} onPress={() => setStart('library')} />
      {start && (
        <HairFlow
          start={start}
          close={() => setStart(undefined)}
          insets={insets}
        />
      )}
    </View>
  );
}

function MirrorEntry({
  insets,
  session,
  activeKey,
  uri,
  disabled,
}: {
  insets: EdgeInsets;
  session?: TryOnSession;
  activeKey?: string;
  uri?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const t = useCopy();
  const photos = mirrorPhotos(t.tryOn.original, session, activeKey, uri);
  return (
    <>
      <QuietLink
        label={t.hair.entry}
        disabled={disabled}
        onPress={() => setOpen(true)}
      />
      {open && (
        <HairFlow
          start="choose"
          close={() => setOpen(false)}
          insets={insets}
          mirror={photos}
        />
      )}
    </>
  );
}

function mirrorPhotos(
  original: string,
  session?: TryOnSession,
  activeKey?: string,
  uri?: string,
) {
  const base = session?.originalUri ?? session?.personUri ?? uri;
  const photos = base ? [{ uri: base, name: original }] : [];
  if (session)
    for (const garment of session.garments) {
      const variant = session.variants[garment.key];
      if (variant?.status === 'ready' && !variant.simulated)
        photos.push({ uri: variant.imageUri, name: garment.name });
    }
  const active = selectedPhoto(session, activeKey);
  const index = photos.findIndex((photo) => photo.uri === active);
  if (index > 0) photos.unshift(...photos.splice(index, 1));
  return photos;
}
function selectedPhoto(session?: TryOnSession, activeKey?: string) {
  const selected = activeKey ? session?.variants[activeKey] : undefined;
  return selected?.status === 'ready' && !selected.simulated
    ? selected.imageUri
    : session?.personUri;
}
