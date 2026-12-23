import { useState } from 'react';
import { AccountError } from '../account/api';
import { signInWithApple } from '../account/session';

export function useTryOnSignIn() {
  const [signing, setSigning] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);
  async function signIn() {
    if (signing) return;
    setSigning(true);
    setSignInFailed(false);
    try {
      await signInWithApple();
    } catch (error) {
      // Closing Apple's sheet is a choice, not a failure.
      if (!(error instanceof AccountError) || error.code !== 'cancelled')
        setSignInFailed(true);
    } finally {
      setSigning(false);
    }
  }
  return { signing, signInFailed, signIn };
}
