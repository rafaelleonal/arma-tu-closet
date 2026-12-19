import { useEffect, useState } from 'react';
import { savedTryOnPhotoUri } from '../storage/tryOnPhoto';

/**
 * The person's saved photo, to show it waiting in Hoy's mirror. Read again when the fitting room
 * closes, where it can be changed. It is only shown: nothing is copied or sent from here.
 */
export function usePersonPhoto(covered: boolean) {
  const [uri, setUri] = useState<string>();
  useEffect(() => {
    if (covered) return;
    let stale = false;
    void savedTryOnPhotoUri().then((value) => {
      if (!stale) setUri(value);
    });
    return () => {
      stale = true;
    };
  }, [covered]);
  return uri;
}
