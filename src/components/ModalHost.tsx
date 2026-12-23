import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Modal, Platform, View } from 'react-native';
import { useFeedback } from './Feedback';

type Close = React.RefObject<() => void>;
const Host = createContext<Close | undefined>(undefined);

/**
 * One window for a flow that changes screens. iOS does not present a `Modal` while another one is
 * closing and leaves a blank screen, so the window stays and only what is inside it changes.
 */
export function ModalHost({ children }: { children: React.ReactNode }) {
  const { reduceMotion } = useFeedback();
  const close = useRef(() => {});
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      transparent
      onRequestClose={() => close.current()}
    >
      <Host.Provider value={close}>{children}</Host.Provider>
    </Modal>
  );
}

/** A window of its own or, right inside a `ModalHost`, a screen of that window. */
export function ModalScreen({
  children,
  onRequestClose,
  animation,
  transparent = false,
  background,
}: {
  children: React.ReactNode;
  onRequestClose: () => void;
  animation: 'slide' | 'fade';
  transparent?: boolean;
  /** Covers what is behind when the screen is not a sheet: a host is transparent. */
  background?: string;
}) {
  const { reduceMotion } = useFeedback();
  const hostRef = useContext(Host);
  useEffect(() => {
    if (hostRef) hostRef.current = onRequestClose;
  }, [hostRef, onRequestClose]);
  // What opens on top of this screen needs its own window.
  const content = <Host.Provider value={undefined}>{children}</Host.Provider>;
  if (hostRef)
    return (
      <View
        style={{ flex: 1, backgroundColor: background }}
        accessibilityViewIsModal={Platform.OS === 'ios'}
      >
        {content}
      </View>
    );
  return (
    <Modal
      animationType={reduceMotion ? 'none' : animation}
      transparent={transparent}
      onRequestClose={onRequestClose}
    >
      {content}
    </Modal>
  );
}
