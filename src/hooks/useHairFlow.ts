import { useState } from 'react';
import { initialFit, type Fit, type Frame } from '../components/hair/fit';
import { useHairEditor } from '../components/hair/editor/useHairEditor';
import { useFeedback } from '../components/Feedback';
import {
  initialPreferences,
  type HairId,
  type HairTarget,
} from '../domain/hair';
import type { Cut } from '../storage/hairIdeas';
import { useIdeas, useLocalPortrait } from './useHairSession';
import type { Sample } from '../components/hair/editor/samples';

export type Stage =
  | 'choose'
  | 'source'
  | 'edit'
  | 'prefs'
  | 'marks'
  | 'guide'
  | 'ideas'
  | 'catalog'
  | 'detail'
  | 'guideCard'
  | 'legacy'
  | 'review'
  | 'result'
  | 'card'
  | 'salon'
  | 'library';
export type MirrorPhoto = { uri: string; name: string };
export type HairFlow = ReturnType<typeof useHairFlow>;

export function useHairFlow(
  start: 'choose' | 'library',
  close: () => void,
  mirror: MirrorPhoto[],
) {
  const hasMirror = start === 'choose' && mirror.length > 0;
  const [path, setPath] = useState<Stage[]>(
    hasMirror ? ['choose', 'edit'] : [start],
  );
  const stage = path[path.length - 1];
  const [cut, setCut] = useState<Cut>('bob');
  const [selected, select] = useState<HairId>('M03');
  const [preferences, setPreferences] = useState(initialPreferences);
  const [target, setTarget] = useState<HairTarget>();
  const [exampleId, setExample] = useState<Sample>();
  const [source, setSource] = useState<'own' | 'mirror' | 'example'>(
    hasMirror ? 'mirror' : 'example',
  );
  const [index, setIndex] = useState(0);
  const [own, setOwn] = useState<string>();
  const [frame, onFrame] = useState<Frame>();
  const [fit, changeFit] = useState<Fit>(initialFit.bob);
  const [compare, toggle] = useState(false);
  const [revision, bump] = useState(0);
  const [justSaved, setJustSaved] = useState(false);
  const [fromLibrary, setFromLibrary] = useState(false);
  const library = useIdeas();
  const picker = useLocalPortrait();
  const { success } = useFeedback();
  const uri =
    source === 'mirror'
      ? mirror[index]?.uri
      : source === 'own'
        ? own
        : undefined;
  const editor = useHairEditor(uri, exampleId);

  function go(next: Stage) {
    if (picker.picking || library.saving) return;
    picker.clearProblem();
    setJustSaved(false);
    if (next === 'choose' || next === 'prefs') setTarget(undefined);
    if (next === 'choose' && stage === 'library') drop();
    setPath((previous) => navigate(previous, next));
  }
  function drop() {
    picker.discard();
    setOwn(undefined);
    setSource('example');
    setExample(undefined);
    setTarget(undefined);
    editor.reset();
    onFrame(undefined);
  }
  function noPhoto() {
    if (picker.picking) return;
    drop();
    picker.clearProblem();
    setPath(['choose', 'prefs']);
  }
  function back() {
    if (library.saving || picker.picking) return;
    if (path.length === 1) return close();
    if (stage === 'edit') drop();
    if (stage === 'guide' && path.at(-2) === 'marks') editor.resetGuide();
    if (stage === 'marks') editor.resetGuide();
    go(path[path.length - 2]);
  }
  function replacePhoto(kind: typeof source, id?: Sample, at = 0) {
    if (kind !== 'own') {
      picker.discard();
      setOwn(undefined);
    }
    onFrame(undefined);
    setSource(kind);
    setExample(id);
    setIndex(at);
    editor.reset();
    setTarget(undefined);
    picker.clearProblem();
    bump((n) => n + 1);
  }
  function review(next: typeof source) {
    replacePhoto(next);
    go('review');
  }
  async function pick(camera = false) {
    const photo = await picker.choose(camera);
    if (!photo) return;
    setOwn(photo);
    replacePhoto('own');
    go(stage === 'legacy' || stage === 'review' ? 'review' : 'edit');
  }
  function example(id: Sample) {
    replacePhoto('example', id);
    go('edit');
  }
  function useMirror(at: number) {
    if (!mirror[at]) return;
    replacePhoto('mirror', undefined, at);
    go('edit');
  }
  function open(id: Cut, saved: boolean, fromList: boolean) {
    setCut(id);
    setFromLibrary(fromList);
    go('card');
    setJustSaved(saved);
  }
  function show(id: HairId) {
    select(id);
    setFromLibrary(stage === 'library');
    go('detail');
  }
  async function save() {
    if (library.ideas?.includes(cut)) return open(cut, false, false);
    if (await library.change(cut, true)) {
      success();
      open(cut, true, false);
    }
  }
  async function saveIdea(id: HairId) {
    if (await library.change(id, true)) {
      success();
      go('library');
      setJustSaved(true);
    }
  }
  async function removeIdea(id: HairId | Cut) {
    if (await library.change(id, false)) go('library');
  }
  function startGuide() {
    editor.resetGuide();
    go(exampleId ? 'guide' : 'marks');
  }
  return {
    stage,
    go,
    back,
    canGoBack: path.length > 1,
    picker,
    library,
    cut,
    setCut,
    own,
    uri,
    source,
    mirror,
    index,
    setIndex,
    revision,
    frame,
    onFrame,
    fit,
    changeFit,
    compare,
    toggle,
    pick,
    review,
    save,
    open,
    prepare: () => {
      changeFit(initialFit[cut]);
      toggle(false);
      go('result');
    },
    remove: () => removeIdea(cut),
    preferences,
    setPreferences,
    selected,
    fromLibrary,
    justSaved,
    editor,
    exampleId,
    example,
    useMirror,
    noPhoto,
    hasPhoto: !!uri || !!exampleId,
    show,
    saveIdea,
    removeIdea,
    target,
    startGuide,
    recommend: () => {
      setTarget(undefined);
      go('ideas');
    },
    useGuide: () => {
      setTarget(editor.target);
      go('ideas');
    },
    editPhoto: () => {
      editor.resetGuide();
      go('edit');
    },
    editPreferences: () => go('prefs'),
  };
}

function navigate(previous: Stage[], next: Stage): Stage[] {
  const current =
    next === 'library'
      ? previous.filter((screen) => screen !== 'card' && screen !== 'detail')
      : previous;
  const i = current.lastIndexOf(next);
  return i < 0 ? [...current, next] : current.slice(0, i + 1);
}
