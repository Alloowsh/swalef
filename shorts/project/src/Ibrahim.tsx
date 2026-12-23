import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, clamp, clean, FPS, fontFaces, Phrase, s2f, W, Word} from './Main';
import words from './ibrahim-words.json';

const COUNTS = [3, 3, 5, 4, 4, 6, 7, 7, 7, 8];
const VERSES: Record<number, string> = {6: 'سورة الأنبياء ـ ٦٩'};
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
export const IBRAHIM_SEC = Math.ceil(ALL[ALL.length - 1].e + 1.2);

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix = (c1: number[], c2: number[], k: number) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], k))).join(',')})`;

// cool-down factor: 0 = burning fire, 1 = cool and peaceful
const coolAt = (t: number) => interpolate(t, [PS(6) + 0.3, PS(6) + 2.6], [0, 1], clamp);

const Logs: React.FC<{t: number}> = ({t}) => (
  <g>
    {new Array(14).fill(0).map((_, i) => {
      const row = Math.floor(i / 4);
      const appear = interpolate(t, [i * 0.16, i * 0.16 + 0.35], [0, 1], clamp);
      const x = 300 + (i % 4) * 130 + row * 50 + (random(`lx${i}`) - 0.5) * 30;
      const y = 1500 - row * 62;
      const rot = (random(`lr${i}`) - 0.5) * 24;
      return (
        <g key={i} transform={`translate(${x}, ${y - (1 - appear) * 300}) rotate(${rot})`} opacity={appear}>
          <rect x={-105} y={-28} width={210} height={56} rx={26} fill="#8a5632" stroke="#5a341c" strokeWidth={4} />
          <ellipse cx={105} cy={0} rx={16} ry={28} fill="#d9a46c" stroke="#8a5632" strokeWidth={3} />
        </g>
      );
    })}
  </g>
);

const Flames: React.FC<{t: number; power: number; cool: number}> = ({t, power, cool}) => {
  const layers = [
    {n: 9, w: 120, h: 900, c1: [200, 40, 10], c2: [40, 120, 110], o: 0.85},
    {n: 8, w: 95, h: 720, c1: [245, 110, 20], c2: [90, 180, 150], o: 0.9},
    {n: 7, w: 70, h: 520, c1: [255, 200, 70], c2: [200, 240, 210], o: 0.95},
  ];
  const H = power * (1 - cool * 0.82);
  return (
    <g>
      {layers.map((L, li) =>
        new Array(L.n).fill(0).map((_, i) => {
          const x = 540 + (i - (L.n - 1) / 2) * (L.w * 0.95) + Math.sin(t * 3 + i * 1.7 + li) * 12;
          const base = 1560;
          const h = L.h * H * (0.6 + 0.4 * random(`fh${li}${i}`)) * (0.85 + 0.15 * Math.sin(t * 7 + i * 2.3 + li));
          const sway = Math.sin(t * 4 + i + li * 2) * 40 * H;
          const w = L.w * (0.8 + 0.2 * Math.sin(t * 5 + i));
          const d = `M ${x - w} ${base} Q ${x - w * 0.7} ${base - h * 0.55} ${x + sway} ${base - h} Q ${x + w * 0.7} ${base - h * 0.55} ${x + w} ${base} Z`;
          return <path key={`${li}-${i}`} d={d} fill={mix(L.c1, L.c2, cool)} opacity={L.o * (1 - cool * 0.5)} />;
        }),
      )}
    </g>
  );
};

const Embers: React.FC<{t: number; cool: number}> = ({t, cool}) => (
  <g>
    {new Array(60).fill(0).map((_, i) => {
      const sp = 120 + random(`es${i}`) * 220;
      const y = 1600 - ((random(`ey${i}`) * 1600 + t * sp) % 1600);
      const x = 540 + (random(`ex${i}`) - 0.5) * 900 + Math.sin(t * 2 + i) * 30;
      const r = 2 + random(`er${i}`) * 4 + cool * 3;
      return <circle key={i} cx={x} cy={y} r={r} fill={cool > 0.5 ? '#f4fff6' : '#ffb347'} opacity={0.6 * (y / 1600)} />;
    })}
  </g>
);

const Flowers: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    {new Array(22).fill(0).map((_, i) => {
      const x = 80 + random(`fx${i}`) * 920;
      const y = 1480 + random(`fy${i}`) * 260;
      const delay = random(`fd${i}`) * 0.5;
      const s = interpolate(k, [delay, Math.min(1, delay + 0.5)], [0, 1], clamp) * (0.7 + random(`fs${i}`) * 0.6);
      const hue = ['#f6c1d0', '#ffffff', '#f9e59a', '#c9b6f2'][i % 4];
      return (
        <g key={i} transform={`translate(${x}, ${y + Math.sin(t * 1.5 + i) * 4}) scale(${s})`}>
          <line x1={0} y1={0} x2={0} y2={70} stroke="#4f8a5b" strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((p) => (
            <ellipse key={p} cx={Math.cos((p / 5) * Math.PI * 2) * 16} cy={Math.sin((p / 5) * Math.PI * 2) * 16} rx={14} ry={9} transform={`rotate(${(p / 5) * 360} ${Math.cos((p / 5) * Math.PI * 2) * 16} ${Math.sin((p / 5) * Math.PI * 2) * 16})`} fill={hue} />
          ))}
          <circle r={8} fill="#f2b84b" />
        </g>
      );
    })}
  </g>
);

const FireWorld: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ignite = interpolate(t, [PS(1), PS(1) + 1.2], [0, 1], clamp);
  const grow = interpolate(t, [PS(1), PS(5), PS(6)], [0.35, 0.85, 1.05], clamp);
  const cool = coolAt(t);
  const shake = t > PS(5) && t < PS(6) + 0.3 ? Math.sin(t * 60) * 4 * (1 - cool) : 0;
  const sky = mix([10, 6, 8], [150, 205, 220], cool);
  const sky2 = mix([60, 18, 6], [235, 245, 225], cool);
  const glow = (1 - cool) * ignite;
  const zoom = interpolate(t, [0, PS(6)], [1, 1.1], clamp) - cool * 0.08;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${sky} 0%, ${sky2} 75%)`}}>
      <svg width={1080} height={1920} style={{transform: `translate(${shake}px, 0) scale(${zoom})`}}>
        <defs>
          <radialGradient id="fireglow" cx="50%" cy="80%" r="60%">
            <stop offset="0%" stopColor="#ff8a1f" stopOpacity={0.75} />
            <stop offset="100%" stopColor="#ff3d00" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="peace" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.7} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </radialGradient>
        </defs>
        {new Array(40).fill(0).map((_, i) => (
          <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 900} r={1.5 + random(`sr${i}`) * 2} fill="#fff" opacity={(1 - ignite * 0.7) * (1 - cool) * 0.7} />
        ))}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#fireglow)" opacity={glow} />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#peace)" opacity={cool} />
        <path d="M0 1520 Q 540 1460 1080 1520 L1080 1920 L0 1920 Z" fill={mix([40, 22, 14], [118, 170, 110], cool)} />
        <g opacity={1 - interpolate(ignite, [0, 1], [0, 0.6]) - cool * 0.4}>
          <Logs t={t} />
        </g>
        <g opacity={ignite}>
          <Flames t={t} power={grow} cool={cool} />
        </g>
        <Embers t={t} cool={cool} />
        <Flowers t={t} k={cool} />
      </svg>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, s2f(PS(2) - 0.8), s2f(PS(2))], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 230, opacity: o}}>
      <div dir="rtl" style={{fontFamily: 'Amiri', fontSize: 64, color: '#f6d28a', textShadow: '0 4px 20px #000'}}>
        قصة إبراهيم عليه السلام
      </div>
      <div style={{width: 260, height: 3, background: 'linear-gradient(90deg, transparent, #e0a54a, transparent)', marginTop: 14}} />
    </AbsoluteFill>
  );
};

// soft dark band behind captions so text stays readable on bright backgrounds
const CaptionBand: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const o = 0.3 + coolAt(t) * 0.4;
  return <AbsoluteFill style={{background: `linear-gradient(transparent 50%, rgba(0,0,0,${o}) 62%, rgba(0,0,0,${o}) 80%, transparent 92%)`}} />;
};

export const Ibrahim: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontFaces}</style>
      <FireWorld />
      <CaptionBand />
      <Sequence from={0} durationInFrames={s2f(PS(2))}>
        <Title />
      </Sequence>
      {PHRASES.map((p, i) => {
        const from = s2f(p.words[0].s - 0.15);
        const next = PHRASES[i + 1];
        const end = next ? s2f(next.words[0].s - 0.15) : durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={end - from}>
            <Caption p={p} />
          </Sequence>
        );
      })}
      <Audio src={staticFile('ibrahim.mp3')} />
    </AbsoluteFill>
  );
};
