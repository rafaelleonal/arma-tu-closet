import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCopy } from '../i18n';
import { forgetTryOnPhoto, hasSavedTryOnPhoto } from '../storage/tryOnPhoto';
import {
  hasFittings,
  clearFittings,
  memoryEnabled,
  pauseMemory,
  supportsFittingMemory,
} from '../storage/tryOnLibrary';
import { Toggle } from './Toggle';
import { useUI } from './ui';

export function SavedPhotoSetting() {
  const { palette: p } = useUI();
  const t = useCopy();
  const [photo, setPhoto] = useState(false);
  const [library, setLibrary] = useState(false);
  const [remember, setRemember] = useState<boolean>();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    if (supportsFittingMemory)
      void memoryEnabled().then(
        (value) => {
          if (live) setRemember(value);
        },
        () => {
          if (live) setNotice(t.tryOn.memoryReadFailed);
        },
      );
    void Promise.all([hasSavedTryOnPhoto(), hasFittings()]).then(
      ([saved, trials]) => {
        if (live) {
          setPhoto(saved);
          setLibrary(trials);
        }
      },
    );
    return () => {
      live = false;
    };
  }, [t.tryOn.memoryReadFailed]);
  async function changeMemory(value: boolean) {
    if (busy) return;
    setBusy(true);
    setNotice('');
    try {
      await pauseMemory(!value);
      setRemember(value);
    } catch {
      setNotice(t.tryOn.memoryWriteFailed);
    } finally {
      setBusy(false);
    }
  }
  async function clear(all: boolean) {
    setBusy(true);
    try {
      await clearFittings();
      setLibrary(false);
      if (all) {
        await forgetTryOnPhoto();
        setPhoto(false);
      }
      setNotice(all ? t.settings.tryOnPhotoDeleted : t.tryOn.erased);
    } catch {
      setNotice(t.tryOn.deletionFailed);
    } finally {
      setBusy(false);
    }
  }
  const button = (label: string, all: boolean) => (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={() => void clear(all)}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={{ color: p.rust, fontSize: 14, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <>
      {remember !== undefined && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            minHeight: 44,
            paddingVertical: 8,
          }}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: p.ink, fontSize: 15, fontWeight: '600' }}>
              {t.tryOn.memory}
            </Text>
            <Text style={{ color: p.muted, fontSize: 13, lineHeight: 18 }}>
              {remember ? t.tryOn.memoryInfo : t.tryOn.memoryPaused}
            </Text>
          </View>
          <Toggle
            label={t.tryOn.memory}
            value={remember}
            disabled={busy}
            onChange={(value) => void changeMemory(value)}
          />
        </View>
      )}
      {library && button(t.tryOn.forget, false)}
      {photo && button(t.settings.forgetTryOnPhoto, true)}
      {!!notice && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: p.muted, fontSize: 13 }}
        >
          {notice}
        </Text>
      )}
    </>
  );
}
