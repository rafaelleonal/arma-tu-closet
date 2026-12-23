import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Context, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import {
  createMemoryIdeaStore,
  type Idea,
  type IdeaStore,
} from '../../storage/purchaseIdeas';
import { WardrobeIcon } from '../WardrobeIcon';
import { useUI } from '../ui';
import { IdeaStrip } from './IdeaStrip';
import { PurchaseSheet } from './PurchaseSheet';
import type { PurchaseDraft } from './purchaseDraft';
import { useIdeas } from './useIdeas';

export type ClosetSnapshot = { items: WardrobeItem[]; context: Context };
type Props = ClosetSnapshot & {
  /** Without one, ideas last only while this screen is open. */
  store?: IdeaStore;
  onNotice?: (message: string) => void;
};

/** Read-only by construction: this flow never receives an updater or an outfit action. */
export function PurchaseEntry({ store, onNotice, ...closet }: Props) {
  const [ideaStore] = useState(() => store ?? createMemoryIdeaStore());
  const saved = useIdeas(ideaStore);
  const [open, setOpen] = useState<{ draft?: PurchaseDraft }>();
  const { palette: p, s } = useUI();
  const copy = useCopy();
  const t = copy.purchase;
  async function save(draft: PurchaseDraft) {
    await saved.save(draft, draft.id);
    onNotice?.(t.ideaSaved);
  }
  async function remove(id: string) {
    try {
      await saved.remove(id);
    } catch {
      onNotice?.(t.ideaNotRemoved);
    }
  }
  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen({})}
        style={({ pressed }) => [
          s.row,
          {
            minHeight: 64,
            paddingHorizontal: 14,
            gap: 12,
            borderRadius: 22,
            backgroundColor: p.wash,
            paddingVertical: 8,
            marginBottom: 16,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <WardrobeIcon name="camera" size={26} color={p.ink} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text
            style={{
              color: p.ink,
              fontWeight: '600',
              fontSize: 18,
              lineHeight: 23,
              letterSpacing: -0.3,
            }}
          >
            {t.title}
          </Text>
          <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
            {t.entryHint}
          </Text>
        </View>
        <WardrobeIcon name="next" size={17} color={p.muted} />
      </Pressable>
      {saved.status === 'failed' && (
        <View style={[s.row, { marginBottom: 16, gap: 12 }]}>
          <Text accessibilityRole="alert" style={[s.subtitle, { flex: 1 }]}>
            {t.ideasUnavailable}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={saved.retry}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={{ color: p.rust, fontSize: 15 }}>
              {copy.common.retry}
            </Text>
          </Pressable>
        </View>
      )}
      <IdeaStrip
        ideas={saved.ideas}
        onOpen={(idea: Idea) =>
          void saved.open(idea).then((draft) => setOpen({ draft }))
        }
      />
      {open && (
        <PurchaseSheet
          {...closet}
          initialDraft={open.draft}
          keepsIdeas={ideaStore.persistent}
          onSaveDraft={save}
          onDiscardDraft={(id) => void remove(id)}
          onClose={() => {
            setOpen(undefined);
            saved.release();
          }}
        />
      )}
    </>
  );
}
