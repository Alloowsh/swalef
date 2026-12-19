// Shared cinematic toolkit: timeline from narration, kinetic Arabic captions, overlays.
// Rules (see shorts/STYLE.md): no shake, no flash, no sudden zoom; slow eased motion only.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const CINE_FPS = 60;

export const cineFonts = `
@font-face{font-family:'Amiri';src:url('${staticFile('amiri.woff2')}') format('woff2');font-weight:700;}
@font-face{font-family:'Amiri';src:url('${staticFile('amiri400.woff2')}') format('woff2');font-weight:400;}
@font-face{font-family:'Cairo';src:url('${staticFile('cairo.woff2')}') format('woff2');font-weight:700;}
@font-face{font-family:'Cairo';src:url('${staticFile('cairo600.woff2')}') format('woff2');font-weight:600;}
`;

export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.45, 0, 0.25, 1); // gentle in-out
export const smooth = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...CL, easing: ease});

export const useTime = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

// ---------- narration timeline ----------
export type CWord = {t: string; s: number; e: number};
export type CPhrase = {words: CWord[]; verse?: string; start: number; end: number};
type Raw = {text: string; type: string; start: number; end: number};

export const buildTimeline = (raw: Raw[], counts: number[], verses: Record<number, string>, tail = 1.4) => {
  const words: CWord[] = raw
    .filter((w) => w.type === 'word' && !/^\[.*\]$/.test(w.text) && w.text.trim() !== 'ۖ')
    .map((w) => ({t: w.text.replace(/[.:]$/, ''), s: w.start, e: w.end}));
  const phrases: CPhrase[] = [];
  let k = 0;
  counts.forEach((c, i) => {
    const ws = words.slice(k, k + c);
    phrases.push({words: ws, verse: verses[i], start: ws[0].s, end: ws[ws.length - 1].e});
    k += c;
  });
  if (k !== words.length) throw new Error(`word count mismatch ${k} vs ${words.length}`);
  const total = Math.ceil((words[words.length - 1].e + tail) * 2) / 2;
  return {words, phrases, total, PS: (i: number) => phrases[i].start, PE: (i: number) => phrases[i].end};
};

// ---------- kinetic typography ----------
const stripMarks = (s: string) => s.replace(/[\u064B-\u0652\u0670\u0640…،,.:]/g, '');

export const KineticCaptions: React.FC<{phrases: CPhrase[]; highlight: string[]; total: number}> = ({phrases, highlight, total}) => {
  const t = useTime();
  const idx = phrases.findIndex((p, i) => {
    const next = phrases[i + 1];
    return t >= p.start - 0.35 && t < (next ? next.start - 0.35 : total);
  });
  if (idx < 0) return null;
  const p = phrases[idx];
  const next = phrases[idx + 1];
  const outAt = next ? next.start - 0.35 : total - 0.4;
  const out = 1 - smooth(t, outAt - 0.3, outAt);
  const isVerse = !!p.verse;
  const hl = new Set(highlight.map(stripMarks));
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: isVerse ? 1020 : 1240, opacity: out}}>
      {isVerse && (
        <div style={{width: 520 * smooth(t, p.start - 0.3, p.start + 0.6), height: 2, background: 'linear-gradient(90deg, transparent, rgba(232,195,116,0.9), transparent)', marginBottom: 34}} />
      )}
      <div
        dir="rtl"
        style={{
          width: 930,
          textAlign: 'center',
          fontFamily: isVerse ? 'Amiri' : 'Cairo',
          fontWeight: isVerse ? 700 : 600,
          fontSize: isVerse ? 86 : 70,
          lineHeight: isVerse ? 1.8 : 1.55,
          letterSpacing: 0,
        }}
      >
        {p.words.map((w, i) => {
          const a = smooth(t, w.s - 0.18, w.s + 0.22);
          const speaking = t >= w.s && t < w.e + 0.1;
          const important = hl.has(stripMarks(w.t));
          const base = isVerse ? '#f6e3b0' : '#f7f4ee';
          const gold = '#f0c76a';
          const color = isVerse ? (speaking ? '#fff4d6' : base) : important ? gold : base;
          const glow = speaking ? (isVerse ? '0 0 28px rgba(255,220,150,0.55)' : important ? '0 0 22px rgba(240,199,106,0.45)' : '0 0 16px rgba(255,255,255,0.25)') : 'none';
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                color,
                opacity: a,
                transform: `translateY(${(1 - a) * 14}px)`,
                filter: `blur(${(1 - a) * 6}px)`,
                textShadow: `0 3px 14px rgba(0,0,0,0.75)${glow !== 'none' ? ', ' + glow : ''}`,
                marginInline: isVerse ? 9 : 7,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
      {isVerse && (
        <div
          dir="rtl"
          style={{
            fontFamily: 'Cairo',
            fontWeight: 600,
            fontSize: 34,
            color: 'rgba(232,195,116,0.95)',
            marginTop: 26,
            opacity: smooth(t, p.end - 0.2, p.end + 0.4),
            textShadow: '0 2px 10px rgba(0,0,0,0.8)',
          }}
        >
          {p.verse?.startsWith('رواه') ? p.verse : `﴿ ${p.verse} ﴾`}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- title card ----------
export const CineTitle: React.FC<{text: string; until: number}> = ({text, until}) => {
  const t = useTime();
  const o = smooth(t, 0.1, 1.1) * (1 - smooth(t, until - 0.8, until));
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 250, opacity: o}}>
      <div dir="rtl" style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 62, color: '#efe2c4', letterSpacing: 1, textShadow: '0 4px 24px rgba(0,0,0,0.8)', transform: `translateY(${(1 - smooth(t, 0.1, 1.4)) * 10}px)`}}>
        {text}
      </div>
      <div style={{width: 300 * smooth(t, 0.4, 1.6), height: 1.5, background: 'linear-gradient(90deg, transparent, rgba(232,195,116,0.85), transparent)', marginTop: 16}} />
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,${strength}) 100%)`}} />
);

// static film grain (fixed seed, no flicker)
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => (
  <AbsoluteFill style={{opacity, mixBlendMode: 'overlay'}}>
    <svg width={1080} height={1920}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

// darkened band that keeps captions readable without a visible box
export const CaptionShade: React.FC<{strength?: number}> = ({strength = 0.5}) => (
  <AbsoluteFill style={{background: `linear-gradient(transparent 46%, rgba(4,8,14,${strength}) 58%, rgba(4,8,14,${strength}) 78%, transparent 92%)`}} />
);

// out-of-focus floating particles with parallax depth (bokeh embers / dust / spray)
export const Bokeh: React.FC<{count: number; color: string; opacity: number; seed: string; rise?: number; drift?: number; minR?: number; maxR?: number; yMin?: number; yMax?: number}> = ({
  count,
  color,
  opacity,
  seed,
  rise = 30,
  drift = 10,
  minR = 4,
  maxR = 26,
  yMin = 0,
  yMax = 1920,
}) => {
  const t = useTime();
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id={`bk-${seed}`}>
            <stop offset="0%" stopColor={color} stopOpacity={0.9} />
            <stop offset="60%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </radialGradient>
        </defs>
        {new Array(count).fill(0).map((_, i) => {
          const depth = random(`${seed}d${i}`);
          const r = minR + depth * (maxR - minR);
          const span = yMax - yMin + 200;
          const y = yMax + 100 - ((random(`${seed}y${i}`) * span + t * rise * (0.4 + depth)) % span);
          const x = random(`${seed}x${i}`) * 1080 + Math.sin(t * 0.35 + i * 1.3) * drift * (0.5 + depth);
          const tw = 0.8 + 0.2 * Math.sin(t * 0.5 + i * 2.1);
          // fade in/out near the wrap edges so particles never pop
          const edge = Math.max(0, Math.min(1, (y - (yMin - 100)) / 220, (yMax + 100 - y) / 220));
          return <circle key={i} cx={x} cy={y} r={r} fill={`url(#bk-${seed})`} opacity={edge * tw * (0.35 + depth * 0.65)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// slow-drifting mist layers (parallax), soft and blurred
export const Mist: React.FC<{opacity: number; color?: string; y?: number; speed?: number; seed?: string}> = ({opacity, color = '200,215,230', y = 1000, speed = 12, seed = 'm'}) => {
  const t = useTime();
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity, filter: 'blur(28px)'}}>
      <svg width={1080} height={1920}>
        {new Array(7).fill(0).map((_, i) => {
          const depth = 0.4 + random(`${seed}${i}`) * 0.6;
          const x = ((random(`${seed}x${i}`) * 2400 + t * speed * depth) % 2400) - 700;
          const edge = Math.max(0, Math.min(1, (x + 700) / 500, (1700 - x) / 500));
          return <ellipse key={i} cx={x} cy={y + (random(`${seed}y${i}`) - 0.5) * 260} rx={420 * depth} ry={70 * depth} fill={`rgba(${color},${(0.18 + 0.2 * depth) * edge})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// soft volumetric light shafts from a point (no flicker)
export const GodRays: React.FC<{opacity: number; cx?: number; cy?: number; color?: string}> = ({opacity, cx = 540, cy = 760, color = '255,226,170'}) => {
  const t = useTime();
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity, filter: 'blur(18px)', mixBlendMode: 'screen'}}>
      <svg width={1080} height={1920}>
        {new Array(11).fill(0).map((_, i) => {
          const a = -Math.PI / 2 + (i - 5) * 0.16 + Math.sin(t * 0.15 + i) * 0.02 + Math.PI;
          const w = 0.035 + random(`gr${i}`) * 0.04;
          const len = 1700;
          const p1 = `${cx + Math.cos(a - w) * len},${cy + Math.sin(a - w) * len}`;
          const p2 = `${cx + Math.cos(a + w) * len},${cy + Math.sin(a + w) * len}`;
          return <polygon key={i} points={`${cx},${cy} ${p1} ${p2}`} fill={`rgba(${color},${0.12 + 0.1 * random(`go${i}`)})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// static star field (2D, no twinkle, no aliasing shimmer)
export const StarField: React.FC<{opacity: number; maxY?: number}> = ({opacity, maxY = 820}) => {
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={1080} height={1920}>
        {new Array(140).fill(0).map((_, i) => {
          const d = random(`st${i}`);
          return <circle key={i} cx={random(`sx${i}`) * 1080} cy={Math.pow(random(`sy${i}`), 1.4) * maxY} r={0.9 + d * 1.6} fill="#e6eeff" opacity={0.35 + d * 0.55} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
