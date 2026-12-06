import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { AccountError } from '../account/api';
import { removeAccount, signOut } from '../account/session';
import { useAccount } from '../hooks/useAccount';
import { useCopy } from '../i18n';
import { Button, FieldLabel, useUI } from './ui';

/**
 * The optional account, shown only while there is a session. Signing out and deleting never
 * touch the closet, which lives on the phone either way.
 */
export function AccountSettings() {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.settings;
  const { configured, signedIn } = useAccount();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  if (!configured || (!signedIn && !message)) return null;

  async function run(action: () => Promise<unknown>, done?: string) {
    if (busy) return;
    setBusy(true);
    setMessage(undefined);
    try {
      await action();
      setMessage(done);
    } catch (error) {
      if (!(error instanceof AccountError) || error.code !== 'cancelled')
        setMessage(copy.accountFailed);
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(copy.deleteTitle, copy.deleteBody, [
      { text: copy.deleteCancel, style: 'cancel' },
      {
        text: copy.deleteConfirm,
        style: 'destructive',
        onPress: () => void run(removeAccount, copy.accountDeleted),
      },
    ]);
  }

  return (
    <View>
      <FieldLabel>{copy.accountTitle}</FieldLabel>
      {signedIn ? (
        <>
          <Text style={[s.subtitle, { fontSize: 13 }]}>
            {copy.accountSignedIn}
          </Text>
          <View style={[s.wrap, { marginTop: 12 }]}>
            <Button
              secondary
              small
              label={copy.signOut}
              disabled={busy}
              onPress={() => void run(signOut)}
            />
            <Button
              secondary
              small
              label={copy.deleteAccount}
              disabled={busy}
              onPress={confirmDelete}
            />
          </View>
        </>
      ) : null}
      {message ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.ink, fontSize: 13, marginTop: 10 }}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}
