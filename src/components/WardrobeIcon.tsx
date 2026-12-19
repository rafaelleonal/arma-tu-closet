import React from 'react';
import Svg, { Path } from 'react-native-svg';

const paths = {
  hanger:
    'M9.4 6a2.6 2.6 0 1 1 3.9 2.3L12 9v2L2.7 17a1.1 1.1 0 0 0 .6 2h17.4a1.1 1.1 0 0 0 .6-2L12 11',
  mirror: 'M5 21V10a7 7 0 1 1 14 0v11H5Zm4-6 6-6m-6 2 3-3',
  compare: 'M3 5h7v14H3zM14 5h7v14h-7z',
  back: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  photo: 'M3 5h18v14H3zM4 17l5-5 3 3 3-2 5 5M17 9a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  plus: 'M5 12h14M12 5v14',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
};
export function WardrobeIcon({
  name,
  color,
  size = 18,
}: {
  name: keyof typeof paths;
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.65}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
