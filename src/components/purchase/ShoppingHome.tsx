import React, { useContext, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import type { WardrobeItem } from '../../domain';
import { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import { useTryOnRoute } from '../../hooks/useAccount';
import { useCopy } from '../../i18n';
import {
  createMemoryIdeaStore,
  type Idea,
  type IdeaStore,
} from '../../storage/purchaseIdeas';
import { FitScope } from '../fit-notes/FitScope';
import { FitSheet } from '../fit-notes/FitEntry';
import { useUI } from '../ui';
import { IdeaStrip } from './IdeaStrip';
import { MainAction, Says } from './Scene';
import { IdeaHero, WelcomeHero } from './ShopHero';
import { ShoppingFlow, type Open } from './ShoppingFlow';
import type { ClosetSnapshot, PurchaseDraft } from './purchaseDraft';
import { useIdeas } from './useIdeas';
import { useShopCopy } from './useShopCopy';
import { useViewsCopy } from './useViewsCopy';

export type ShoppingProps = ClosetSnapshot & {
  /** Without one, ideas last only while this screen is open. */
  store?: IdeaStore;
  onNotice?: (message: string) => void;
  /** Adds a bought piece; resolves once it is written. Absent in a test closet. */
  onAdd?: (item: WardrobeItem) => Promise<void>;
  onCombine?: (item: WardrobeItem) => void;
};

/** iOS will not open a window while the system's photo picker is still closing. */
const settled = () =>
  new Promise<void>((done) =>
    setTimeout(done, Platform.OS === 'ios' ? 650 : 0),
  );

/** ¿Lo compro? starts and ends here: a photo to begin, and the ideas that wait. */
export function ShoppingHome(props: ShoppingProps) {
  const { onNotice } = props;
  const [store] = useState(() => props.store ?? createMemoryIdeaStore());
  const saved = useIdeas(store);
  const setup = useContext(FitScope);
  const photo = usePurchasePhoto(undefined, 'purchase', setup?.picker);
  const [open, setOpen] = useState<Open>();
  const [sizes, setSizes] = useState(false);
  // Asked for now, so the answer is ready by the time there is a piece to put on.
  useTryOnRoute();
  const t = useCopy();
  const c = useViewsCopy();
  const [latest, ...rest] = saved.ideas;

  async function choose(source: 'camera' | 'library') {
    if (!(await photo.pick(source))) return;
    await settled();
    setOpen({ at: 'sheet', start: 'title', capture: true });
  }
  function take() {
    // The web has no camera of its own here, and the reviews bring their pictures.
    if (Platform.OS === 'web' || setup?.picker) void choose('camera');
    else setOpen({ at: 'camera' });
  }
  const openIdea = ({ id }: Idea) => setOpen({ at: 'idea', id });
  function close() {
    setOpen(undefined);
    photo.clear();
    saved.release();
  }
  return (
    <View style={{ gap: 14 }} testID="purchase-home">
      <Heading onSizes={setup && (() => setSizes(true))} />
      {saved.status === 'failed' && <Unavailable retry={saved.retry} />}
      {latest ? (
        <IdeaHero
          key={latest.id}
          idea={latest}
          crowded={rest.length > 0}
          onOpen={() => openIdea(latest)}
        />
      ) : (
        <>
          <WelcomeHero />
          <Says say={c.cover.say} hint={c.cover.hint} />
        </>
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <MainAction
          grow
          icon="camera"
          label={c.cover.photo}
          disabled={photo.busy}
          onPress={take}
        />
        <MainAction
          grow
          secondary
          icon="photo"
          label={c.cover.capture}
          disabled={photo.busy}
          onPress={() => void choose('library')}
        />
      </View>
      {photo.error && !open && (
        <Text accessibilityRole="alert" style={{ textAlign: 'center' }}>
          {t.purchase[photo.error]}
        </Text>
      )}
      <Without
        onManual={() => setOpen({ at: 'sheet', start: 'missing' })}
        onListing={() =>
          setOpen({ at: 'sheet', start: 'examples', listing: true })
        }
      />
      <IdeaStrip title={c.idea.others} ideas={rest} onOpen={openIdea} />
      {sizes && setup && (
        <FitSheet setup={setup} close={() => setSizes(false)} />
      )}
      {open && (
        <ShoppingFlow
          {...props}
          open={open}
          setOpen={setOpen}
          photo={photo}
          saved={saved}
          keepsIdeas={store.persistent}
          onSave={async (draft: PurchaseDraft) => {
            await saved.save(draft, draft.id);
            onNotice?.(t.purchase.ideaSaved);
          }}
          onClose={close}
        />
      )}
    </View>
  );
}

function Heading({ onSizes }: { onSizes?: () => void }) {
  const { palette: p } = useUI();
  const t = useCopy();
  const shop = useShopCopy();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        minHeight: 44,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 30,
          letterSpacing: -1,
          fontWeight: '600',
          flexShrink: 1,
        }}
      >
        {t.purchase.title}
      </Text>
      {onSizes && (
        <Pressable
          accessibilityRole="button"
          onPress={onSizes}
          style={({ pressed }) => ({
            minHeight: 44,
            justifyContent: 'center',
            paddingHorizontal: 16,
            borderRadius: 22,
            backgroundColor: p.white,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ color: p.ink, fontSize: 15, fontWeight: '600' }}>
            {shop.sizes}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/** Quiet, because a photo is what this screen is for. The sample exists only in development. */
function Without({
  onManual,
  onListing,
}: {
  onManual: () => void;
  onListing: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().cover;
  const { palette: p } = useUI();
  const link = (label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 44,
        paddingHorizontal: 10,
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: p.rust, fontSize: 14, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: -6,
      }}
    >
      {link(c.without, onManual)}
      {process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA !== '1' &&
        link(t.listing.title, onListing)}
    </View>
  );
}

function Unavailable({ retry }: { retry: () => void }) {
  const { palette: p, s } = useUI();
  const t = useCopy();
  return (
    <View style={[s.row, { gap: 12 }]}>
      <Text accessibilityRole="alert" style={[s.subtitle, { flex: 1 }]}>
        {t.purchase.ideasUnavailable}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={retry}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={{ color: p.rust, fontSize: 15 }}>{t.common.retry}</Text>
      </Pressable>
    </View>
  );
}
