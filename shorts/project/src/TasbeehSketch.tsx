// "Two words that wipe sins away, even like the foam of the sea" — sketch house style, religious information.
// Hadith 1: «كلمتان خفيفتان على اللسان…» Bukhari 6406, Muslim 2694 (text shown exactly).
// Hadith 2: «من قال سبحان الله وبحمده في يوم مائة مرة حطت خطاياه وإن كانت مثل زبد البحر» Bukhari 6405, Muslim 2691.
// The Prophet ﷺ is never depicted: only a glowing scroll. Sins = dark blots only.
// Narrator = owner, drawn: off-white thobe + dark green cloak with gold trim, bareheaded, seashore at dusk.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import W from './tasbeeh-words.json';
import ENV from './tasbeeh-env.json';
import {bump, DarkRoom, Figure, K, lerp, NarratorSk, Neon, Outfit, Overlay, RedRoom, SDefs, sketchFonts, sm, Sparkles, Glow, useT, walkPose, WordCaption, VerseCard, rnd} from './sketch/kit';

export const T_FPS = 30;
const BODY_AT = 5.35;
const OUTRO_AT = 40.2;
export const T_SEC = 46.4;
const XF = 0.5;

type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t, s: s + off, e: e + off}));
const words = [...mk(W.intro as WT[], 0), ...mk(W.body as WT[], BODY_AT), ...mk(W.outro as WT[], OUTRO_AT)];
const RAW = mk(W.bodyRaw as WT[], BODY_AT);
const H1 = RAW.slice(7, 23); // كلمتان … العظيم
const H2 = RAW.slice(31, 47); // من قال … البحر
const H1_ON = [H1[0].s - 0.25, H1[H1.length - 1].e + 0.45];
const H2_ON = [H2[0].s - 0.25, H2[H2.length - 1].e + 0.45];
const B = (x: number) => BODY_AT + x; // body-relative time

const OUTFIT: Outfit = {thobe: '#ece6d8', cloak: '#1f4a36', trim: '#d9b24a'};
const ampAt = (arr: number[], t: number) => {
  const i = Math.floor(t * 30);
  if (i < 0 || i >= arr.length) return 0;
  return (arr[i] + (arr[i - 1] ?? arr[i]) + (arr[i + 1] ?? arr[i])) / 3;
};

const Shot: React.FC<{t: number; a: number; b: number; children: React.ReactNode; push?: [number, number]}> = ({t, a, b, children, push = [1, 1.04]}) => {
  if (t < a - XF || t > b + 0.04) return null;
  const o = a === 0 ? 1 : Math.min(1, Math.max(0, (t - (a - XF)) / XF));
  const z = lerp(push[0], push[1], Math.min(1, Math.max(0, (t - a) / Math.max(0.1, b - a))));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <SDefs />
        <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>{children}</g>
        <Overlay />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- props ----------
const Spotlight: React.FC<{x: number; o?: number}> = ({x, o = 1}) => (
  <g opacity={o}>
    <path d={`M ${x - 90},0 L ${x + 90},0 L ${x + 330},1500 L ${x - 330},1500 Z`} fill="#fff3d6" opacity={0.13} />
    <path d={`M ${x - 50},0 L ${x + 50},0 L ${x + 220},1500 L ${x - 220},1500 Z`} fill="#fff3d6" opacity={0.1} />
    <ellipse cx={x} cy={1500} rx={330} ry={70} fill="#fff3d6" opacity={0.3} />
  </g>
);
const Big: React.FC<{x: number; y: number; txt: string; p: number; size?: number; color?: string}> = ({x, y, txt, p, size = 200, color = '#ffd23a'}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${0.75 + 0.25 * p})`} opacity={p}>
      <Glow x={0} y={-size * 0.3} r={size * 1.4} id="gGold" o={0.55} />
      <text x={0} y={0} textAnchor="middle" direction="rtl" fontFamily="Lalezar" fontSize={size} fill={color} stroke="#4a2a00" strokeWidth={8} paintOrder="stroke">{txt}</text>
    </g>
  );
};
const Label: React.FC<{x: number; y: number; txt: string; p: number; fill?: string; color?: string; fs?: number}> = ({x, y, txt, p, fill = '#2a0b0b', color = '#f3e3c0', fs = 60}) => {
  if (p <= 0) return null;
  const w = txt.length * fs * 0.5 + 70;
  return (
    <g transform={`translate(${x},${y}) scale(${0.85 + 0.15 * p})`} opacity={p}>
      <rect x={-w / 2} y={-fs * 0.85} width={w} height={fs * 1.55} rx={22} fill={fill} stroke={K.ink} strokeWidth={6} />
      <text x={0} y={fs * 0.28} textAnchor="middle" direction="rtl" fontFamily="Lalezar" fontSize={fs} fill={color}>{txt}</text>
    </g>
  );
};

// dusk seashore: sky, low sun, sea with moving foam, sand
const Shore: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b1636" />
        <stop offset="0.55" stopColor="#6a2f4a" />
        <stop offset="1" stopColor="#e3834a" />
      </linearGradient>
      <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b4f63" />
        <stop offset="1" stopColor="#14303f" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1010} fill="url(#duskSky)" />
    <Glow x={540} y={1000} r={420} id="gGold" o={0.55} />
    <circle cx={540} cy={1010} r={130} fill="#ffcf73" stroke={K.ink} strokeWidth={6} />
    <rect x={0} y={1010} width={1080} height={330} fill="url(#seaG)" stroke={K.ink} strokeWidth={6} />
    <path d="M 470,1030 L 610,1030 M 430,1070 L 650,1070 M 490,1110 L 590,1110" stroke="#ffcf73" strokeWidth={6} opacity={0.55} />
    {[1150, 1220, 1290].map((y, i) => {
      const ph = t * (1.2 + i * 0.3) + i;
      const d = Array.from({length: 13}).map((_, k) => `${k === 0 ? 'M' : 'L'} ${k * 90},${y + Math.sin(ph + k * 0.9) * 9}`).join(' ');
      return <path key={i} d={d} stroke="#eef7f7" strokeWidth={8 - i * 1.5} fill="none" opacity={0.75} strokeLinecap="round" />;
    })}
    <path d={`M 0,1330 ${Array.from({length: 13}).map((_, k) => `L ${k * 90},${1330 + Math.sin(t * 1.5 + k) * 12}`).join(' ')} L 1080,1920 L 0,1920 Z`} fill="#d9b98a" stroke={K.ink} strokeWidth={7} />
    <path d={`M 0,1332 ${Array.from({length: 13}).map((_, k) => `L ${k * 90},${1332 + Math.sin(t * 1.5 + k) * 12}`).join(' ')}`} stroke="#ffffff" strokeWidth={14} fill="none" opacity={0.8} strokeLinecap="round" />
  </g>
);
const Foam: React.FC<{t: number; n: number; y0: number; y1: number; seed: number; o?: number}> = ({t, n, y0, y1, seed, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const x = 60 + rnd(seed + i) * 960;
      const sp = 0.25 + rnd(seed + i + 50) * 0.35;
      const ph = (t * sp + rnd(seed + i + 90)) % 1;
      const y = lerp(y1, y0, ph);
      const r = 8 + rnd(seed + i + 130) * 22;
      return <circle key={i} cx={x + Math.sin(t * 2 + i) * 12} cy={y} r={r} fill="#f4fbff" opacity={0.75 * Math.sin(ph * Math.PI)} stroke={K.ink} strokeWidth={2} />;
    })}
  </g>
);
// glowing scroll (stands for the hadith; the Prophet ﷺ is never drawn)
const Scroll: React.FC<{x: number; y: number; s: number; p: number; t: number}> = ({x, y, s, p, t}) => {
  const h = lerp(30, 420, p);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={0} r={360} id="gGold" o={0.55 + 0.1 * Math.sin(t * 2)} />
      <rect x={-200} y={-h / 2} width={400} height={h} fill="#f3e2b4" stroke={K.ink} strokeWidth={7} />
      {p > 0.5 ? [-110, -40, 30, 100].map((yy, i) => <path key={i} d={`M -150,${yy * p} L ${150 - i * 30},${yy * p}`} stroke="#b0884a" strokeWidth={8} opacity={sm(p, 0.5, 1)} strokeLinecap="round" />) : null}
      {[-h / 2, h / 2].map((yy, i) => (
        <g key={i}>
          <rect x={-230} y={yy - 26} width={460} height={52} rx={26} fill="#c48a3a" stroke={K.ink} strokeWidth={7} />
          <circle cx={-236} cy={yy} r={20} fill="#8a5a20" stroke={K.ink} strokeWidth={5} />
          <circle cx={236} cy={yy} r={20} fill="#8a5a20" stroke={K.ink} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
};
const Scales: React.FC<{x: number; y: number; s: number; t: number; tip: number}> = ({x, y, s, t, tip}) => {
  const k = -tip * 16 + Math.sin(t * 1.4) * 2 * (1 - tip);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={-180} r={280} id="gGold" o={0.45} />
      <path d="M 0,0 L 0,-300 M -90,0 L 90,0" stroke="#d99a10" strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(0,-300) rotate(${k})`}>
        <path d="M -190,0 L 190,0" stroke="#d99a10" strokeWidth={12} strokeLinecap="round" />
        {[-190, 190].map((xx) => (
          <g key={xx} transform={`translate(${xx},0) rotate(${-k})`}>
            <path d="M 0,0 L -70,130 M 0,0 L 70,130" stroke="#b07a10" strokeWidth={4} />
            <path d="M -80,130 Q 0,185 80,130 Z" fill="url(#heartG)" stroke="#7a4a00" strokeWidth={5} />
            {xx < 0 && tip > 0.05 ? (
              <g opacity={tip}>
                <Glow x={0} y={100} r={90} id="gGold" o={0.8} />
                <circle cx={-24} cy={112} r={20} fill="#ffe07a" stroke="#7a4a00" strokeWidth={4} />
                <circle cx={22} cy={108} r={24} fill="#ffe07a" stroke="#7a4a00" strokeWidth={4} />
              </g>
            ) : null}
          </g>
        ))}
      </g>
      <circle cx={0} cy={-312} r={16} fill={K.gold} stroke="#7a4a00" strokeWidth={4} />
    </g>
  );
};
// a glowing word orb flying from the speaker into the pan
const Orb: React.FC<{x: number; y: number; p: number; txt: string}> = ({x, y, p, txt}) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <g transform={`translate(${x},${y})`} opacity={Math.sin(p * Math.PI) * 0.6 + 0.4}>
      <Glow x={0} y={0} r={110} id="gGold" o={0.9} />
      <text x={0} y={18} textAnchor="middle" direction="rtl" fontFamily="Lalezar" fontSize={64} fill="#fff4c4" stroke="#5a3a00" strokeWidth={5} paintOrder="stroke">{txt}</text>
    </g>
  );
};
const Book: React.FC<{x: number; y: number; s: number; p: number; title: string; color: string}> = ({x, y, s, p, title, color}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y + (1 - p) * 120}) scale(${s})`} opacity={p}>
      <Glow x={0} y={-40} r={260} id="gGold" o={0.45} />
      <rect x={-150} y={-230} width={300} height={400} rx={18} fill={color} stroke={K.ink} strokeWidth={9} />
      <rect x={-150} y={-230} width={44} height={400} fill="#000" opacity={0.25} />
      <rect x={-90} y={-170} width={210} height={110} rx={10} fill="none" stroke={K.gold} strokeWidth={6} />
      <text x={15} y={-96} textAnchor="middle" direction="rtl" fontFamily="Lalezar" fontSize={58} fill={K.gold}>{title}</text>
      <path d="M -60,40 L 90,40 M -60,80 L 90,80" stroke={K.gold} strokeWidth={5} opacity={0.6} />
    </g>
  );
};
const Check: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${0.6 + 0.4 * p})`} opacity={p}>
      <circle r={62} fill={K.green} stroke={K.ink} strokeWidth={7} />
      <path d="M -28,2 L -6,26 L 32,-22" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
// dark blot = a sin; it fades away when wiped
const Blot: React.FC<{x: number; y: number; r: number; t: number; gone: number; i: number}> = ({x, y, r, t, gone, i}) => {
  if (gone >= 1) return null;
  const pts = Array.from({length: 9}).map((_, k) => {
    const a = (k / 9) * Math.PI * 2;
    const rr = r * (0.8 + 0.3 * rnd(i * 13 + k)) + Math.sin(t * 3 + k + i) * 3;
    return `${k === 0 ? 'M' : 'L'} ${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  });
  return (
    <g opacity={1 - gone} transform={`translate(${x},${y}) scale(${1 - gone * 0.6}) translate(${-x},${-y})`}>
      <path d={`${pts.join(' ')} Z`} fill="#1a1216" stroke="#5b2a4a" strokeWidth={5} />
    </g>
  );
};
const Clock: React.FC<{x: number; y: number; s: number; spin: number}> = ({x, y, s, spin}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={0} r={220} id="gCyan" o={0.35} />
    <circle r={130} fill={K.white} stroke={K.ink} strokeWidth={9} />
    <path d={`M 0,0 L 0,-118 A 118,118 0 ${spin > 0.5 ? 1 : 0} 1 ${Math.sin(spin * Math.PI * 2) * 118},${-Math.cos(spin * Math.PI * 2) * 118} Z`} fill={K.cyan} opacity={0.45} />
    {Array.from({length: 12}).map((_, i) => <path key={i} d="M 0,-110 L 0,-94" stroke={K.ink} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
    <path d="M 0,0 L 0,-95" stroke={K.red} strokeWidth={9} strokeLinecap="round" transform={`rotate(${spin * 360 * 2})`} />
    <circle r={10} fill={K.ink} />
  </g>
);
const Beads: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x},${y}) rotate(${Math.sin(t * 4) * 6})`}>
    {Array.from({length: 11}).map((_, i) => {
      const a = (i / 11) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * 34} cy={50 + Math.sin(a) * 40} r={9} fill={i === Math.floor(t * 4) % 11 ? '#ffe07a' : '#3fb6a8'} stroke={K.ink} strokeWidth={3} />;
    })}
    <path d="M 0,10 L 0,-10" stroke={K.ink} strokeWidth={4} />
  </g>
);
const Moon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={0} r={220} id="gGold" o={0.4} />
    <path d="M 40,-110 A 115,115 0 1 0 40,110 A 90,90 0 1 1 40,-110 Z" fill="#fff1b8" stroke={K.ink} strokeWidth={6} />
  </g>
);
const Phone: React.FC<{x: number; y: number; s: number; p: number; t: number; t0: number}> = ({x, y, s, p, t, t0}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s * (0.7 + 0.3 * p)}) rotate(${(1 - p) * 12})`} opacity={p}>
      <rect x={-150} y={-280} width={300} height={560} rx={44} fill="#0c0c0c" stroke="#333" strokeWidth={8} />
      <rect x={-128} y={-250} width={256} height={500} rx={28} fill="#1d7a10" />
      <Neon d="M -60,-90 L 60,-90 C 80,-90 90,-80 90,-60 L 90,0 C 90,20 80,30 60,30 L -10,30 L -50,70 L -46,30 L -60,30 C -80,30 -90,20 -90,0 L -90,-60 C -90,-80 -80,-90 -60,-90 Z" color={K.green} w={6} />
      {[0, 1, 2].map((i) => <Neon key={i} d={`M ${-60},${-60 + i * 26} L ${lerp(-60, 60, Math.min(1, Math.max(0, (t - t0 - i * 0.25) / 0.4)))},${-60 + i * 26}`} color="#eaffea" w={5} />)}
      <Neon d={`M 0,${170 - ((t * 60) % 40)} L 0,110 M -30,140 L 0,110 L 30,140`} color={K.green} w={6} />
    </g>
  );
};
const SubBtn: React.FC<{x: number; y: number; p: number; t: number}> = ({x, y, p, t}) => {
  if (p <= 0) return null;
  const pulse = 1 + 0.05 * Math.sin(t * 8) * p;
  return (
    <g transform={`translate(${x},${y}) scale(${(0.6 + 0.4 * p) * pulse})`} opacity={p}>
      <rect x={-230} y={-70} width={460} height={140} rx={40} fill="#e62117" stroke={K.ink} strokeWidth={8} />
      <g transform="translate(-150,-6)">
        <path d="M -30,10 C -30,-40 30,-40 30,10 L 38,24 L -38,24 Z" fill="#fff" stroke={K.ink} strokeWidth={3} />
        <circle cx={0} cy={34} r={9} fill="#fff" />
        <g transform={`rotate(${Math.sin(t * 14) * 14 * p})`} />
      </g>
      <text x={40} y={26} textAnchor="middle" direction="rtl" fontFamily="Lalezar" fontSize={84} fill="#fff">اشترك</text>
    </g>
  );
};

// ---------- the film ----------
export const TasbeehSketch: React.FC = () => {
  const t = useT();
  const ampI = ampAt(ENV.intro, t);
  const ampO = ampAt(ENV.outro, t - OUTRO_AT);
  const walk = sm(t, B(32.1), B(34.7));
  const count = Math.round(lerp(0, 100, sm(t, B(23.3), B(24.5))));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{sketchFonts}</style>

      {/* 1 — hook: narrator on the shore, sea foam rising, a glowing "2" */}
      <Shot t={t} a={0} b={5.35} push={[1.0, 1.06]}>
        <Shore t={t} />
        <Foam t={t} n={16} y0={700} y1={1300} seed={3} o={sm(t, 3.9, 4.5)} />
        <NarratorSk x={540} y={1640} s={1.05} t={t} amp={ampI} outfit={OUTFIT} gesture={sm(t, 0.2, 0.7)} mood="smile" blink={bump(t, 2.6, 0.1)} />
        <Big x={540} y={430} txt="٢" p={sm(t, -0.3, 0.05)} size={300} />
        <Label x={540} y={560} txt="كلمتان فقط" p={sm(t, -0.3, 0.05)} fill="#ffd23a" color="#3a2200" fs={64} />
      </Shot>

      {/* 2 — "the Messenger ﷺ said": a glowing scroll unrolls */}
      <Shot t={t} a={5.35} b={B(3.6)}>
        <DarkRoom />
        <Spotlight x={540} />
        <Scroll x={540} y={880} s={1.0} p={sm(t, 5.6, 7.4)} t={t} />
        <Sparkles t={t} n={10} x0={300} x1={780} y0={600} y1={1150} seed={7} o={sm(t, 6.0, 6.6)} />
      </Shot>

      {/* 3 — hadith 1: light on the tongue, heavy on the scale */}
      <Shot t={t} a={B(3.6)} b={B(15.3)} push={[1.0, 1.03]}>
        <RedRoom spot={0.6} />
        <Figure x={230} y={1640} s={0.8} mood="smile" pose={{la: [8, -4], ra: [-40 - 20 * bump(t, B(12.2), 1.2), -30], ll: [3, 0], rl: [-3, 0]}} />
        <Scales x={680} y={1640} s={1.05} t={t} tip={sm(t, B(7.3), B(8.4))} />
        <Orb x={lerp(420, 480, sm(t, B(11.1), B(13.0)))} y={lerp(1000, 1430, sm(t, B(11.1), B(13.0)))} p={sm(t, B(11.1), B(13.0))} txt="سبحان الله وبحمده" />
        <Orb x={lerp(420, 480, sm(t, B(13.3), B(15.0)))} y={lerp(1000, 1430, sm(t, B(13.3), B(15.0)))} p={sm(t, B(13.3), B(15.0))} txt="سبحان الله العظيم" />
        <g opacity={sm(t, B(8.7), B(9.3))}>
          <Glow x={230} y={1080} r={120} id="gGold" o={0.6} />
          <path d="M 230,1130 C 190,1100 160,1070 160,1040 C 160,1020 175,1005 195,1005 C 210,1005 222,1015 230,1028 C 238,1015 250,1005 265,1005 C 285,1005 300,1020 300,1040 C 300,1070 270,1100 230,1130 Z" fill="url(#heartG)" stroke="#8a5200" strokeWidth={5} />
        </g>
      </Shot>

      {/* 4 — "narrated by al-Bukhari and Muslim" + "and he ﷺ said" */}
      <Shot t={t} a={B(15.3)} b={B(20.1)}>
        <DarkRoom />
        <Spotlight x={540} />
        <Book x={330} y={1120} s={1.0} p={sm(t, B(15.8), B(16.3))} title="البخاري" color="#3a2a6a" />
        <Book x={750} y={1120} s={1.0} p={sm(t, B(16.6), B(17.1))} title="مسلم" color="#6a2a2a" />
        <Check x={330} y={830} p={sm(t, B(16.4), B(16.8))} />
        <Check x={750} y={830} p={sm(t, B(17.1), B(17.5))} />
        <Label x={540} y={560} txt="حديث صحيح" p={sm(t, B(17.2), B(17.6))} fill="#ffd23a" color="#3a2200" fs={70} />
        <g opacity={sm(t, B(17.9), B(18.5))}>
          <Scroll x={540} y={1530} s={0.55} p={sm(t, B(18.0), B(19.4))} t={t} />
        </g>
      </Shot>

      {/* 5 — hadith 2: 100 times a day, sins wiped even like sea foam */}
      <Shot t={t} a={B(20.1)} b={B(28.5)} push={[1.0, 1.04]}>
        <Shore t={t} />
        <Foam t={t} n={22} y0={950} y1={1320} seed={21} o={sm(t, B(26.9), B(27.6))} />
        {Array.from({length: 9}).map((_, i) => (
          <Blot key={i} i={i} t={t} x={180 + (i % 5) * 180 + (i > 4 ? 90 : 0)} y={1480 + (i > 4 ? 170 : 0) + Math.sin(t * 2 + i) * 8} r={52 + rnd(i + 3) * 20} gone={sm(t, B(24.5) + i * 0.08, B(25.6) + i * 0.08)} />
        ))}
        <Sparkles t={t} n={12} x0={150} x1={930} y0={1400} y1={1720} seed={9} o={bump(t, B(25.4), 0.9)} />
        {t > B(23.0) ? <Big x={540} y={1020} txt={`${count}`} p={sm(t, B(23.0), B(23.4))} size={210} color="#fff4c4" /> : null}
      </Shot>

      {/* 6 — 100 times = about two minutes */}
      <Shot t={t} a={B(28.5)} b={B(32.0)}>
        <RedRoom spot={0.7} />
        <Clock x={540} y={1050} s={1.25} spin={sm(t, B(28.8), B(31.4))} />
        <Big x={540} y={600} txt="١٠٠ مرة" p={sm(t, B(28.7), B(29.2))} size={170} />
        <Label x={540} y={1400} txt="دقيقتين فقط" p={sm(t, B(31.0), B(31.4))} fill="#ffd23a" color="#3a2200" fs={74} />
      </Shot>

      {/* 7 — say it on your way, or before you sleep */}
      <Shot t={t} a={B(32.0)} b={OUTRO_AT + 0.1}>
        <DarkRoom />
        <Moon x={830} y={380} s={lerp(0.6, 1.0, sm(t, B(33.6), B(34.4)))} />
        <Sparkles t={t} n={14} x0={60} x1={1020} y0={150} y1={700} seed={31} o={sm(t, B(33.6), B(34.2))} />
        <path d="M 0,1560 L 1080,1560" stroke="#3a2a20" strokeWidth={10} />
        <Figure x={lerp(220, 600, walk)} y={1560} s={0.85} mood="smile" pose={walk > 0 && walk < 1 ? walkPose(t * 7, 1) : {la: [8, -4], ra: [-30, -50], ll: [3, 0], rl: [-3, 0]}} />
        <Beads x={lerp(220, 600, walk) - 70} y={1230} t={t} />
        <Label x={300} y={700} txt="في طريقك" p={sm(t, B(32.6), B(33.0))} />
        <Label x={300} y={850} txt="قبل النوم" p={sm(t, B(33.9), B(34.3))} fill="#ffd23a" color="#3a2200" />
      </Shot>

      {/* 8 — narrator outro on the shore: comments + subscribe */}
      <Shot t={t} a={OUTRO_AT + 0.1} b={T_SEC} push={[1.0, 1.04]}>
        <Shore t={t} />
        <NarratorSk x={400} y={1640} s={0.98} t={t} amp={ampO} outfit={OUTFIT} gesture={sm(t, OUTRO_AT + 0.2, OUTRO_AT + 0.7)} point={sm(t, OUTRO_AT + 1.0, OUTRO_AT + 1.4)} mood="smile" blink={bump(t, OUTRO_AT + 1.9, 0.1)} look={0.6} />
        <Phone x={850} y={820} s={0.62} p={sm(t, OUTRO_AT + 0.9, OUTRO_AT + 1.4)} t={t} t0={OUTRO_AT + 1.2} />
        <SubBtn x={540} y={330} p={sm(t, OUTRO_AT + 2.7, OUTRO_AT + 3.1)} t={t} />
      </Shot>

      {/* hadith cards (exact text) */}
      {t >= H1_ON[0] - 0.3 && t <= H1_ON[1] + 0.3 ? (
        <VerseCard t={t} words={H1} refText="رواه البخاري ٦٤٠٦ · ومسلم ٢٦٩٤" y={230} o={sm(t, H1_ON[0] - 0.3, H1_ON[0]) * (1 - sm(t, H1_ON[1], H1_ON[1] + 0.3))} />
      ) : null}
      {t >= H2_ON[0] - 0.3 && t <= H2_ON[1] + 0.3 ? (
        <VerseCard t={t} words={H2} refText="رواه البخاري ٦٤٠٥ · ومسلم ٢٦٩١" y={230} o={sm(t, H2_ON[0] - 0.3, H2_ON[0]) * (1 - sm(t, H2_ON[1], H2_ON[1] + 0.3))} />
      ) : null}

      <WordCaption t={t} words={words} y={1440} hidden={(x) => (x >= H1_ON[0] && x <= H1_ON[1]) || (x >= H2_ON[0] && x <= H2_ON[1])} />

      <Audio src={staticFile('tasbeeh/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * T_FPS)} layout="none"><Audio src={staticFile('tasbeeh/body.mp3')} /></Sequence>
      <Sequence from={Math.round(OUTRO_AT * T_FPS)} layout="none"><Audio src={staticFile('tasbeeh/outro.mp3')} /></Sequence>
      <Audio src={staticFile('tasbeeh/sfx.wav')} />
    </AbsoluteFill>
  );
};
