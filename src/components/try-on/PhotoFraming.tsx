import { useEffect, useState } from 'react';
import { Image } from 'react-native';
import { detectBody } from '../../../modules/subject-cutout';
import { cropSessionPhoto } from '../../storage/cropSessionPhoto';
import { discardSessionPhotos } from '../../storage/sessionPhotos';
import { bodyFrame, photoCrop } from './framing';

async function framePhoto(uri: string) {
  const frame = bodyFrame((await detectBody?.(uri)) ?? null);
  if (!frame) return;
  if (frame.zoom <= 1.01) return uri;
  const { width, height } = await Image.getSize(uri);
  const { zoom, center } = frame;
  return cropSessionPhoto(
    uri,
    photoCrop(width, height, zoom, center.x, center.y),
  );
}

type Candidate = {
  source: string;
  cropped?: string;
  accept: () => void;
};

function candidateFor(candidate: Candidate | undefined, uri: string) {
  return candidate?.source === uri ? candidate : undefined;
}

function hasCrop(candidate?: Candidate) {
  return !!candidate?.cropped && candidate.cropped !== candidate.source;
}

/** A new photo is framed once. Reopening a saved one never crops it again automatically. */
export function usePhotoFraming(uri: string | undefined, enabled: boolean) {
  const [requested, request] = useState<string>();
  const [candidate, setCandidate] = useState<Candidate>();
  const [original, setOriginal] = useState(false);
  const available = !!detectBody && enabled && !!uri;
  const active = available && uri === requested;
  const result = active ? candidateFor(candidate, uri) : undefined;
  useEffect(() => {
    if (!active || !uri) return;
    let closed = false;
    let temporary: string | undefined;
    void framePhoto(uri)
      .catch(() => undefined)
      .then((cropped) => {
        if (cropped && cropped !== uri) temporary = cropped;
        if (closed) {
          if (temporary) void discardSessionPhotos([temporary]);
          return;
        }
        setCandidate({
          source: uri,
          cropped,
          accept() {
            temporary = undefined;
          },
        });
      });
    return () => {
      closed = true;
      if (temporary) void discardSessionPhotos([temporary]);
    };
  }, [active, uri]);

  const centered = !original && result?.cropped;
  function start(source: string) {
    setOriginal(false);
    request(source);
  }
  const shown = centered || uri;
  return {
    shown,
    pictures: shown ? [shown] : [],
    busy: active && !result,
    failed: !!result && !result.cropped,
    canToggle: available && (!active || hasCrop(result)),
    canUndo: !original && hasCrop(result),
    start,
    toggle() {
      if (!active && uri) start(uri);
      else setOriginal(!original);
    },
    accept() {
      if (!centered || centered === uri) return;
      result.accept();
      return centered;
    },
  };
}
