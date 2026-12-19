import {
  useLayoutEffect,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import type { Context, Outfit, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { capture } from '../../analytics';
import { useFeedback } from '../Feedback';
import { ORIGINAL, type TryOnGarment, type TryOnSession } from './session';
import { slotOf, toggleInDraft, type Slot, type LookDraft } from './looks';
import {
  distinctLooks,
  draftOf,
  mix,
  mirrorResults,
  openDrafts,
  samePieces,
  saveable,
} from './studio';

export interface StudioData {
  session: TryOnSession;
  items: WardrobeItem[];
  context: Context;
  saved?: Outfit[];
  onSave?: (items: WardrobeItem[], remove?: boolean) => Promise<void>;
}

export function useStudio({
  session,
  items,
  context,
  saved,
  onSave,
}: StudioData) {
  const t = useCopy();
  const c = t.tryOn;
  const { selection, success } = useFeedback();
  const { garments } = session;
  const [drafts, setDrafts] = useState(() => openDrafts(session));
  const [active, setActive] = useState(() =>
    Math.max(0, session.selectedKeys.indexOf(session.view)),
  );

  const [closet, setCloset] = useState(session.stage !== 'compare');
  const [shown, setShown] = useState(session.view);
  const results = mirrorResults(session);
  const current = results.find((g) => g.key === shown);
  const [comparing, setComparing] = useState(false);
  const [adding, setAdding] = useState<Slot>();
  const [notice, say] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const draft = drafts[active] ?? {};
  const editing = distinctLooks([draft], garments)[0];
  const look = closet ? editing : current;
  const looks = distinctLooks(drafts, garments);
  const [partner, setPartner] = useState<string>();
  const lastStage = useRef(session.stage);
  useLayoutEffect(() => {
    const prior = lastStage.current;
    lastStage.current = session.stage;
    if (session.stage === 'compare' && prior !== 'compare') {
      setPartner(shown);
      setShown(session.view);
      setCloset(false);
      setComparing(false);
      setDrafts(openDrafts(session));
      setActive(Math.max(0, session.selectedKeys.indexOf(session.view)));
    } else if (session.stage === 'pick' && prior === 'confirm') setCloset(true);
  }, [session, shown]);
  const other =
    (!closet
      ? results.find((g) => g.key === partner && g.key !== look?.key)
      : undefined) ?? results.find((g) => g.key !== look?.key);
  const pieces = saveable(look ? draftOf(look) : {}, garments, items);
  const stored =
    Array.isArray(pieces) && !!saved?.some((o) => samePieces(o, pieces));
  useSelectionNotes(garments[0], choose, notice, say);
  function show(g?: TryOnGarment) {
    if (g?.key !== shown) setPartner(shown);
    setShown(g?.key ?? ORIGINAL);
    setCloset(false);
    setComparing(false);
    say('');
    selection();
  }
  function tab(value: boolean) {
    if (!value && closet) {
      // Return to the gallery. Only the review button creates a new picture.
      setShown(
        (
          results.find((g) => g.key === editing?.key) ??
          results.find((g) => g.key === shown) ??
          results[0]
        )?.key ?? ORIGINAL,
      );
    }
    if (value && !closet && current) {
      const i = drafts.findIndex(
        (d) => distinctLooks([d], garments)[0]?.key === current.key,
      );
      if (i >= 0) setActive(i);
      else
        setDrafts((values) =>
          values.map((d, i) => (i === active ? draftOf(current) : d)),
        );
    }
    setCloset(value);
    setComparing(false);
    setAdding(undefined);
    say('');
  }
  function select(i: number) {
    setActive(i);
    tab(closet);
    selection();
  }
  function edit(next: LookDraft) {
    setDrafts((values) =>
      values.map((value, i) => (i === active ? next : value)),
    );
    select(active);
  }
  function choose(g: TryOnGarment) {
    const slot = slotOf(g.category);
    if (!slot) return;
    const next = toggleInDraft(draft, g);
    if (next[slot]) capture({ event: 'try_on_slot_selected', slot });
    edit(next);
    say('');
  }
  function shuffle() {
    const next = mix(look ? draftOf(look) : draft, garments, items, context);
    if (!next || distinctLooks([next], garments)[0]?.key === look?.key) {
      say(next ? c.sameMix : c.autoNone);
      return;
    }
    edit(next);
    setCloset(true);
  }
  function compare() {
    if (comparing) {
      setComparing(false);
      return;
    }
    if (!look || !other) {
      say(c.compareMore);
      return;
    }
    setComparing(true);
  }
  async function save() {
    if (lock.current) return;
    if (!Array.isArray(pieces)) {
      say(c.saveMissing[pieces]);
      return;
    }
    if (!onSave) {
      say(c.saveMissing.temporary);
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      await onSave(pieces, stored);
      success();
      say(stored ? t.notices.unsaved : c.savedAt);
    } catch {
      say(t.storage.saveFailed);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    results,
    current,
    pieces,
    setPartner,
    editing,
    show,
    draft,
    look,
    looks,
    other,
    adding,
    setAdding,
    closet,
    tab,
    notice,
    say,
    choose,
    comparing,
    prefer: show,
    actions: {
      comparing,
      saved: stored && !busy,
      busy,
      onMix: shuffle,
      onSave: () => void save(),
      onCompare: other && look ? compare : undefined,
    },
    options: {
      active,
      count: drafts.length,
      onSelect: select,
      onAdd() {
        setDrafts([...drafts, {}]);
        select(drafts.length);
      },
      onRemove() {
        setDrafts(drafts.filter((_, i) => i !== active));
        select(Math.max(0, active - 1));
      },
    },
  };
}

function useSelectionNotes(
  first: TryOnGarment,
  choose: (g: TryOnGarment) => void,
  notice: string,
  say: (msg: string) => void,
) {
  const last = useRef(first);
  const onAdded = useEffectEvent((g: TryOnGarment) => choose(g));
  useEffect(() => {
    if (last.current === first) return;
    last.current = first;
    if (first && !first.itemId && !first.parts) onAdded(first);
  }, [first]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => say(''), 3600);
    return () => clearTimeout(id);
  }, [notice, say]);
}
