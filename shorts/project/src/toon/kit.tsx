// Hand-drawn 2D animation kit (permanent house style — see shorts/TOON.md).
// Warm paper palette, ink outlines with a subtle line "boil", rigged SVG characters, hand-lettered Arabic.
import React from 'react';
import {Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.45, 0, 0.25, 1);
export const sm = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...CL, easing: ease});
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
// soft bump 0..1..0 centred on c with half-width w
export const bump = (t: number, c: number, w: number) => Math.max(0, 1 - Math.abs(t - c) / w);

export const P = {
  ink: '#3a2a1f',
  inkSoft: '#6b5240',
  paper: '#f4e7cd',
  paper2: '#ead6b2',
  sand: '#e2bf8c',
  terra: '#c4744a',
  rust: '#a85a36',
  olive: '#8b8c5a',
  sage: '#9fae8f',
  dusk: '#efc48e',
  sky: '#f5dcb0',
  night: '#46506a',
  rock: '#7a6250',
  rockDark: '#4d3d33',
  skin: '#d8a780',
  skinShade: '#c08e68',
  hair: '#2d231b',
  gold: '#f2c46b',
  flame: '#f4a24a',
};

export const toonFonts = `
@font-face{font-family:'Ruqaa';src:url('${staticFile('arefruqaa.ttf')}') format('truetype');font-weight:700;}
@font-face{font-family:'Ruqaa';src:url('${staticFile('arefruqaa400.ttf')}') format('truetype');font-weight:400;}
@font-face{font-family:'Amiri';src:url('${staticFile('amiri.woff2')}') format('woff2');font-weight:700;}
`;

// Shared SVG defs. No SVG filters: Chromium drops/garbles filtered layers under parallel rendering.
export const Defs: React.FC = () => {
  return (
    <defs>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffe3a6" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#ffe3a6" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="vig" cx="50%" cy="45%" r="75%">
        <stop offset="60%" stopColor="#2a1c12" stopOpacity={0} />
        <stop offset="100%" stopColor="#2a1c12" stopOpacity={0.38} />
      </radialGradient>
    </defs>
  );
};

export const PaperOverlay: React.FC = () => (
  <g pointerEvents="none">
    <image href={staticFile('paper-grain.png')} width={1080} height={1920} />
    <rect width={1080} height={1920} fill="url(#vig)" />
  </g>
);

// A path that draws itself (stroke-dashoffset), with optional arrow head at the end.
export const Draw: React.FC<{d: string; t: number; a: number; b: number; len?: number; color?: string; w?: number; dash?: string; head?: [number, number, number]}> = ({d, t, a, b, len = 1400, color = P.ink, w = 7, dash, head}) => {
  const p = sm(t, a, b);
  if (p <= 0) return null;
  return (
    <g>
      {dash ? (
        <>
          <mask id={`m${a}${b}`}>
            <path d={d} stroke="#fff" strokeWidth={w + 6} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} strokeLinecap="round" />
          </mask>
          <path d={d} stroke={color} strokeWidth={w} fill="none" strokeDasharray={dash} strokeLinecap="round" mask={`url(#m${a}${b})`} />
        </>
      ) : (
        <path d={d} stroke={color} strokeWidth={w} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {head && p > 0.92 ? (
        <g transform={`translate(${head[0]},${head[1]}) rotate(${head[2]}) scale(${sm(t, b - 0.15 * (b - a), b + 0.15)})`}>
          <path d="M -30,-18 L 0,0 L -30,18" stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

// Hand-lettered text inside SVG, revealed right-to-left like a pen writing.
export const Hand: React.FC<{text: string; x: number; y: number; t: number; a: number; dur?: number; size?: number; color?: string; font?: string; anchor?: 'middle' | 'start' | 'end'; rot?: number}> = ({text, x, y, t, a, dur = 0.7, size = 70, color = P.ink, font = 'Ruqaa', anchor = 'middle', rot = 0}) => {
  const p = sm(t, a, a + dur);
  if (p <= 0) return null;
  const wEst = text.length * size * 0.5;
  const x0 = anchor === 'middle' ? x - wEst / 2 - 20 : anchor === 'end' ? x - wEst - 20 : x - 20;
  const id = `h${Math.round(x)}${Math.round(y)}${Math.round(a * 100)}`;
  return (
    <g transform={`rotate(${rot},${x},${y})`}>
      <clipPath id={id}>
        <rect x={x0 + (wEst + 40) * (1 - p)} y={y - size * 1.3} width={(wEst + 40) * p + 10} height={size * 2} />
      </clipPath>
      <text x={x} y={y} textAnchor={anchor} direction="rtl" fontFamily={font} fontWeight={700} fontSize={size} fill={color} clipPath={`url(#${id})`}>
        {text}
      </text>
    </g>
  );
};

// ---------- Narrator (owner) — front view, rigged ----------
export type Outfit = {thobe: string; cloak: string; collar: string; head: 'none' | 'ghutra' | 'shemagh'};
export const Narrator: React.FC<{t: number; amp: number; outfit: Outfit; gesture: number; point?: number; look?: number; blinks: number[]; brows?: number}> = ({t, amp, outfit, gesture, point = 0, look = 0, blinks, brows = 0}) => {
  const blink = Math.max(0, ...blinks.map((b) => bump(t, b, 0.09)));
  const tilt = Math.sin(t * 1.1) * 1.8 + amp * 2.2 + gesture * 2;
  const nod = amp * 5 + Math.sin(t * 0.9) * 2;
  const breathe = Math.sin(t * 1.6) * 3;
  // right arm (viewer's left) gestures; point bends forearm toward viewer
  const a1 = 14 + gesture * 22 - point * 6 + Math.sin(t * 2.1) * gesture * 4;
  const a2 = 20 + gesture * 105 + point * 20 + Math.sin(t * 2.6 + 1) * gesture * 8;
  const mouthRy = 3 + amp * 19;
  const mouthRx = 24 + amp * 6;
  return (
    <g>
    <g>
      {/* torso */}
      <g transform={`translate(0,${breathe})`}>
        <path d="M 300,1520 C 310,1180 340,980 420,900 L 660,900 C 740,980 770,1180 780,1520 Z" fill={outfit.thobe} stroke={P.ink} strokeWidth={7} />
        {/* cloak/farwa: two open panels */}
        <path d="M 290,1530 C 290,1170 330,960 430,895 L 480,905 C 470,1050 470,1300 490,1530 Z" fill={outfit.cloak} stroke={P.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 790,1530 C 790,1170 750,960 650,895 L 600,905 C 610,1050 610,1300 590,1530 Z" fill={outfit.cloak} stroke={P.ink} strokeWidth={7} strokeLinejoin="round" />
        {/* fleece collar */}
        <path d="M 420,900 q 15,-22 32,0 q 15,-22 32,0 q 14,24 0,48 q 18,22 0,46 q 16,22 -4,44 M 660,900 q -15,-22 -32,0 q -15,-22 -32,0 q -14,24 0,48 q -18,22 0,46 q -16,22 4,44" fill="none" stroke={P.ink} strokeWidth={6} strokeLinecap="round" />
        <path d="M 425,902 C 445,980 470,1030 486,1080 L 478,905 Z M 655,902 C 635,980 610,1030 594,1080 L 602,905 Z" fill={outfit.collar} opacity={0.95} />
        {/* thobe placket */}
        <path d="M 540,905 L 540,1080" stroke={P.inkSoft} strokeWidth={4} />
        <circle cx={540} cy={960} r={5} fill={P.inkSoft} />
        <circle cx={540} cy={1010} r={5} fill={P.inkSoft} />
      </g>
    </g>
    <g>
      {/* left arm (viewer's right) holding an old book at the chest */}
      <g transform={`translate(700,${940 + breathe}) rotate(-16)`}>
        <path d="M 0,0 L 0,230" stroke={outfit.cloak} strokeWidth={74} strokeLinecap="round" />
        <path d="M 0,0 L 0,230" stroke={P.ink} strokeWidth={84} strokeLinecap="round" opacity={0} />
        <g transform="translate(0,230) rotate(-118)">
          <path d="M 0,0 L 0,170" stroke={outfit.cloak} strokeWidth={64} strokeLinecap="round" />
          <g transform="translate(-10,190) rotate(20)">
            <rect x={-70} y={-30} width={140} height={100} rx={8} fill="#7b4a2c" stroke={P.ink} strokeWidth={6} />
            <path d="M -60,-20 L 60,-20" stroke="#e9cf9a" strokeWidth={5} />
          </g>
          <circle cx={0} cy={182} r={30} fill={P.skin} stroke={P.ink} strokeWidth={6} />
        </g>
      </g>
      {/* neck */}
      <path d={`M 505,${820 + nod * 0.4} L 505,905 L 575,905 L 575,${820 + nod * 0.4} Z`} fill={P.skinShade} stroke={P.ink} strokeWidth={6} />
      {/* head */}
      <g transform={`translate(540,${640 + nod}) rotate(${tilt})`}>
        <ellipse cx={-118} cy={8} rx={18} ry={30} fill={P.skin} stroke={P.ink} strokeWidth={6} />
        <ellipse cx={118} cy={8} rx={18} ry={30} fill={P.skin} stroke={P.ink} strokeWidth={6} />
        <ellipse cx={0} cy={0} rx={115} ry={142} fill={P.skin} stroke={P.ink} strokeWidth={7} />
        {outfit.head === 'none' ? (
          <path d="M -117,-10 C -125,-150 125,-150 117,-10 C 108,-70 80,-98 40,-104 C 10,-86 -60,-96 -117,-10 Z" fill={P.hair} stroke={P.ink} strokeWidth={6} />
        ) : null}
        {/* beard */}
        <path d="M -112,0 C -116,120 -50,190 0,192 C 50,190 116,120 112,0 C 100,55 82,80 60,88 C 30,62 -30,62 -60,88 C -82,80 -100,55 -112,0 Z" fill={P.hair} stroke={P.ink} strokeWidth={6} />
        {/* mouth */}
        <ellipse cx={0} cy={86} rx={mouthRx} ry={mouthRy} fill="#4a2216" stroke={P.ink} strokeWidth={4} />
        {amp > 0.25 ? <path d={`M ${-mouthRx * 0.6},${86 - mouthRy * 0.55} Q 0,${86 - mouthRy * 0.85} ${mouthRx * 0.6},${86 - mouthRy * 0.55}`} stroke="#f1e2cf" strokeWidth={5} fill="none" /> : null}
        {/* mustache */}
        <path d="M -62,72 C -40,48 -12,52 0,62 C 12,52 40,48 62,72 C 40,66 18,70 0,74 C -18,70 -40,66 -62,72 Z" fill={P.hair} stroke={P.ink} strokeWidth={5} />
        {/* nose */}
        <path d="M 4,-8 C 0,20 -16,34 -6,42 C 4,46 14,44 20,40" stroke={P.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* eyes */}
        {[-44, 44].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={-14} rx={19} ry={12 * (1 - blink * 0.92)} fill="#fbf3e6" stroke={P.ink} strokeWidth={4} />
            {blink < 0.6 ? <circle cx={x + look * 6} cy={-13} r={7.5} fill={P.ink} /> : null}
          </g>
        ))}
        {/* brows */}
        <path d={`M -70,${-44 - brows * 8} Q -44,${-58 - brows * 10} -18,${-46 - brows * 8}`} stroke={P.hair} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M 70,${-44 - brows * 8} Q 44,${-58 - brows * 10} 18,${-46 - brows * 8}`} stroke={P.hair} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      {/* right arm (viewer's left) — gesturing */}
      <g transform={`translate(385,${945 + breathe}) rotate(${a1})`}>
        <path d="M 0,0 L 0,220" stroke={outfit.cloak} strokeWidth={76} strokeLinecap="round" />
        <g transform={`translate(0,220) rotate(${a2})`}>
          <path d="M 0,0 L 0,175" stroke={outfit.cloak} strokeWidth={66} strokeLinecap="round" />
          <g transform="translate(0,200)">
            <path d="M -28,-10 C -34,30 -10,48 10,40 C 30,32 34,0 26,-14 Z" fill={P.skin} stroke={P.ink} strokeWidth={6} />
            {/* index finger, opens with gesture */}
            <path d={`M 4,30 L ${4 + 8 * gesture},${30 + 38 * (0.4 + gesture * 0.6)}`} stroke={P.ink} strokeWidth={20} strokeLinecap="round" />
            <path d={`M 4,30 L ${4 + 8 * gesture},${30 + 38 * (0.4 + gesture * 0.6)}`} stroke={P.skin} strokeWidth={12} strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
    </g>
  );
};

// ---------- Hooded youth, seen from behind (faces never shown) ----------
export const YOUTH_CLOAKS = ['#7d5a44', '#5f6f58', '#8d6c3c', '#56637a'];
export const Youth: React.FC<{x: number; y: number; s: number; phase: number; walking: number; cloak: string; lantern?: boolean; staff?: boolean}> = ({x, y, s, phase, walking, cloak, lantern, staff}) => {
  const sw = Math.sin(phase) * walking;
  const bob = Math.abs(Math.cos(phase)) * 6 * walking;
  return (
    <g transform={`translate(${x},${y - bob * s}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={62} ry={12} fill="#3a2a1f" opacity={0.18} />
      {/* legs */}
      <path d={`M -18,-70 L ${-20 + sw * 6},${-4 + Math.max(0, sw) * -14}`} stroke="#5a4535" strokeWidth={22} strokeLinecap="round" />
      <path d={`M 18,-70 L ${20 - sw * 6},${-4 + Math.max(0, -sw) * -14}`} stroke="#5a4535" strokeWidth={22} strokeLinecap="round" />
      {/* cloak body */}
      <path d={`M -58,-50 C -66,-140 -50,-230 -34,-262 L 34,-262 C 50,-230 66,-140 58,-50 C 30,${-40 + sw * 4} -30,${-40 - sw * 4} -58,-50 Z`} fill={cloak} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -10,-250 C -14,-180 -8,-110 -14,-56" stroke={P.ink} strokeWidth={3} opacity={0.35} fill="none" />
      {/* hood (back of head) */}
      <path d="M -40,-262 C -50,-320 -20,-350 0,-352 C 20,-350 50,-320 40,-262 Z" fill={cloak} stroke={P.ink} strokeWidth={6} />
      <path d="M -26,-300 C -10,-312 10,-312 26,-300" stroke={P.ink} strokeWidth={3} opacity={0.4} fill="none" />
      {staff ? <path d={`M 62,${-20} L ${70},-330`} stroke="#6b4a2e" strokeWidth={9} strokeLinecap="round" /> : null}
      {lantern ? (
        <g transform={`translate(-66,${-120 + sw * 4})`}>
          <circle cx={0} cy={30} r={70} fill="url(#glow)" />
          <path d="M 0,-30 L 0,0" stroke={P.ink} strokeWidth={4} />
          <rect x={-16} y={0} width={32} height={46} rx={6} fill={P.gold} stroke={P.ink} strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

// Youth lying asleep (cloak mound, hood toward wall) / sitting up (rise 0..1)
export const SleepingYouth: React.FC<{x: number; y: number; s: number; cloak: string; rise: number; breathe: number; stretch?: number}> = ({x, y, s, cloak, rise, breathe, stretch = 0}) => {
  const rot = lerp(-82, 0, rise);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={120} ry={16} fill="#2a1c12" opacity={0.22} />
      <g transform={`rotate(${rot}) scale(1,${1 + breathe * (1 - rise)})`}>
        {stretch > 0 ? (
          <>
            <path d={`M -34,-200 L ${-60 - stretch * 10},${-200 - stretch * 120}`} stroke={cloak} strokeWidth={30} strokeLinecap="round" />
            <path d={`M 34,-200 L ${60 + stretch * 10},${-200 - stretch * 120}`} stroke={cloak} strokeWidth={30} strokeLinecap="round" />
            <circle cx={-60 - stretch * 10} cy={-200 - stretch * 120} r={15} fill={P.skin} stroke={P.ink} strokeWidth={4} />
            <circle cx={60 + stretch * 10} cy={-200 - stretch * 120} r={15} fill={P.skin} stroke={P.ink} strokeWidth={4} />
          </>
        ) : null}
        <path d="M -70,0 C -76,-90 -56,-190 -36,-222 L 36,-222 C 56,-190 76,-90 70,0 Z" fill={cloak} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -40,-222 C -50,-280 -20,-310 0,-312 C 20,-310 50,-280 40,-222 Z" fill={cloak} stroke={P.ink} strokeWidth={6} />
      </g>
    </g>
  );
};

// ---------- Dog (side view) ----------
export const Dog: React.FC<{x: number; y: number; s: number; phase: number; walking: number; pose?: number; flip?: boolean; wag?: number}> = ({x, y, s, phase, walking, pose = 0, flip, wag = 0}) => {
  // pose 0 = standing/walking, 1 = lying with forelegs stretched (al-Kahf 18)
  const lw = (o: number) => Math.sin(phase + o) * 18 * walking;
  const lie = pose;
  const tail = Math.sin(phase * 1.5) * 10 * Math.max(walking, wag) + wag * 6;
  const bodyY = lerp(-70, -30, lie);
  const c = '#b98a55';
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={4} rx={90} ry={11} fill="#2a1c12" opacity={0.18} />
      {/* back legs */}
      <path d={`M -48,${bodyY + 10} L ${-52 + lw(0) * (1 - lie) - lie * 20},${-4 + lie * 2}`} stroke={P.ink} strokeWidth={18} strokeLinecap="round" />
      <path d={`M -48,${bodyY + 10} L ${-52 + lw(0) * (1 - lie) - lie * 20},${-4 + lie * 2}`} stroke={c} strokeWidth={10} strokeLinecap="round" />
      {/* front legs (stretched forward when lying) */}
      <path d={`M 44,${bodyY + 10} L ${44 + lw(Math.PI) * (1 - lie) + lie * 70},${-4}`} stroke={P.ink} strokeWidth={18} strokeLinecap="round" />
      <path d={`M 44,${bodyY + 10} L ${44 + lw(Math.PI) * (1 - lie) + lie * 70},${-4}`} stroke={c} strokeWidth={10} strokeLinecap="round" />
      {/* tail */}
      <path d={`M -72,${bodyY - 6} Q -100,${bodyY - 30 - tail} -112,${bodyY - 52 - tail}`} stroke={P.ink} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M -72,${bodyY - 6} Q -100,${bodyY - 30 - tail} -112,${bodyY - 52 - tail}`} stroke={c} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* body */}
      <ellipse cx={0} cy={bodyY} rx={78} ry={30} fill={c} stroke={P.ink} strokeWidth={6} />
      {/* head */}
      <g transform={`translate(${lerp(78, 92, lie)},${bodyY - lerp(34, 6, lie)})`}>
        <ellipse cx={0} cy={0} rx={30} ry={26} fill={c} stroke={P.ink} strokeWidth={6} />
        <path d="M 18,-2 L 52,6 C 56,14 48,20 22,18 Z" fill={c} stroke={P.ink} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={52} cy={8} r={6} fill={P.ink} />
        <circle cx={10} cy={-8} r={4.5} fill={P.ink} />
        <path d="M -14,-18 C -26,-6 -26,16 -14,26 C -6,12 -6,-4 -14,-18 Z" fill="#8a6038" stroke={P.ink} strokeWidth={5} />
      </g>
    </g>
  );
};

// Bottom caption on a torn-paper strip, hand-lettered, word-by-word write-on.
export type Word = {t: string; s: number; e: number};
export type Phrase = {words: Word[]; start: number; end: number; verse?: boolean};
export const PaperCaption: React.FC<{t: number; phrases: Phrase[]; highlight: string[]}> = ({t, phrases, highlight}) => {
  const ph = phrases.find((p, i) => t >= p.start - 0.15 && t < (phrases[i + 1] ? Math.min(phrases[i + 1].start - 0.15, p.end + 1.2) : p.end + 1.2));
  if (!ph) return null;
  const inP = sm(t, ph.start - 0.15, ph.start + 0.15);
  const nxt = phrases[phrases.indexOf(ph) + 1];
  const outEnd = nxt ? Math.min(nxt.start - 0.15, ph.end + 1.2) : ph.end + 1.2;
  const outP = 1 - sm(t, outEnd - 0.2, outEnd);
  const o = Math.min(inP, outP);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1555, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
      <svg width={960} height={220} style={{position: 'absolute', inset: 0}} viewBox="0 0 960 220">
        <path d="M 14,22 L 60,14 L 120,24 L 200,12 L 300,22 L 420,10 L 540,22 L 660,12 L 780,22 L 880,12 L 948,24 L 944,110 L 952,198 L 860,208 L 760,198 L 640,210 L 520,198 L 400,210 L 280,198 L 160,210 L 60,200 L 10,206 L 16,110 Z" fill={P.paper} stroke={P.inkSoft} strokeWidth={3} opacity={0.96} transform="rotate(-0.8,480,110)" />
      </svg>
      <div dir="rtl" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', padding: '0 50px', fontFamily: ph.verse ? 'Amiri' : 'Ruqaa', fontWeight: 700, fontSize: ph.verse ? 64 : 74, lineHeight: 1.45, color: P.ink}}>
        {ph.words.map((w, i) => {
          const p = sm(t, w.s - 0.05, w.s + Math.min(0.35, Math.max(0.15, w.e - w.s)));
          const hl = highlight.includes(w.t);
          return (
            <span key={i} style={{clipPath: `inset(-20% 0 -20% ${(1 - p) * 100}%)`, color: hl ? P.rust : P.ink, display: 'inline-block'}}>
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
