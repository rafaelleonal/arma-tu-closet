/** Crop coordinates in original pixels. Scale and center are clamped at the photo edges. */
export function photoCrop(
  width: number,
  height: number,
  zoom: number,
  x: number,
  y: number,
) {
  const scale = Math.max(1, Math.min(4, zoom));
  const cropWidth = Math.max(1, Math.round(width / scale));
  const cropHeight = Math.max(1, Math.round(height / scale));
  return {
    originX: Math.max(
      0,
      Math.min(width - cropWidth, Math.round(x * width - cropWidth / 2)),
    ),
    originY: Math.max(
      0,
      Math.min(height - cropHeight, Math.round(y * height - cropHeight / 2)),
    ),
    width: cropWidth,
    height: cropHeight,
  };
}

/** A conservative fit in the photo’s aspect ratio, including head and foot room. */
export function bodyFrame(
  box: { x: number; y: number; width: number; height: number } | null,
) {
  if (!box) return;
  const { x, y, width, height } = box;
  if (
    ![x, y, width, height].every(Number.isFinite) ||
    x < 0 ||
    y < 0 ||
    width <= 0 ||
    height < 0.18 ||
    x + width > 1 ||
    y + height > 1
  )
    return;
  const zoom = Math.max(1, Math.min(4, 0.8 / height, 0.8 / width));
  const edge = 0.5 / zoom;
  const clamp = (v: number) => Math.max(edge, Math.min(1 - edge, v));
  return {
    zoom,
    center: { x: clamp(x + width / 2), y: clamp(y + height / 2) },
  };
}
