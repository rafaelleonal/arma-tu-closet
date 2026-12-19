// Normalized from the two synthetic 362px crops in docs/exploraciones/cortes.
const examples = {
  M06: {
    brow: [
      [130, 118],
      [153, 108],
      [177, 112],
      [204, 112],
      [227, 108],
      [248, 116],
    ],
    jaw: [
      [262, 138],
      [264, 158],
      [263, 178],
      [261, 197],
      [256, 216],
      [245, 233],
      [231, 246],
      [213, 255],
      [194, 259],
      [173, 256],
      [154, 249],
      [138, 237],
      [125, 221],
      [118, 202],
      [114, 182],
      [112, 161],
      [112, 141],
    ],
  },
  F05: {
    brow: [
      [141, 101],
      [158, 90],
      [179, 92],
      [200, 86],
      [222, 77],
      [244, 82],
    ],
    jaw: [
      [263, 102],
      [267, 120],
      [269, 138],
      [270, 156],
      [267, 174],
      [259, 189],
      [246, 202],
      [230, 211],
      [213, 215],
      [196, 216],
      [180, 211],
      [166, 202],
      [156, 189],
      [149, 174],
      [145, 157],
      [141, 141],
      [140, 124],
    ],
  },
};
export type Sample = keyof typeof examples | 'M02';
export function sampleGuide(id?: Sample) {
  if (!id || id === 'M02') return { anchors: [], lines: [] };
  const { brow, jaw } = examples[id];
  const normalize = ([x, y]: number[]) => ({ x: x / 362, y: y / 362 });
  const center = [(brow[2][0] + brow[3][0]) / 2, (brow[2][1] + brow[3][1]) / 2];
  return {
    anchors: [normalize(center), normalize(jaw[8])],
    lines: [
      brow.slice(0, 3),
      brow.slice(3),
      jaw.filter((_, i) => i % 2 === 0),
    ].map((line) => line.map(normalize)),
  };
}
