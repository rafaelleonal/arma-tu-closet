import React from 'react';
import { useCopy } from '../../i18n';
import { GlassSweep } from '../try-on/MovingFrame';
import { Portrait } from '../try-on/Portrait';
import { Preview } from '../try-on/Preview';
import { GlassLabel } from '../try-on/SceneControls';
import { roundGarments } from '../try-on/queries';
import type { TryOnSession } from '../try-on/session';
import { Frame, MainAction, Says, Scene } from './Scene';
import { useViewsCopy } from './useViewsCopy';

/** The Mirror's own wait. The first picture shows as soon as it exists. */
export function WaitScene({
  session,
  outfits,
  onCancel,
}: {
  session: TryOnSession;
  /** How many of the pictures on their way use clothes from the closet. */
  outfits: number;
  onCancel: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().wait;
  const looks = roundGarments(session);
  const ready = looks.filter(
    ({ key }) => session.variants[key]?.status === 'ready',
  );
  const left = looks.length - ready.length;
  return (
    <Scene
      title={t.tryOn.mirror}
      picture={
        <Frame>
          <Preview session={session} look={ready[0]} />
          {ready.length ? (
            <GlassLabel text={t.tryOn.approximate} />
          ) : (
            <GlassSweep running />
          )}
        </Frame>
      }
    >
      <Says
        live
        mood={ready.length ? 'happy' : 'look'}
        say={ready.length ? c.first(ready.length) : c.start}
        hint={
          ready.length && left
            ? c.left(left)
            : outfits
              ? c.outfits(outfits)
              : c.alone
        }
      />
      <MainAction label={t.tryOn.cancel} onPress={onCancel} />
    </Scene>
  );
}

/** Before that, the piece itself while the phone looks at it. */
export function ReadingScene({
  uri,
  onCancel,
}: {
  uri: string;
  onCancel: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().wait;
  return (
    <Scene
      title={t.purchase.title}
      picture={
        <Frame>
          <Portrait uri={uri} />
          <GlassSweep running />
        </Frame>
      }
    >
      <Says live mood="look" say={c.reading} hint={c.readingHint} />
      <MainAction label={t.tryOn.cancel} onPress={onCancel} />
    </Scene>
  );
}
