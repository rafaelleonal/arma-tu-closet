export type HairTarget = 'eyes' | 'eyesLow' | 'jaw' | 'jawLow';
export type HairPreferences = {
  mode: 'cut' | 'style';
  length: 'short' | 'medium' | 'long' | 'any';
  texture: 'straight' | 'wavy' | 'curly' | 'coily' | 'any';
  time: 'easy' | 'any';
};
export const initialPreferences: HairPreferences = {
  mode: 'cut',
  length: 'any',
  texture: 'any',
  time: 'any',
};
export const hairCatalog = {
  M01: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy', 'curly', 'coily'],
    effort: 'low',
  },
  M02: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy', 'curly', 'coily'],
    effort: 'low',
  },
  M03: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy'],
    effort: 'low',
  },
  M04: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy'],
    effort: 'high',
  },
  M05: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy'],
    effort: 'medium',
  },
  M06: {
    mode: 'cut',
    length: 'medium',
    textures: ['straight', 'wavy'],
    effort: 'medium',
  },
  M07: {
    mode: 'cut',
    length: 'medium',
    textures: ['wavy', 'curly'],
    effort: 'medium',
  },
  M08: {
    mode: 'cut',
    length: 'short',
    textures: ['curly', 'coily'],
    effort: 'medium',
  },
  M09: {
    mode: 'cut',
    length: 'short',
    textures: ['coily'],
    effort: 'medium',
  },
  M10: {
    mode: 'style',
    length: 'medium',
    textures: ['curly', 'coily'],
    effort: 'low',
  },
  M11: {
    mode: 'style',
    length: 'long',
    textures: ['straight', 'wavy', 'curly', 'coily'],
    effort: 'low',
  },
  M12: {
    mode: 'style',
    length: 'medium',
    textures: ['curly', 'coily'],
    effort: 'low',
  },
  F01: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy', 'curly'],
    effort: 'medium',
  },
  F02: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy'],
    effort: 'medium',
  },
  F03: {
    mode: 'cut',
    length: 'short',
    textures: ['straight', 'wavy'],
    effort: 'medium',
  },
  F04: {
    mode: 'cut',
    length: 'short',
    textures: ['wavy', 'curly'],
    effort: 'medium',
  },
  F05: {
    mode: 'cut',
    length: 'medium',
    textures: ['straight', 'wavy', 'curly'],
    effort: 'low',
  },
  F06: {
    mode: 'cut',
    length: 'medium',
    textures: ['wavy', 'curly'],
    effort: 'medium',
  },
  F07: {
    mode: 'cut',
    length: 'long',
    textures: ['straight', 'wavy', 'curly'],
    effort: 'medium',
  },
  F08: {
    mode: 'cut',
    length: 'medium',
    textures: ['curly', 'coily'],
    effort: 'medium',
  },
  F09: {
    mode: 'cut',
    length: 'medium',
    textures: ['coily'],
    effort: 'medium',
  },
  F10: {
    mode: 'style',
    length: 'long',
    textures: ['curly', 'coily'],
    effort: 'low',
  },
  F11: {
    mode: 'style',
    length: 'long',
    textures: ['straight', 'wavy', 'curly', 'coily'],
    effort: 'low',
  },
  F12: {
    mode: 'style',
    length: 'medium',
    textures: ['straight', 'wavy', 'curly', 'coily'],
    effort: 'low',
  },
} as const;
export type HairId = keyof typeof hairCatalog;
export const hairIds = Object.keys(hairCatalog) as HairId[];
export function targetIdeas(target?: HairTarget): readonly HairId[] {
  switch (target) {
    case 'eyes':
      return ['M03', 'F06', 'F02'];
    case 'eyesLow':
      return ['F02', 'F06', 'M03'];
    case 'jaw':
      return ['F03', 'F04'];
    case 'jawLow':
      return ['F04', 'F03'];
    default:
      return [];
  }
}
export function recommendHair(
  p: HairPreferences,
  target?: HairTarget,
  exampleId?: HairId,
): HairId[] {
  const preferred = p.mode === 'cut' ? targetIdeas(target) : [];
  const priority = (id: HairId) => {
    const index = preferred.indexOf(id);
    return index < 0 ? 0 : 12 - index;
  };
  const varied = hairIds.flatMap((id, index) =>
    index < 12 ? [id, hairIds[index + 12]] : [],
  );
  return varied
    .filter((id) => {
      const item = hairCatalog[id];
      return (
        id !== (target ? exampleId : undefined) &&
        item.mode === p.mode &&
        (p.length === 'any' || item.length === p.length) &&
        (p.texture === 'any' ||
          (item.textures as readonly string[]).includes(p.texture)) &&
        (p.time !== 'easy' || item.effort === 'low')
      );
    })
    .sort((a, b) => priority(b) - priority(a))
    .slice(0, 2);
}
