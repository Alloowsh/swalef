// "Sketch" house style (from 2026-12-18, owner's reference video): pencil-shaded white figures with big
// round heads and thin limbs, black silhouette figures with white eyes, deep red or dark rooms with a
// white floor, glowing gold/cyan/purple symbols, and ONE big word at a time as the caption.
// No SVG filters anywhere (Chromium drops/garbles filtered layers when rendering in parallel):
// glows are radial gradients and wide low-opacity strokes.
import React from 'react';
import {Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.45, 0, 0.25, 1);
export const sm = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...CL, easing: ease});
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const bump = (t: number, c: number, w: number) => Math.max(0, 1 - Math.abs(t - c) / w);
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const K = {
  ink: '#151313',
  white: '#f4f1ea',
  shade: '#c9c3b8',
  red: '#d0140f',
  redDeep: '#6a0705',
  floor: '#efe9e0',
  gold: '#ffd23a',
  goldDeep: '#d98a00',
  cyan: '#38e1ff',
  green: '#6df03a',
  purple: '#8a35e0',
  dark: '#160b0d',
};

export const sketchFonts = `
@font-face{font-family:'Lalezar';src:url('${staticFile('lalezar.ttf')}') format('truetype');}
@font-face{font-family:'Amiri';src:url('${staticFile('amiri.woff2')}') format('woff2');font-weight:700;}
`;

export const SDefs: React.FC = () => (
  <defs>
    {[
      ['gGold', '#ffe27a', 1],
      ['gCyan', '#5fe8ff', 1],
      ['gWhite', '#ffffff', 1],
      ['gPurple', '#a04df0', 1],
      ['gWarm', '#ffb347', 1],
    ].map(([id, c]) => (
      <radialGradient key={id as string} id={id as string} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={c as string} stopOpacity={0.95} />
        <stop offset="35%" stopColor={c as string} stopOpacity={0.45} />
        <stop offset="100%" stopColor={c as string} stopOpacity={0} />
      </radialGradient>
    ))}
    <radialGradient id="redWall" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stopColor="#ec2a17" />
      <stop offset="55%" stopColor="#c0100c" />
      <stop offset="100%" stopColor="#5e0604" />
    </radialGradient>
    <radialGradient id="darkWall" cx="50%" cy="40%" r="80%">
      <stop offset="0%" stopColor="#4a1518" />
      <stop offset="60%" stopColor="#1e0b0d" />
      <stop offset="100%" stopColor="#090405" />
    </radialGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#d9d1c6" />
      <stop offset="0.25" stopColor="#f2ede5" />
      <stop offset="1" stopColor="#c9c0b4" />
    </linearGradient>
    <linearGradient id="heartG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff3a0" />
      <stop offset="0.45" stopColor="#ffd23a" />
      <stop offset="1" stopColor="#d98a00" />
    </linearGradient>
    <linearGradient id="headShade" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0.45" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#3a3530" stopOpacity={0.32} />
    </linearGradient>
    <pattern id="hatch" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1={0} y1={0} x2={0} y2={9} stroke="#2a2522" strokeWidth={1.4} />
    </pattern>
    <radialGradient id="vig2" cx="50%" cy="45%" r="72%">
      <stop offset="55%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
    </radialGradient>
  </defs>
);

export const Overlay: React.FC = () => (
  <g pointerEvents="none">
    <image href={staticFile('sketch-grain.png')} width={1080} height={1920} style={{mixBlendMode: 'multiply'}} />
    <rect width={1080} height={1920} fill="url(#vig2)" />
  </g>
);

export const Glow: React.FC<{x: number; y: number; r: number; id?: string; o?: number}> = ({x, y, r, id = 'gGold', o = 1}) => <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={o} />;

export const Spark: React.FC<{x: number; y: number; s: number; t: number; seed?: number; color?: string}> = ({x, y, s, t, seed = 0, color = '#fff6c8'}) => {
  const k = 0.75 + 0.25 * Math.sin(t * 2.2 + seed * 1.7);
  return (
    <g transform={`translate(${x},${y}) scale(${s * k})`}>
      <circle r={22} fill="url(#gGold)" opacity={0.7} />
      <path d="M 0,-34 C 4,-6 6,-4 34,0 C 6,4 4,6 0,34 C -4,6 -6,4 -34,0 C -6,-4 -4,-6 0,-34 Z" fill={color} />
    </g>
  );
};
export const Sparkles: React.FC<{t: number; n: number; x0: number; x1: number; y0: number; y1: number; seed: number; o?: number}> = ({t, n, x0, x1, y0, y1, seed, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => (
      <Spark key={i} x={lerp(x0, x1, rnd(seed + i))} y={lerp(y0, y1, rnd(seed + i * 7 + 3)) - ((t * 12 + i * 30) % 60)} s={0.25 + rnd(seed + i * 3) * 0.45} t={t} seed={i} />
    ))}
  </g>
);

// Neon line: wide soft glow + bright core
export const Neon: React.FC<{d: string; color?: string; w?: number; o?: number; dash?: [number, number]}> = ({d, color = K.cyan, w = 6, o = 1, dash}) => (
  <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={color} strokeWidth={w * 5} opacity={0.12} strokeDasharray={dash ? `${dash[0] * dash[1]} ${dash[0] * (1 - dash[1])}` : undefined} />
    <path d={d} stroke={color} strokeWidth={w * 2.2} opacity={0.3} strokeDasharray={dash ? `${dash[0] * dash[1]} ${dash[0] * (1 - dash[1])}` : undefined} />
    <path d={d} stroke="#eaffff" strokeWidth={w} strokeDasharray={dash ? `${dash[0] * dash[1]} ${dash[0] * (1 - dash[1])}` : undefined} />
  </g>
);

// ---------- rooms ----------
export const RedRoom: React.FC<{floorY?: number; spot?: number}> = ({floorY = 1330, spot = 0.5}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#redWall)" />
    {/* wall scuffs */}
    {Array.from({length: 26}).map((_, i) => (
      <path key={i} d={`M ${rnd(i) * 1080},${rnd(i + 40) * floorY} q ${10 + rnd(i + 3) * 30},${-6 + rnd(i + 5) * 12} ${30 + rnd(i + 9) * 50},${-4 + rnd(i + 2) * 8}`} stroke="#7a0806" strokeWidth={2 + rnd(i + 7) * 3} opacity={0.35} fill="none" />
    ))}
    <path d={`M 0,${floorY} L 1080,${floorY} L 1080,1920 L 0,1920 Z`} fill="url(#floorG)" />
    <path d={`M 0,${floorY} L 1080,${floorY}`} stroke="#5a0b08" strokeWidth={6} opacity={0.7} />
    <ellipse cx={540} cy={360} rx={600} ry={520} fill="url(#gWhite)" opacity={spot * 0.35} />
  </g>
);
export const DarkRoom: React.FC<{floorY?: number}> = ({floorY = 1330}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#darkWall)" />
    <path d="M 0,0 L 260,0 L 300,1330 L 0,1420 Z" fill="#000" opacity={0.25} />
    <path d="M 1080,0 L 820,0 L 780,1330 L 1080,1420 Z" fill="#000" opacity={0.25} />
    <path d={`M 0,${floorY} L 1080,${floorY} L 1080,1920 L 0,1920 Z`} fill="#241113" />
    <path d={`M 0,${floorY} L 1080,${floorY}`} stroke="#000" strokeWidth={6} opacity={0.6} />
  </g>
);

// ---------- figures ----------
export type Mood = 'smile' | 'neutral' | 'smirk' | 'surprised' | 'sleep' | 'happy' | 'angry';
type Limb = [number, number]; // [upper angle, lower angle] degrees; 0 = straight down
export type Pose = {la: Limb; ra: Limb; ll: Limb; rl: Limb; tilt?: number; lean?: number};
export const STAND: Pose = {la: [8, -4], ra: [-8, 4], ll: [3, 0], rl: [-3, 0]};
export const walkPose = (ph: number, amt = 1): Pose => {
  const s = Math.sin(ph) * amt;
  const c = Math.cos(ph) * amt;
  return {
    la: [-s * 22 + 6, -10 - Math.max(0, -s) * 25],
    ra: [s * 22 - 6, -10 - Math.max(0, s) * 25],
    ll: [s * 24, Math.max(0, -c) * 38],
    rl: [-s * 24, Math.max(0, c) * 38],
  };
};

const LimbG: React.FC<{x: number; y: number; a: Limb; l1: number; l2: number; fill: string; w: number; dark?: boolean; foot?: boolean}> = ({x, y, a, l1, l2, fill, w, dark, foot}) => (
  <g transform={`translate(${x},${y}) rotate(${a[0]})`}>
    <path d={`M 0,0 L 0,${l1}`} stroke={K.ink} strokeWidth={w + 8} strokeLinecap="round" />
    <path d={`M 0,0 L 0,${l1}`} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    <g transform={`translate(0,${l1}) rotate(${a[1]})`}>
      <path d={`M 0,0 L 0,${l2}`} stroke={K.ink} strokeWidth={w + 6} strokeLinecap="round" />
      <path d={`M 0,0 L 0,${l2}`} stroke={fill} strokeWidth={w - 2} strokeLinecap="round" />
      {!dark ? <path d={`M ${w * 0.25},6 L ${w * 0.25},${l2 - 10}`} stroke="#8f877c" strokeWidth={2} opacity={0.6} /> : null}
      {foot ? <ellipse cx={10} cy={l2 + 4} rx={w * 0.95} ry={w * 0.5} fill={fill} stroke={K.ink} strokeWidth={5} /> : <circle cx={0} cy={l2 + 4} r={w * 0.62} fill={fill} stroke={K.ink} strokeWidth={5} />}
    </g>
  </g>
);

export const Face: React.FC<{mood: Mood; dark?: boolean; look?: number; blink?: number}> = ({mood, dark, look = 0, blink = 0}) => {
  const c = dark ? '#ffffff' : K.ink;
  const ex = look * 8;
  const eyes = () => {
    if (mood === 'sleep' || mood === 'happy' || blink > 0.6)
      return [-30, 30].map((x) => <path key={x} d={`M ${x - 13 + ex},-6 Q ${x + ex},${mood === 'happy' ? -18 : 4} ${x + 13 + ex},-6`} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />);
    if (dark) return [-30, 30].map((x) => <path key={x} d={`M ${x - 18},-6 Q ${x},${-16} ${x + 18},${x < 0 ? 0 : -2} Q ${x},6 ${x - 18},-6 Z`} fill="#fff" />);
    return [-30, 30].map((x) => <ellipse key={x} cx={x + ex} cy={-6} rx={mood === 'surprised' ? 9 : 7} ry={mood === 'surprised' ? 13 : 11} fill={c} />);
  };
  const brows = () => {
    const ang = mood === 'angry' || mood === 'smirk' ? 1 : mood === 'surprised' ? -1 : 0;
    return [-30, 30].map((x) => {
      const s = x < 0 ? 1 : -1;
      return <path key={x} d={`M ${x - 16},${-34 - ang * s * 6 - (mood === 'surprised' ? 8 : 0)} L ${x + 16},${-34 + ang * s * 6 - (mood === 'surprised' ? 8 : 0)}`} stroke={c} strokeWidth={6} strokeLinecap="round" />;
    });
  };
  const mouth = () => {
    switch (mood) {
      case 'smile':
        return <path d="M -26,28 Q 0,52 26,28" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case 'happy':
        return <path d="M -30,24 Q 0,70 30,24 Z" fill="#7a1d1d" stroke={c} strokeWidth={5} />;
      case 'smirk':
        return <path d="M -24,34 Q 6,44 28,22" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case 'surprised':
        return <ellipse cx={0} cy={36} rx={11} ry={15} fill={dark ? '#fff' : '#3a1a1a'} />;
      case 'angry':
        return <path d="M -22,40 Q 0,28 22,40" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case 'sleep':
        return <path d="M -10,34 Q 0,38 10,34" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />;
      default:
        return <path d="M -18,34 L 18,34" stroke={c} strokeWidth={6} strokeLinecap="round" />;
    }
  };
  return (
    <g>
      {brows()}
      {eyes()}
      {mouth()}
    </g>
  );
};

// Big-head stick figure. Feet at (x,y). Head radius 82*s.
export const Figure: React.FC<{x: number; y: number; s: number; tone?: 'white' | 'black'; view?: 'front' | 'back'; mood?: Mood; pose?: Pose; look?: number; blink?: number; bob?: number; children?: React.ReactNode; body?: string; head?: React.ReactNode}> = ({
  x, y, s, tone = 'white', view = 'front', mood = 'neutral', pose = STAND, look = 0, blink = 0, bob = 0, children, body, head,
}) => {
  const dark = tone === 'black';
  const skin = dark ? '#141212' : K.white;
  const fill = body ?? skin;
  const back = view === 'back';
  return (
    <g transform={`translate(${x},${y - bob}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={95} ry={16} fill="#000" opacity={0.22} />
      <g transform={`rotate(${pose.lean ?? 0},0,-200)`}>
        {/* legs */}
        <LimbG x={-20} y={-205} a={pose.ll} l1={105} l2={98} fill={fill} w={24} dark={dark} foot />
        <LimbG x={20} y={-205} a={pose.rl} l1={105} l2={98} fill={fill} w={24} dark={dark} foot />
        {/* back arm drawn first when front-facing */}
        {/* torso */}
        <path d="M -38,-385 C -48,-320 -44,-250 -32,-195 L 32,-195 C 44,-250 48,-320 38,-385 C 20,-398 -20,-398 -38,-385 Z" fill={fill} stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
        {!dark && !body ? <path d="M 14,-380 C 30,-320 30,-260 22,-205 L 32,-198 C 44,-250 46,-320 38,-385 Z" fill="url(#hatch)" opacity={0.45} /> : null}
        {/* arms */}
        <LimbG x={-34} y={-372} a={pose.la} l1={92} l2={86} fill={fill} w={20} dark={dark} />
        <LimbG x={34} y={-372} a={pose.ra} l1={92} l2={86} fill={fill} w={20} dark={dark} />
        {children}
        {/* neck + head */}
        <path d="M -9,-405 L -9,-382 L 9,-382 L 9,-405 Z" fill={skin} stroke={K.ink} strokeWidth={5} />
        <g transform={`translate(0,-488) rotate(${pose.tilt ?? 0})`}>
          <circle r={84} fill={skin} stroke={K.ink} strokeWidth={7} />
          {!dark ? (
            <>
              <circle r={84} fill="url(#headShade)" />
              <clipPath id="headClip">
                <circle r={82} />
              </clipPath>
              <path d="M 30,-80 C 80,-40 86,30 50,74 L 90,90 L 90,-90 Z" fill="url(#hatch)" opacity={0.4} clipPath="url(#headClip)" />
            </>
          ) : null}
          {back ? (
            <path d="M -40,60 C -10,74 20,74 44,58" stroke={dark ? '#333' : '#9d968b'} strokeWidth={4} fill="none" />
          ) : (
            <Face mood={mood} dark={dark} look={look} blink={blink} />
          )}
          {head}
        </g>
      </g>
    </g>
  );
};

// Owner as narrator: big-head figure with hair, full beard, robe (thobe) and open cloak (farwa).
export type Outfit = {thobe: string; cloak: string; trim: string};
export const NarratorSk: React.FC<{x: number; y: number; s: number; t: number; amp: number; outfit: Outfit; gesture: number; point?: number; mood?: Mood; blink?: number; look?: number}> = ({x, y, s, t, amp, outfit, gesture, point = 0, mood = 'smile', blink = 0, look = 0}) => {
  const breathe = Math.sin(t * 1.6) * 3;
  const tilt = Math.sin(t * 1.1) * 2 + amp * 3;
  const ra: Limb = [lerp(-10, -75, gesture) - point * 25 + Math.sin(t * 2.3) * gesture * 5, lerp(5, -70, gesture) + point * 50];
  const la: Limb = [14, -8];
  const mouthRy = 4 + amp * 18;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={20} fill="#000" opacity={0.25} />
      {/* robe */}
      <g transform={`translate(0,${breathe})`}>
        <path d="M -70,-390 C -110,-300 -120,-120 -112,0 L 112,0 C 120,-120 110,-300 70,-390 C 30,-404 -30,-404 -70,-390 Z" fill={outfit.thobe} stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 30,-380 C 70,-280 80,-140 80,0 L 112,0 C 120,-120 110,-300 70,-390 Z" fill="url(#hatch)" opacity={0.35} />
        {/* cloak panels */}
        <path d="M -74,-392 C -126,-300 -138,-120 -132,6 L -52,6 C -56,-140 -50,-300 -34,-396 Z" fill={outfit.cloak} stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 74,-392 C 126,-300 138,-120 132,6 L 52,6 C 56,-140 50,-300 34,-396 Z" fill={outfit.cloak} stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -34,-396 C -50,-300 -56,-140 -52,6 M 34,-396 C 50,-300 56,-140 52,6" stroke={outfit.trim} strokeWidth={9} fill="none" />
        <path d="M 80,-360 C 110,-260 118,-120 116,0 L 132,6 C 138,-120 126,-300 74,-392 Z" fill="url(#hatch)" opacity={0.4} />
        <path d="M 0,-390 L 0,-300" stroke={K.ink} strokeWidth={4} opacity={0.6} />
      </g>
      {/* arms in sleeves */}
      <LimbG x={-78} y={-360 + breathe} a={la} l1={110} l2={100} fill={outfit.cloak} w={30} />
      <LimbG x={78} y={-360 + breathe} a={ra} l1={110} l2={100} fill={outfit.cloak} w={30} />
      {/* head */}
      <g transform={`translate(0,${-488 + breathe * 0.5}) rotate(${tilt})`}>
        <path d="M -9,70 L -9,95 L 9,95 L 9,70 Z" fill={K.white} />
        <circle r={92} fill={K.white} stroke={K.ink} strokeWidth={7} />
        <circle r={92} fill="url(#headShade)" />
        {/* hair cap */}
        <path d="M -90,-18 C -96,-110 96,-110 90,-18 C 80,-62 50,-82 10,-86 C -30,-84 -70,-66 -90,-18 Z" fill="#2a221c" stroke={K.ink} strokeWidth={6} />
        {/* beard */}
        <path d="M -88,6 C -92,92 -40,138 0,140 C 40,138 92,92 88,6 C 78,44 60,62 40,66 C 20,50 -20,50 -40,66 C -60,62 -78,44 -88,6 Z" fill="#2a221c" stroke={K.ink} strokeWidth={6} />
        <path d="M -56,70 C -30,96 30,96 56,70" stroke="#4a3d33" strokeWidth={3} fill="none" opacity={0.7} />
        {/* mouth inside beard */}
        <ellipse cx={0} cy={62} rx={20 + amp * 5} ry={mouthRy} fill="#5a1d17" stroke={K.ink} strokeWidth={4} />
        {/* mustache */}
        <path d="M -46,52 C -26,34 -8,38 0,46 C 8,38 26,34 46,52 C 26,48 10,52 0,56 C -10,52 -26,48 -46,52 Z" fill="#2a221c" stroke={K.ink} strokeWidth={4} />
        <g transform="translate(0,-4)">
          {[-32, 32].map((ex) => (blink > 0.6 ? <path key={ex} d={`M ${ex - 12},-8 Q ${ex},0 ${ex + 12},-8`} stroke={K.ink} strokeWidth={6} fill="none" strokeLinecap="round" /> : <ellipse key={ex} cx={ex + look * 7} cy={-8} rx={8} ry={12} fill={K.ink} />))}
          {[-32, 32].map((ex) => <path key={`b${ex}`} d={`M ${ex - 18},${-40 - (mood === 'surprised' ? 10 : 0)} Q ${ex},${-50 - (mood === 'surprised' ? 10 : 0)} ${ex + 18},${-40 - (mood === 'surprised' ? 10 : 0)}`} stroke="#2a221c" strokeWidth={8} fill="none" strokeLinecap="round" />)}
        </g>
      </g>
    </g>
  );
};

// Back-view white dog (pencil sketch)
export const DogSk: React.FC<{x: number; y: number; s: number; t: number; walking: number; lie?: number; flip?: boolean; wag?: number}> = ({x, y, s, t, walking, lie = 0, flip, wag = 0}) => {
  const ph = t * 9;
  const lw = (o: number) => Math.sin(ph + o) * 18 * walking;
  const by = lerp(-80, -34, lie);
  const tail = Math.sin(t * (walking > 0 ? 9 : 12)) * 12 * Math.max(walking, wag);
  const leg = (x0: number, o: number, fwd: number) => (
    <g>
      <path d={`M ${x0},${by + 12} L ${x0 + lw(o) * (1 - lie) + fwd * lie},${-4}`} stroke={K.ink} strokeWidth={22} strokeLinecap="round" />
      <path d={`M ${x0},${by + 12} L ${x0 + lw(o) * (1 - lie) + fwd * lie},${-4}`} stroke={K.white} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={4} rx={100} ry={14} fill="#000" opacity={0.2} />
      {leg(-55, 0, -30)}
      {leg(-38, Math.PI, -20)}
      <path d={`M -80,${by - 8} Q -112,${by - 40 - tail} -122,${by - 70 - tail}`} stroke={K.ink} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M -80,${by - 8} Q -112,${by - 40 - tail} -122,${by - 70 - tail}`} stroke={K.white} strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={by} rx={88} ry={36} fill={K.white} stroke={K.ink} strokeWidth={7} />
      <path d={`M 10,${by - 30} C 50,${by - 20} 70,${by} 80,${by + 20} L 88,${by} C 84,${by - 24} 60,${by - 36} 10,${by - 30} Z`} fill="url(#hatch)" opacity={0.4} />
      {leg(40, Math.PI, 80)}
      {leg(58, 0, 95)}
      <g transform={`translate(${lerp(86, 104, lie)},${by - lerp(40, 12, lie)})`}>
        <ellipse rx={38} ry={33} fill={K.white} stroke={K.ink} strokeWidth={7} />
        <path d="M 22,-4 L 62,6 C 68,16 58,24 26,22 Z" fill={K.white} stroke={K.ink} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={62} cy={8} r={7} fill={K.ink} />
        {lie > 0.7 && walking === 0 && wag === 0 ? <path d="M 4,-12 Q 12,-6 20,-12" stroke={K.ink} strokeWidth={5} fill="none" /> : <circle cx={12} cy={-10} r={6} fill={K.ink} />}
        <path d="M -18,-24 C -34,-8 -32,18 -18,30 C -8,12 -8,-6 -18,-24 Z" fill="#cfc6b8" stroke={K.ink} strokeWidth={6} />
      </g>
    </g>
  );
};

// Faceted golden heart with glow
export const GoldHeart: React.FC<{x: number; y: number; s: number; t: number; glow?: number}> = ({x, y, s, t, glow = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={210} fill="url(#gGold)" opacity={0.7 * glow * (0.92 + 0.08 * Math.sin(t * 1.8))} />
    <path d="M 0,110 C -60,60 -140,10 -140,-60 C -140,-110 -100,-140 -60,-140 C -30,-140 -10,-120 0,-96 C 10,-120 30,-140 60,-140 C 100,-140 140,-110 140,-60 C 140,10 60,60 0,110 Z" fill="url(#heartG)" stroke="#8a5200" strokeWidth={6} />
    <path d="M -100,-80 L -40,-40 L 0,-96 L 40,-40 L 100,-80 M -40,-40 L 0,60 L 40,-40 M -120,-30 L -40,-40 M 120,-30 L 40,-40 M -70,30 L 0,60 L 70,30" stroke="#fff3b0" strokeWidth={3} fill="none" opacity={0.8} />
  </g>
);

// One word at a time, centred, bold, outlined, cycling colours (like the reference).
export type Word = {t: string; s: number; e: number};
const CAP_COLORS = ['#ffd21f', '#ffffff', '#7cf03a', '#3fe0ff'];
export const WordCaption: React.FC<{t: number; words: Word[]; y?: number; hidden?: (t: number) => boolean}> = ({t, words, y = 1160, hidden}) => {
  if (hidden && hidden(t)) return null;
  let idx = -1;
  for (let i = 0; i < words.length; i++) if (t >= words[i].s - 0.04) idx = i;
  if (idx < 0) return null;
  const w = words[idx];
  const next = words[idx + 1];
  const until = next ? Math.min(next.s - 0.04, w.e + 0.5) : w.e + 0.6;
  if (t > until) return null;
  const p = sm(t, w.s - 0.04, w.s + 0.08);
  const sc = 0.82 + 0.18 * p;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - 90, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p}}>
      <div
        dir="rtl"
        style={{
          fontFamily: 'Lalezar',
          fontSize: 132,
          lineHeight: 1.1,
          color: CAP_COLORS[idx % CAP_COLORS.length],
          WebkitTextStroke: '14px #0b0b0b',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.5)',
          transform: `scale(${sc})`,
          whiteSpace: 'nowrap',
        }}
      >
        {w.t}
      </div>
    </div>
  );
};

// Quran verse card — full verse, exact text, gold, word by word
export const VerseCard: React.FC<{t: number; words: Word[]; refText: string; y: number; o: number}> = ({t, words, refText, y, o}) => (
  <div dir="rtl" style={{position: 'absolute', left: 70, right: 70, top: y, opacity: o, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', padding: '30px 30px 24px', borderRadius: 28, background: 'rgba(10,4,4,0.62)', border: '3px solid rgba(255,210,58,0.65)', boxShadow: '0 0 60px rgba(255,190,60,0.25)'}}>
    {words.map((w, i) => {
      const p = sm(t, w.s - 0.05, w.s + 0.25);
      return (
        <span key={i} style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 70, lineHeight: 1.65, color: '#ffe08a', opacity: 0.25 + 0.75 * p, textShadow: '0 0 18px rgba(255,190,60,0.55)'}}>
          {w.t}
        </span>
      );
    })}
    <div style={{width: '100%', textAlign: 'center', fontFamily: 'Amiri', fontSize: 38, color: '#f3e3c0', opacity: 0.85}}>{refText}</div>
  </div>
);
