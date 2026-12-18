import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useCopy } from '../i18n';
import { forgetTryOnPhoto, hasSavedTryOnPhoto } from '../storage/tryOnPhoto';
import { useUI } from './ui';

/** Shown only while the fitting room keeps the person's photo; deleting it is one tap. */
export function SavedPhotoSetting() {
  const { palette } = useUI();
  const t = useCopy();
  const [saved, setSaved] = useState(false);
  const [deleted, setDeleted] = useState(false);
  useEffect(() => {
    let alive = true;
    void hasSavedTryOnPhoto().then((value) => {
      if (alive) setSaved(value);
    });
    return () => {
      alive = false;
    };
  }, []);
  if (deleted)
    return (
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: palette.muted, fontSize: 12 }}
      >
        {t.settings.tryOnPhotoDeleted}
      </Text>
    );
  if (!saved) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        void forgetTryOnPhoto().then(() => {
          setSaved(false);
          setDeleted(true);
        })
      }
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={{ color: palette.rust, fontSize: 13, fontWeight: '600' }}>
        {t.settings.forgetTryOnPhoto}
      </Text>
    </Pressable>
  );
}
