import React from 'react';
import { G, Image, Path, Rect } from 'react-native-svg';

export type Scene =
  | 'headphones'
  | 'swatches'
  | 'hanger'
  | 'lens'
  | 'camera'
  | 'boxes'
  | 'coffee'
  | 'rain'
  | 'sun'
  | 'mirror'
  | 'matcha'
  | 'shaker'
  | 'oversized'
  | 'bow'
  | 'bag'
  | 'umbrella';

const matcha = require('../../assets/tenue-scenes/matcha.png');
const sportTee = require('../../assets/tenue-scenes/sport-tee.png');
const shaker = require('../../assets/tenue-scenes/shaker.png');
const oversized = require('../../assets/tenue-scenes/oversized.png');
const bow = require('../../assets/tenue-scenes/bow.png');
const bag = require('../../assets/tenue-scenes/bag.png');
const umbrella = require('../../assets/tenue-scenes/umbrella.png');
const camera = require('../../assets/tenue-scenes/camera.png');
const box = require('../../assets/tenue-scenes/box.png');
const coffee = require('../../assets/tenue-scenes/coffee.png');
const rain = require('../../assets/tenue-scenes/rain.png');
const sun = require('../../assets/tenue-scenes/sun.png');
const mirror = require('../../assets/tenue-scenes/mirror.png');

export function SceneLayers({
  scene,
  children,
}: {
  scene?: Scene;
  children: React.ReactNode;
}) {
  if (scene === 'umbrella')
    return (
      <>
        <Image
          href={umbrella}
          x={152}
          y={269}
          width={720}
          height={670}
          transform="rotate(-11 512 420)"
        />
        <G transform="translate(13 335) scale(0.67)">{children}</G>
      </>
    );
  if (scene === 'mirror')
    return (
      <>
        <Image href={mirror} x={509} y={275} width={390} height={706} />
        <G opacity={0.68} transform="translate(969 397) scale(-0.52 0.52)">
          {children}
        </G>
        <G transform="translate(-56 229) scale(0.78)">{children}</G>
      </>
    );
  return (
    <>
      {children}
      {scene && <Foreground scene={scene} />}
    </>
  );
}

function Foreground({
  scene,
}: {
  scene: Exclude<Scene, 'mirror' | 'umbrella'>;
}) {
  switch (scene) {
    case 'headphones':
      return (
        <Image
          href={require('../../assets/tenue-scenes/headphones.png')}
          x={218}
          y={252}
          width={588}
          height={335}
          preserveAspectRatio="none"
        />
      );
    case 'swatches':
      return (
        <G transform="translate(610 695) rotate(8)">
          <Rect
            width={144}
            height={248}
            rx={15}
            fill="#bfa2c4"
            transform="rotate(-30 70 220)"
          />
          <Rect
            width={144}
            height={248}
            rx={15}
            fill="#dbb188"
            transform="rotate(-8 70 220)"
          />
          <G transform="rotate(16 70 220)">
            <Rect width={144} height={248} rx={15} fill="#f5e9d9" />
            <Rect
              x={18}
              y={16}
              width={108}
              height={153}
              rx={4}
              fill="#779888"
            />
          </G>
        </G>
      );
    case 'hanger':
      return (
        <Image
          href={require('../../assets/garments/placeholders/hanger.png')}
          x={518}
          y={690}
          width={340}
          height={240}
        />
      );
    case 'matcha':
      return <Image href={matcha} x={635} y={616} width={222} height={394} />;
    case 'shaker':
      return (
        <>
          <Image
            href={sportTee}
            x={130}
            y={570}
            width={764}
            height={408}
            preserveAspectRatio="none"
          />
          <Image href={shaker} x={670} y={695} width={161} height={316} />
          <Image
            href={bow}
            x={640}
            y={294}
            width={150}
            height={152}
            transform="rotate(28 715 370)"
          />
        </>
      );
    case 'oversized':
      return (
        <Image
          href={oversized}
          x={126}
          y={570}
          width={772}
          height={452}
          preserveAspectRatio="none"
        />
      );
    case 'bow':
      return (
        <Image
          href={bow}
          x={568}
          y={281}
          width={207}
          height={210}
          transform="rotate(24 672 386)"
        />
      );
    case 'bag':
      return <Image href={bag} x={538} y={635} width={348} height={386} />;
    case 'lens':
      return (
        <Image
          href={require('../../assets/tenue-scenes/lens.png')}
          x={503}
          y={382}
          width={238}
          height={284}
        />
      );
    case 'camera':
      return (
        <>
          <Path
            d="M289 584 Q315 694 389 755 M735 584 Q709 694 635 755"
            fill="none"
            stroke="#70432B"
            strokeWidth={17}
            strokeLinecap="round"
          />
          <Image href={camera} x={346} y={692} width={332} height={232} />
        </>
      );
    case 'boxes':
      return (
        <>
          <Image href={box} x={130} y={694} width={312} height={281} />
          <Image href={box} x={442} y={657} width={427} height={384} />
        </>
      );
    case 'coffee':
      return <Image href={coffee} x={630} y={688} width={224} height={324} />;
    case 'rain':
      return (
        <Image
          href={rain}
          x={201}
          y={566}
          width={622}
          height={437}
          preserveAspectRatio="none"
        />
      );
    case 'sun':
      return <Image href={sun} x={270} y={411} width={484} height={183} />;
  }
}
