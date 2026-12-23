import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  PanResponder,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  isItemEligible,
  swapOutfitItem,
  type Context,
  type Outfit,
  type WardrobeItem,
} from '../../domain';
import { colorName, useCopy } from '../../i18n';
import { useFeedback } from '../Feedback';
import type { SwapTarget } from '../OutfitSheets';
import { SwapChoices } from './SwapChoices';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

type Session = { target: SwapTarget; history: Outfit[] };
type Commit = (target: SwapTarget, outfit: Outfit) => void;

/** Only Hoy has a live cover behind this sheet. Never save, wear or send a photo here. */
export function useSwapTray(
  items: WardrobeItem[],
  context: Context,
  commit: Commit,
) {
  const [session, set] = useState<Session>();
  const preview = session?.history.at(-1);
  const close = () => {
    if (session && preview && preview.id !== session.target.outfit.id)
      commit(session.target, preview);
    set(undefined);
  };
  return {
    open: (target: SwapTarget) => set({ target, history: [] }),
    preview: preview ?? session?.target.outfit,
    sheet: session ? (
      <SwapTray
        items={items}
        context={context}
        session={session}
        set={set}
        close={close}
      />
    ) : null,
  };
}

function SwapTray({
  items,
  context,
  session,
  set,
  close,
}: {
  items: WardrobeItem[];
  context: Context;
  session: Session;
  set: (next: Session) => void;
  close: () => void;
}) {
  const t = useCopy();
  const { palette: p, s } = useUI();
  const feedback = useFeedback();
  const safe = useSafeAreaInsets();
  const win = useWindowDimensions();
  const [error, fail] = useState('');
  const { target, history } = session;
  const outfit = history.at(-1) ?? target.outfit;
  const slot = target.category;
  const current = outfit.items.find((i) => i.category === slot);
  const options = items.filter(
    (i) => i.category === slot && isItemEligible(i, context),
  );
  const origin = target.outfit.items.find((i) => i.category === slot);
  const order = options.sort(
    (a, b) => Number(b.id === origin?.id) - Number(a.id === origin?.id),
  );
  const width = Math.min(620, win.width - safe.left - safe.right);
  const cell = Math.max(44, Math.floor((width - 64) / 5));
  const height = Math.min(94, Math.max(64, cell * 1.45), win.height * 0.115);
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 28) close();
    },
  });
  function change(id: string) {
    if (id === current?.id) return;
    const result = swapOutfitItem(outfit, slot, id, items, context);
    if (result.status !== 'swapped') {
      fail(t.problems.swap(result.problem, slot));
      return;
    }
    fail('');
    feedback.selection();
    set({ target, history: [...history, result.outfit] });
  }
  const undo = () => {
    fail('');
    feedback.selection();
    set({ target, history: history.slice(0, -1) });
  };
  return (
    <Modal
      transparent
      animationType={feedback.reduceMotion ? 'none' : 'slide'}
      onRequestClose={close}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessible={false} onPress={close} style={{ flex: 1 }} />
        <View
          accessibilityViewIsModal
          style={{
            backgroundColor: p.paper,
            width,
            alignSelf: 'center',
            paddingBottom: Math.max(
              safe.bottom,
              Math.min(34, win.height * 0.04),
            ),
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            boxShadow: [
              { offsetX: 0, offsetY: -3, blurRadius: 16, color: p.ink + '18' },
            ],
          }}
        >
          <View {...pan.panHandlers}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.common.close}
              onPress={close}
              style={{
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  backgroundColor: p.muted,
                  opacity: 0.4,
                  width: 42,
                  height: 5,
                  borderRadius: 3,
                }}
              />
            </Pressable>
            <View
              style={{
                flexDirection: 'row',
                paddingHorizontal: 20,
                gap: 6,
                alignItems: 'center',
                minHeight: 44,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  accessibilityRole="header"
                  style={{
                    fontSize: 20,
                    letterSpacing: -0.55,
                    fontWeight: '600',
                    color: p.ink,
                  }}
                >
                  {t.categories[slot]}
                </Text>
                {current && (
                  <Text
                    numberOfLines={1}
                    accessibilityLiveRegion="polite"
                    style={{ fontSize: 14, lineHeight: 20, color: p.muted }}
                  >
                    {current.name} ·{' '}
                    {t.list(current.colors.map((id) => colorName(t, id)))}
                  </Text>
                )}
              </View>
              {history.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.tryOn.undo}
                  onPress={undo}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    minHeight: 44,
                  }}
                >
                  <WardrobeIcon name="undo" color={p.rust} />
                  <Text
                    style={{ fontSize: 15, color: p.rust, fontWeight: '600' }}
                  >
                    {t.tryOn.undo}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
          {error ? (
            <Text
              accessibilityRole="alert"
              style={[s.subtitle, { paddingHorizontal: 20 }]}
            >
              {error}
            </Text>
          ) : null}
          {order.length > 1 ? (
            <SwapChoices
              order={order}
              current={current}
              cell={cell}
              height={height}
              change={change}
            />
          ) : (
            <Text style={[s.subtitle, { padding: 20 }]}>
              {t.swap.none(context.excludedColors.length > 0)}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}
