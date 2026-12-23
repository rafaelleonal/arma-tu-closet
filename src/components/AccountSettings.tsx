import React, { useState } from 'react';
import { Alert } from 'react-native';
import { AccountError } from '../account/api';
import { removeAccount, signOut } from '../account/session';
import { useAccount } from '../hooks/useAccount';
import { useCopy } from '../i18n';
import { Row, RowGroup } from './settings/rows';

/**
 * The optional account, shown only while there is a session. Signing out and deleting never
 * touch the closet, which lives on the phone either way.
 */
export function AccountSettings() {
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
    <RowGroup>
      {signedIn && (
        <>
          <Row title={copy.accountTitle} value={copy.accountSignedIn} />
          <Row
            action
            title={copy.signOut}
            disabled={busy}
            onPress={() => void run(signOut)}
          />
          <Row
            action
            danger
            title={copy.deleteAccount}
            disabled={busy}
            onPress={confirmDelete}
          />
        </>
      )}
      {!!message && <Row title={message} />}
    </RowGroup>
  );
}
