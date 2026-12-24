import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatPrice } from '../../domain/purchasePrice';
import { useCopy } from '../../i18n';
import type { Idea } from '../../storage/purchaseIdeas';
import { STICKER_PAPER } from '../../theme/palettes';
import { ModalScreen } from '../ModalHost';
import { Sheet } from '../Sheet';
import { FloatingButton } from '../try-on/Mirror';
import { Portrait } from '../try-on/Portrait';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';
import { ideaName } from './IdeaStrip';
import { StoreLink } from './PurchaseLink';
import { FootLabel, MainAction, Says } from './Scene';
import { IdeaPicture } from './ShopHero';
import { useShopCopy } from './useShopCopy';
import { useViewsCopy } from './useViewsCopy';

/** The price is what is left to weigh; then, whether there are pictures to look at. */
function hintOf(
  { price, views, uri }: Idea,
  c: ReturnType<typeof useViewsCopy>['idea'],
) {
  const pictures = views?.length ? c.seen : uri ? c.unseen : undefined;
  const parts = [price && formatPrice(price), pictures].filter(Boolean);
  return parts.join(' · ') || undefined;
}

/** A saved idea waits for one decision. Its pictures are already made: looking sends nothing. */
export function IdeaPage({
  idea,
  onWear,
  onEdit,
  onBuy,
  onDrop,
  onClose,
  children,
}: {
  idea: Idea;
  onWear: () => void;
  onEdit: () => void;
  /** Absent in a test closet, which is read-only. */
  onBuy?: () => void;
  onDrop: () => Promise<void>;
  onClose: () => void;
  /** A sheet over the page; beside it they would share the height of the window. */
  children?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { palette: p } = useUI();
  const t = useCopy();
  const c = useViewsCopy().idea;
  const shop = useShopCopy();
  const views = idea.views ?? [];
  const [shown, setShown] = useState(views[0]?.uri);
  const [dropping, setDropping] = useState(false);
  const wearable = !views.length && !!idea.uri;
  const picture = Math.max(250, height - insets.top - insets.bottom - 390);
  return (
    <ModalScreen
      animation="slide"
      background={p.paper}
      onRequestClose={onClose}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        style={{ backgroundColor: p.paper }}
      >
        <View
          style={{
            height: picture + insets.top,
            overflow: 'hidden',
            backgroundColor: views.length ? p.art : STICKER_PAPER,
          }}
        >
          <IdeaPicture idea={idea} uri={shown} height={picture} />
          {shown && shown !== idea.uri && (
            <FootLabel text={t.tryOn.approximate} />
          )}
          <View
            style={{
              position: 'absolute',
              top: insets.top + 8,
              left: 16,
              right: 16,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <FloatingButton label={t.common.back} onPress={onClose}>
              <WardrobeIcon name="back" size={21} color={p.ink} />
            </FloatingButton>
            <FloatingButton label={shop.check} onPress={onEdit}>
              <WardrobeIcon name="edit" size={20} color={p.ink} />
            </FloatingButton>
          </View>
        </View>
        <View
          style={{
            padding: 20,
            paddingBottom: 0,
            gap: 14,
            width: '100%',
            maxWidth: 620,
            alignSelf: 'center',
          }}
        >
          <Says
            mood="look"
            size={76}
            say={ideaName(t, idea)}
            hint={hintOf(idea, c)}
          />
          {views.length > 0 && (
            <Pictures idea={idea} shown={shown} onShow={setShown} />
          )}
          <View style={{ gap: 10 }}>
            {wearable && <MainAction label={c.wear} onPress={onWear} />}
            {onBuy && (
              <MainAction
                secondary={wearable}
                icon="check"
                label={c.bought}
                onPress={onBuy}
              />
            )}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-evenly',
                alignItems: 'center',
              }}
            >
              <Quiet label={c.drop} onPress={() => setDropping(true)} />
              {idea.link && <StoreLink link={idea.link} label={c.store} />}
            </View>
          </View>
        </View>
      </ScrollView>
      {dropping && (
        <Sheet title={c.dropAsk} onClose={() => setDropping(false)}>
          <View style={{ gap: 14 }}>
            <Text style={{ color: p.ink, fontSize: 15, lineHeight: 21 }}>
              {c.dropBody}
            </Text>
            <MainAction label={c.dropYes} onPress={() => void onDrop()} />
            <MainAction
              secondary
              label={c.dropNo}
              onPress={() => setDropping(false)}
            />
          </View>
        </Sheet>
      )}
      {children}
    </ModalScreen>
  );
}

/** The pictures already made and the store's, which is the one that does not lie about the piece. */
function Pictures({
  idea: { views = [], uri: store },
  shown,
  onShow,
}: {
  idea: Idea;
  shown?: string;
  onShow: (uri: string) => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().idea;
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {views.slice(0, store ? 3 : 4).map(({ uri }, index) => (
        <Small
          key={uri}
          uri={uri}
          label={`${t.tryOn.approximate} ${index + 1}`}
          selected={uri === shown}
          onPress={() => onShow(uri)}
        />
      ))}
      {store && (
        <Small
          uri={store}
          label={c.storePhoto}
          selected={store === shown}
          onPress={() => onShow(store)}
        />
      )}
    </View>
  );
}

function Small({
  uri,
  label,
  selected,
  onPress,
}: {
  uri: string;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flex: 1,
        maxWidth: 110,
        height: 108,
        borderRadius: 18,
        overflow: 'hidden',
        backgroundColor: p.art,
        borderWidth: 2,
        borderColor: selected ? p.ink : 'transparent',
      }}
    >
      <Portrait uri={uri} />
    </Pressable>
  );
}

function Quiet({ label, onPress }: { label: string; onPress: () => void }) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48,
        paddingHorizontal: 14,
        justifyContent: 'center',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ fontSize: 16, fontWeight: '600', color: p.ink }}>
        {label}
      </Text>
    </Pressable>
  );
}
