import React from 'react';
import { Image } from 'react-native-svg';
import type { GarmentKind } from '../domain';

// Transparent clothing only. Each layer shares Tenue's 800-unit viewBox.
const layers: Partial<Record<GarmentKind, number>> = {
  tee: require('../../assets/garments/tenue-vestido/tee.png'),
  tank: require('../../assets/garments/tenue-vestido/tank.png'),
  shirt: require('../../assets/garments/tenue-vestido/shirt.png'),
  blouse: require('../../assets/garments/tenue-vestido/blouse.png'),
  hoodie: require('../../assets/garments/tenue-vestido/hoodie.png'),
  sweater: require('../../assets/garments/tenue-vestido/sweater.png'),
  dress: require('../../assets/garments/tenue-vestido/dress.png'),
  skirt: require('../../assets/garments/tenue-vestido/skirt.png'),
  jacket: require('../../assets/garments/tenue-vestido/jacket.png'),
  blazer: require('../../assets/garments/tenue-vestido/blazer.png'),
  vest: require('../../assets/garments/tenue-vestido/vest.png'),
  scarf: require('../../assets/garments/tenue-vestido/scarf.png'),
};

export function hasTenueLayer(kind: GarmentKind) {
  return kind === 'sunglasses' || layers[kind] !== undefined;
}

function layerFor(kind: GarmentKind, color?: string): number | undefined {
  if (kind === 'tee' && color === 'negro')
    return require('../../assets/garments/tenue-vestido/black.png');
  if (kind === 'dress' && color === 'azul')
    return require('../../assets/garments/tenue-vestido/denim.png');
  return layers[kind];
}

export function TenueWardrobe({
  kind,
  color,
}: {
  kind: GarmentKind;
  color?: string;
}) {
  const source = layerFor(kind, color);
  return source === undefined ? null : (
    <Image href={source} x={112} y={250} width={800} height={800} />
  );
}
