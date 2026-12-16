import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const FPS = 30;

export const fontFaces = `
@font-face{font-family:'Amiri';src:url('${staticFile('amiri.woff2')}') format('woff2');font-weight:700;}
@font-face{font-family:'Cairo';src:url('${staticFile('cairo.woff2')}') format('woff2');font-weight:700;}
`;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const s2f = (s: number) => Math.round(s * FPS);

// ---------- timeline (word timings from the ElevenLabs narration) ----------
export type Word = {t: string; s: number; e: number};
export type Phrase = {words: Word[]; verse?: string};

export const W = (t: string, s: number, e: number): Word => ({t, s, e});

import words from './words.json';
const COUNTS = [5, 7, 8, 6, 3, 9, 2, 8, 4, 3];
const VERSES: Record<number, string> = {5: 'سورة الأنبياء ـ ٨٧', 7: 'سورة الأنبياء ـ ٨٨'};
export const clean = (w: {text: string; type: string}) => w.type === 'word' && !/^\[.*\]$/.test(w.text);
const ALL: Word[] = (words as {text: string; type: string; start: number; end: number}[])
  .filter(clean)
  .map((w) => W(w.text.replace(/[.:]$/, ''), w.start, w.end));
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let k = 0;
  COUNTS.forEach((c, i) => {
    out.push({words: ALL.slice(k, k + c), verse: VERSES[i]});
    k += c;
  });
  if (k !== ALL.length) throw new Error(`word count mismatch ${k} vs ${ALL.length}`);
  return out;
})();
const PS = (i: number) => PHRASES[i].words[0].s;
export const TOTAL_SEC = Math.ceil(ALL[ALL.length - 1].e + 0.9);

// ---------- backgrounds ----------
const Waves: React.FC<{t: number; color: string; y: number; amp: number; speed: number; opacity: number}> = ({t, color, y, amp, speed, opacity}) => {
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 20) {
    const yy = y + Math.sin(x / 140 + t * speed) * amp + Math.sin(x / 57 - t * speed * 1.7) * amp * 0.35;
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  return <polygon points={`0,1920 ${pts.join(' ')} 1080,1920`} fill={color} opacity={opacity} />;
};

const Rain: React.FC<{t: number; opacity: number}> = ({t, opacity}) => (
  <g opacity={opacity}>
    {new Array(90).fill(0).map((_, i) => {
      const x0 = random(`rx${i}`) * 1300 - 100;
      const sp = 1400 + random(`rs${i}`) * 900;
      const y = ((random(`ry${i}`) * 2200 + t * sp) % 2200) - 200;
      const x = x0 - (y + 200) * 0.18;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 55} stroke="#9fb6d6" strokeWidth={2} strokeOpacity={0.35} />;
    })}
  </g>
);

const StormScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const flashes = [PHRASES[1].words[0].s, PHRASES[1].words[2].s, PHRASES[1].words[4].s];
  const flash = Math.max(...flashes.map((s) => interpolate(t, [s, s + 0.06, s + 0.45], [0, 0.55, 0], clamp)));
  const zoom = interpolate(f, [0, s2f(8.6)], [1, 1.12], clamp);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#04060d, #0b1626 55%, #06101c)'}}>
      <svg width={1080} height={1920} style={{transform: `scale(${zoom})`}}>
        <defs>
          <radialGradient id="moon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c9d6ea" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#c9d6ea" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={760} cy={380} r={260} fill="url(#moon)" />
        {new Array(5).fill(0).map((_, i) => (
          <ellipse key={i} cx={((i * 300 + t * 25) % 1500) - 200} cy={300 + i * 70} rx={380} ry={70} fill="#111c2c" opacity={0.85} />
        ))}
        <Waves t={t} color="#0d2033" y={1080} amp={45} speed={1.6} opacity={0.9} />
        <Waves t={t + 2} color="#0a1928" y={1200} amp={60} speed={2.1} opacity={0.95} />
        <Waves t={t + 4} color="#071321" y={1360} amp={75} speed={2.6} opacity={1} />
        <Rain t={t} opacity={1} />
      </svg>
      <AbsoluteFill style={{background: '#dfe8ff', opacity: flash}} />
    </AbsoluteFill>
  );
};

const Whale: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={330} ry={105} fill="#020a14" />
    <path d="M 300 -20 Q 420 -40 470 -130 Q 480 -60 450 0 Q 480 60 470 130 Q 420 40 300 20 Z" fill="#020a14" />
    <path d="M -60 70 Q -10 170 60 160 Q 20 120 30 80 Z" fill="#020a14" />
  </g>
);

const DeepScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const dur = s2f(PS(4) - PS(2));
  const x = interpolate(f, [0, dur], [1350, 380], clamp);
  const dark = interpolate(f, [s2f(4), dur], [0, 0.85], clamp);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0a2a40, #061827 45%, #02070d)'}}>
      <svg width={1080} height={1920}>
        {new Array(7).fill(0).map((_, i) => (
          <polygon key={i} points={`${120 + i * 150},0 ${200 + i * 150},0 ${80 + i * 150 + Math.sin(t + i) * 40},1300 ${-40 + i * 150},1300`} fill="#5fa8c9" opacity={0.05 + 0.03 * Math.sin(t * 1.3 + i)} />
        ))}
        {new Array(40).fill(0).map((_, i) => {
          const bx = random(`bx${i}`) * 1080;
          const by = 1920 - ((random(`by${i}`) * 1920 + t * (60 + random(`bs${i}`) * 80)) % 1920);
          return <circle key={i} cx={bx + Math.sin(t * 2 + i) * 8} cy={by} r={2 + random(`br${i}`) * 5} fill="#8fd0ee" opacity={0.25} />;
        })}
        <g transform={`translate(${x}, ${980 + Math.sin(t * 1.2) * 18}) scale(-1.25, 1.25)`}>
          <Whale />
        </g>
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: dark}} />
    </AbsoluteFill>
  );
};

const LightScene: React.FC<{start: number; grow: [number, number]; rays: boolean}> = ({grow, rays}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const r = interpolate(t, [0, 8], grow, clamp);
  const pulse = 1 + Math.sin(t * 2.2) * 0.04;
  return (
    <AbsoluteFill style={{background: '#010203'}}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe7a8" stopOpacity={0.9} />
            <stop offset="35%" stopColor="#e3b55a" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#e3b55a" stopOpacity={0} />
          </radialGradient>
        </defs>
        {rays &&
          new Array(16).fill(0).map((_, i) => {
            const a = (i / 16) * Math.PI * 2 + t * 0.08;
            const len = 1300;
            return (
              <polygon key={i} points={`540,760 ${540 + Math.cos(a - 0.05) * len},${760 + Math.sin(a - 0.05) * len} ${540 + Math.cos(a + 0.05) * len},${760 + Math.sin(a + 0.05) * len}`} fill="#f3d58c" opacity={interpolate(t, [0, 3], [0, 0.07], clamp)} />
            );
          })}
        <circle cx={540} cy={760} r={r * pulse} fill="url(#glow)" />
        {new Array(30).fill(0).map((_, i) => {
          const a = random(`pa${i}`) * Math.PI * 2;
          const d = 120 + ((random(`pd${i}`) * 500 + t * 40) % 600);
          return <circle key={i} cx={540 + Math.cos(a) * d} cy={760 + Math.sin(a) * d} r={2 + random(`pr${i}`) * 3} fill="#ffe2a0" opacity={0.5 * interpolate(d, [120, 720], [1, 0], clamp)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const DawnScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const sunY = interpolate(t, [0, 5], [1250, 1020], clamp);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#1b2a4a, #7a5a7a 40%, #f0a868 62%, #f7d08a 70%)'}}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4cf" />
            <stop offset="45%" stopColor="#ffd27a" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#ffb25a" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={540} cy={sunY} r={330} fill="url(#sun)" />
        <Waves t={t * 0.4} color="#3d5f86" y={1270} amp={10} speed={1} opacity={0.95} />
        <Waves t={t * 0.4 + 3} color="#2f4c6f" y={1340} amp={12} speed={1.2} opacity={1} />
        <path d="M0 1500 Q 300 1430 600 1470 T 1080 1440 L1080 1920 L0 1920 Z" fill="#d9b884" />
        <path d="M0 1560 Q 400 1500 1080 1540 L1080 1920 L0 1920 Z" fill="#c9a56f" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${150 + i * 330} ${380 + i * 60} q 18 -16 36 0 q 18 -16 36 0`} stroke="#2a2030" strokeWidth={5} fill="none" transform={`translate(${t * (30 + i * 10)}, ${Math.sin(t * 2 + i) * 6})`} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- captions ----------
export const Caption: React.FC<{p: Phrase}> = ({p}) => {
  const f = useCurrentFrame();
  const t = p.words[0].s - 0.15 + f / FPS;
  const start = p.words[0].s;
  const appear = interpolate(t, [start - 0.15, start + 0.15], [0, 1], clamp);
  const isVerse = !!p.verse;
  return (
    <AbsoluteFill style={{justifyContent: isVerse ? 'flex-start' : 'flex-end', alignItems: 'center', paddingTop: isVerse ? 1080 : 0, paddingBottom: isVerse ? 0 : 430}}>
      <div
        dir="rtl"
        style={{
          width: 940,
          textAlign: 'center',
          fontFamily: isVerse ? 'Amiri' : 'Cairo',
          fontSize: isVerse ? 82 : 74,
          lineHeight: isVerse ? 1.75 : 1.45,
          fontWeight: 700,
          opacity: appear,
          transform: `translateY(${(1 - appear) * 30}px)`,
          textShadow: '0 4px 18px rgba(0,0,0,0.85)',
        }}
      >
        {isVerse && <span style={{color: '#e8c374'}}>﴿ </span>}
        {p.words.map((w, i) => {
          const on = t >= w.s;
          const active = t >= w.s && t < w.e + 0.05;
          const color = isVerse ? (on ? '#ffe9b0' : 'rgba(255,233,176,0.28)') : active ? '#ffd166' : on ? '#ffffff' : 'rgba(255,255,255,0.45)';
          return (
            <span key={i} style={{color}}>
              {w.t}
              {i < p.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
        {isVerse && <span style={{color: '#e8c374'}}> ﴾</span>}
        {isVerse && (
          <div style={{fontFamily: 'Cairo', fontSize: 38, color: '#d9b56a', marginTop: 18, textShadow: 'none'}}>{p.verse}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, s2f(PS(2) - 1.2), s2f(PS(2) - 0.4)], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 230, opacity: o}}>
      <div dir="rtl" style={{fontFamily: 'Amiri', fontSize: 64, color: '#f1d79a', textShadow: '0 4px 20px #000'}}>
        قصة يونس عليه السلام
      </div>
      <div style={{width: 260, height: 3, background: 'linear-gradient(90deg, transparent, #d9b56a, transparent)', marginTop: 14}} />
    </AbsoluteFill>
  );
};

export const Fade: React.FC<{dur: number; first: boolean; children: React.ReactNode}> = ({dur, first, children}) => {
  const f = useCurrentFrame();
  const o = first ? interpolate(f, [dur - 12, dur], [1, 0], clamp) : interpolate(f, [0, 12], [0, 1], clamp);
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

const SCENES = (): {from: number; to: number; el: React.ReactNode}[] => [
  {from: 0, to: PS(2) - 0.1, el: <StormScene />},
  {from: PS(2) - 0.3, to: PS(4) - 0.1, el: <DeepScene />},
  {from: PS(4) - 0.3, to: PS(6) + 0.2, el: <LightScene start={0} grow={[40, 520]} rays={false} />},
  {from: PS(6), to: PS(8) - 0.1, el: <LightScene start={0} grow={[480, 900]} rays />},
  {from: PS(8) - 0.3, to: TOTAL_SEC, el: <DawnScene />},
];

export const Main: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontFaces}</style>
      {SCENES().map((s, i) => {
        const from = s2f(s.from);
        const dur = Math.min(s2f(s.to), durationInFrames) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Fade dur={dur} first={i === 0}>{s.el}</Fade>
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={s2f(PS(2) - 0.2)}>
        <Title />
      </Sequence>
      {PHRASES.map((p, i) => {
        const from = s2f(p.words[0].s - 0.15);
        const next = PHRASES[i + 1];
        const end = next ? next.words[0].s - 0.15 : TOTAL_SEC;
        return (
          <Sequence key={i} from={from} durationInFrames={s2f(end) - from}>
            <Caption p={p} />
          </Sequence>
        );
      })}
      <Audio src={staticFile('voice.mp3')} />
    </AbsoluteFill>
  );
};
