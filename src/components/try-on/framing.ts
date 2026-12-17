/** Crop coordinates in original pixels. UI zoom and translation are clamped at the photo edges. */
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
