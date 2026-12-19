import React from 'react';
import Svg, { Defs, Ellipse, G, Mask, Path, Rect, Use } from 'react-native-svg';
import { useAtelierColors } from '../../theme/atelier';
import { LinenJacket, JacketCut, LinenPaint } from './LinenJacket';
import { MirrorFrame } from './MirrorFrame';
import { mirrorPose, smooth } from './motion';
import { useSceneTime } from './useSceneTime';

const outline =
  'M179 138L149 146Q139 148 137 162L123 212L142 217L141 234Q164 243 188 241Q199 240 201 227Q205 243 222 241L259 234L254 211L258 217L277 212L263 160Q261 149 251 146L221 138L201 181Z';

/** Tenue models an illustrated linen jacket. No user photos are needed for the animation. */
export function FittingMirror() {
  const c = useAtelierColors();
  const t = useSceneTime(4.25, 1.53);
  const pose = mirrorPose(t);
  const scan = smooth((t - (t > 4.25 ? 4.25 : 2.53)) / 1.53);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 320"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <LinenPaint />
      <JacketCut />
      <G transform={pose.frame}>
        <MirrorFrame />
        <G clipPath="url(#tm-window)">
          <G transform={`translate(0 ${-pose.lift})`}>
            <Path
              d="M143 262L143 124C143 87 167 59 200 59C233 59 257 87 257 124V262Z"
              fill="url(#tm-ghost)"
            />
            <G transform={pose.eyes} fill={c.paper} opacity={1 - pose.smile}>
              <Ellipse cx={187} cy={119} rx={6.3} ry={10.6} />
              <Ellipse cx={213} cy={119} rx={6.3} ry={10.6} />
            </G>
            <Path
              d="M179 119Q187 108 195 119M205 119Q213 108 221 119"
              stroke={c.paper}
              strokeWidth={5.4}
              fill="none"
              opacity={pose.smile}
            />
            {pose.reveal < 1 && (
              <G opacity={1 - pose.reveal}>
                <Use
                  href="#tm-outline"
                  stroke={c.paper}
                  strokeDasharray="2 3"
                  opacity={0.37 + 0.44 * pose.ink}
                />
                <Path
                  d={outline}
                  fill="none"
                  stroke={c.high}
                  strokeWidth={1.6}
                  strokeDasharray="560 560"
                  strokeDashoffset={560 * (1 - pose.ink)}
                  opacity={smooth(t / 0.36)}
                />
              </G>
            )}
            {pose.reveal > 0 && <JacketReveal progress={pose.reveal} />}
          </G>
          <Path
            d="M-96 -50H22L-100 343H-218Z"
            fill="url(#tm-glint)"
            transform={`translate(${530 * scan} 0)`}
            opacity={0.68}
          />
        </G>
      </G>
    </Svg>
  );
}

/** Drop the mask completely after the reveal, including for reduced motion. */
function JacketReveal({ progress }: { progress: number }) {
  if (progress === 1) return <LinenJacket />;
  return (
    <>
      <Defs>
        <Mask
          id="tm-wipe"
          maskUnits="userSpaceOnUse"
          x={100}
          y={120}
          width={200}
          height={145}
        >
          <Rect
            x={100}
            y={-52 + 157 * progress}
            width={200}
            height={180}
            fill="url(#tm-reveal)"
          />
        </Mask>
      </Defs>
      <G mask="url(#tm-wipe)">
        <LinenJacket />
      </G>
    </>
  );
}
