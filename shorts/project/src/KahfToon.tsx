// People of the Cave — hand-drawn 2D animation edition (house style: shorts/TOON.md).
// Narrator = the owner drawn as a character (beige thobe + brown farwa, bareheaded, old library).
// The youths are only ever seen from behind / hooded; no faces. Prophets are never depicted.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import W from './kahf-words.json';
import ENV from './kahf-env.json';
import {bump, Defs, Dog, Draw, Hand, lerp, Narrator, Outfit, P, PaperCaption, PaperOverlay, Phrase, sm, SleepingYouth, toonFonts, useT, Youth, YOUTH_CLOAKS} from './toon/kit';

export const KT_FPS = 30;
const BODY_AT = 5.6;
const OUTRO_AT = 28.6;
export const KT_SEC = 33.0;
const XF = 1.0;

type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t: t.replace(/[.:]$/, ''), s: s + off, e: e + off}));
const w = [...mk(W.intro as WT[], 0), ...mk(W.body as WT[], BODY_AT), ...mk(W.outro as WT[], OUTRO_AT)];
const ph = (a: number, b: number, verse = false): Phrase => ({words: w.slice(a, b), verse, start: w[a].s, end: w[b - 1].e});
// verse 25 is written on the scroll in scene 4, so it is not repeated on the caption strip
const PHRASES: Phrase[] = [ph(0, 4), ph(4, 7), ph(7, 10), ph(10, 14), ph(14, 17), ph(17, 19), ph(27, 30), ph(30, 35, true), ph(35, 38), ph(38, 40), ph(40, 46), ph(46, 49)];
const HIGHLIGHT = ['ثلاثمائةٍ', 'يوم!', 'بدينهم', 'كهف', 'السنون…', '«لَبِثْنَا', 'يَوْمًا', 'دينه…', 'الله', 'كلبهم؟'];
const VERSE25 = w.slice(19, 27);

const OUTFIT: Outfit = {thobe: '#e6d3ad', cloak: '#6e4a30', collar: '#e3cfa6', head: 'none'};
const ampAt = (arr: number[], t: number) => {
  const i = Math.floor(t * 30);
  if (i < 0 || i >= arr.length) return 0;
  return (arr[i] + (arr[i - 1] ?? arr[i]) + (arr[i + 1] ?? arr[i])) / 3;
};

// ---------- helpers ----------
const bez = (u: number, p: number[][]) => {
  const v = 1 - u;
  return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]);
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Cloud: React.FC<{cx: number; cy: number; sx: number; sy: number; o: number; tail?: [number, number]}> = ({cx, cy, sx, sy, o, tail}) => {
  const C: [number, number, number][] = [[-0.62, 0.1, 0.36], [-0.32, -0.25, 0.42], [0.05, -0.35, 0.45], [0.4, -0.22, 0.42], [0.66, 0.08, 0.36], [0.35, 0.3, 0.4], [-0.05, 0.36, 0.42], [-0.38, 0.3, 0.4]];
  return (
    <g opacity={o}>
      {tail ? (
        <>
          <circle cx={tail[0]} cy={tail[1]} r={14} fill={P.paper} stroke={P.ink} strokeWidth={6} />
          <circle cx={lerp(tail[0], cx, 0.35)} cy={lerp(tail[1], cy + sy * 0.4, 0.35)} r={22} fill={P.paper} stroke={P.ink} strokeWidth={6} />
        </>
      ) : null}
      {C.map(([x, y, r], i) => <circle key={`s${i}`} cx={cx + x * sx} cy={cy + y * sy} r={r * sy} fill={P.paper} stroke={P.ink} strokeWidth={14} />)}
      {C.map(([x, y, r], i) => <circle key={`f${i}`} cx={cx + x * sx} cy={cy + y * sy} r={r * sy} fill={P.paper} />)}
    </g>
  );
};
const Sun: React.FC<{x: number; y: number; r?: number; t: number}> = ({x, y, r = 34, t}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r * 2.2} fill="url(#glow)" opacity={0.7} />
    {Array.from({length: 8}).map((_, i) => {
      const a = (i / 8) * Math.PI * 2 + t * 0.4;
      return <path key={i} d={`M ${Math.cos(a) * r * 1.3},${Math.sin(a) * r * 1.3} L ${Math.cos(a) * r * 1.75},${Math.sin(a) * r * 1.75}`} stroke={P.rust} strokeWidth={6} strokeLinecap="round" />;
    })}
    <circle r={r} fill={P.gold} stroke={P.ink} strokeWidth={6} />
  </g>
);
const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 30}) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M 0,${-r} A ${r},${r} 0 1 0 0,${r} A ${r * 0.72},${r} 0 1 1 0,${-r} Z`} fill="#f3ead0" stroke={P.ink} strokeWidth={5} />
  </g>
);
const Scene: React.FC<{t: number; a: number; b: number; children: React.ReactNode; html?: React.ReactNode}> = ({t, a, b, children, html}) => {
  if (t < a - XF || t > b + 0.04) return null;
  const o = a === 0 ? 1 : Math.min(1, Math.max(0, (t - (a - XF)) / XF));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <Defs />
        {children}
        <PaperOverlay />
      </svg>
      {html}
    </AbsoluteFill>
  );
};

// ---------- set: old library (narrator) ----------
const BOOKC = ['#8d5b3f', '#6f7a5a', '#a8794a', '#5d6a7c', '#9a4f3a', '#c29a5c', '#7b6a52'];
const Shelf: React.FC<{x0: number; x1: number}> = ({x0, x1}) => (
  <g>
    <rect x={x0} y={180} width={x1 - x0} height={1400} fill="#8a6244" stroke={P.ink} strokeWidth={6} />
    {[0, 1, 2, 3].map((row) => {
      const y = 470 + row * 300;
      let x = x0 + 18;
      const books: React.ReactNode[] = [];
      let i = 0;
      while (x < x1 - 40) {
        const bw = 26 + rnd(row * 50 + i + x0) * 30;
        const bh = 170 + rnd(row * 70 + i * 3 + x0) * 90;
        const tilt = rnd(i * 9 + row + x0) > 0.88 ? 8 : 0;
        books.push(<rect key={i} x={x} y={y - bh} width={bw} height={bh} fill={BOOKC[Math.floor(rnd(i * 13 + row * 7 + x0) * BOOKC.length)]} stroke={P.ink} strokeWidth={4} transform={`rotate(${tilt},${x + bw},${y})`} />);
        if (rnd(i * 5 + x0) > 0.6) books.push(<path key={`l${i}`} d={`M ${x + 5},${y - bh + 24} L ${x + bw - 5},${y - bh + 24}`} stroke="#ecd6a6" strokeWidth={3} />);
        x += bw + 4;
        i++;
      }
      return (
        <g key={row}>
          {books}
          <rect x={x0} y={y} width={x1 - x0} height={22} fill="#6b4a32" stroke={P.ink} strokeWidth={5} />
        </g>
      );
    })}
  </g>
);
const Library: React.FC<{t: number}> = ({t}) => {
  const sway = Math.sin(t * 3.1) * 4 + Math.sin(t * 5.3) * 2;
  return (
    <g>
      <rect width={1080} height={1920} fill="#e7cfa4" />
      <path d="M 380,1580 L 380,620 C 380,420 700,420 700,620 L 700,1580 Z" fill="#dcbd8c" stroke={P.inkSoft} strokeWidth={5} />
      <Shelf x0={-20} x1={300} />
      <Shelf x0={780} x1={1100} />
      <rect x={0} y={1500} width={1080} height={420} fill="#8a6446" />
      <path d="M 0,1500 L 1080,1500" stroke={P.ink} strokeWidth={6} />
      {/* candle on a stand, right */}
      <g transform="translate(900,1360)">
        <circle cx={0} cy={-170} r={150} fill="url(#glow)" opacity={0.55} />
        <rect x={-70} y={-10} width={140} height={22} rx={6} fill="#6b4a32" stroke={P.ink} strokeWidth={5} />
        <rect x={-22} y={-120} width={44} height={110} rx={6} fill="#f3e6c6" stroke={P.ink} strokeWidth={5} />
        <path d={`M 0,-125 C ${-16 + sway},-150 ${-8 + sway},-178 ${sway * 1.4},-196 C ${10 + sway},-176 ${16 + sway * 0.5},-150 0,-125 Z`} fill={P.flame} stroke={P.ink} strokeWidth={4} />
      </g>
    </g>
  );
};

// ---------- set: cave interior ----------
const CaveInterior: React.FC<{t: number; dawn: number; cycle: number; townNew: number; children?: React.ReactNode}> = ({t, dawn, cycle, townNew, children}) => {
  const th = cycle * Math.PI * 2;
  const sun = [540 - Math.cos(th) * 300, 860 - Math.sin(th) * 330];
  const moon = [540 + Math.cos(th) * 300, 860 + Math.sin(th) * 330];
  const sunD = [lerp(sun[0], 700, dawn), lerp(sun[1], 700, dawn)];
  return (
    <g>
      {/* outside, seen through the mouth */}
      <rect width={1080} height={1100} fill={P.dusk} />
      <rect y={500} width={1080} height={500} fill={P.sky} opacity={0.7} />
      {dawn < 1 ? <Moon x={moon[0]} y={moon[1]} r={30} /> : null}
      <Sun x={sunD[0]} y={sunD[1]} r={30} t={t} />
      <path d="M 200,900 C 330,780 430,830 540,780 C 650,740 760,820 880,770 L 880,1100 L 200,1100 Z" fill="#c9996c" stroke={P.inkSoft} strokeWidth={4} />
      {/* the town in the valley — old houses give way to a new city */}
      <g opacity={1 - townNew}>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={420 + i * 46} y={850 - rnd(i + 3) * 30} width={40} height={60 + rnd(i + 3) * 30} fill="#d9b48a" stroke={P.ink} strokeWidth={4} />
        ))}
        <rect x={560} y={760} width={34} height={140} fill="#5b4a40" stroke={P.ink} strokeWidth={4} />
      </g>
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const g = sm(townNew, i * 0.1, i * 0.1 + 0.45);
          const x = 390 + i * 56;
          const h = 90 + rnd(i + 20) * 70;
          return (
            <g key={i} transform={`translate(${x},905) scale(1,${g})`}>
              <rect x={0} y={-h} width={48} height={h} fill={i % 2 ? '#ecd3a8' : '#e4c08f'} stroke={P.ink} strokeWidth={4} />
              {i % 2 === 0 ? <path d={`M 0,${-h} A 24,24 0 0 1 48,${-h}`} fill="#9fae8f" stroke={P.ink} strokeWidth={4} /> : null}
            </g>
          );
        })}
        {[0, 1].map((i) => {
          const g = sm(townNew, 0.3 + i * 0.2, 0.8 + i * 0.2);
          return (
            <g key={`tr${i}`} transform={`translate(${330 + i * 420},905) scale(${g})`}>
              <path d="M 0,0 L 0,-60" stroke="#6b4a2e" strokeWidth={8} />
              <circle cx={0} cy={-80} r={32} fill={P.sage} stroke={P.ink} strokeWidth={4} />
            </g>
          );
        })}
      </g>
      {/* rock frame with an arched mouth */}
      <path fillRule="evenodd" d="M 0,0 L 1080,0 L 1080,1920 L 0,1920 Z M 250,1010 C 250,640 380,430 540,430 C 700,430 830,640 830,1010 Z" fill={P.rockDark} stroke={P.ink} strokeWidth={8} />
      <g stroke="#6b5444" strokeWidth={6} fill="none" strokeLinecap="round">
        <path d="M 60,200 C 140,260 160,380 120,480" />
        <path d="M 980,260 C 900,330 920,470 960,560" />
        <path d="M 180,620 C 220,700 200,800 160,860" />
        <path d="M 900,700 C 870,790 890,860 930,930" />
        <path d="M 360,300 C 430,270 520,262 600,280" />
      </g>
      {/* floor */}
      <path d="M 0,1060 C 300,1000 780,1000 1080,1060 L 1080,1920 L 0,1920 Z" fill="#6a5444" stroke={P.ink} strokeWidth={7} />
      {/* light falling in from the mouth */}
      <path d={`M 300,1010 L 780,1010 L ${980 - dawn * 80},1500 L ${120 - dawn * 80},1500 Z`} fill="#f6d9a0" opacity={0.16 + dawn * 0.14} />
      <ellipse cx={180} cy={1200} rx={150} ry={26} fill="#5a4537" stroke={P.ink} strokeWidth={5} />
      {children}
    </g>
  );
};
const Calendar: React.FC<{x: number; y: number; year: number; t: number; flyFrom: number; flyTo: number}> = ({x, y, year, t, flyFrom, flyTo}) => {
  const pages = Math.floor((flyTo - flyFrom) / 0.22);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-85} y={-210} width={170} height={210} rx={8} fill="#f4e7cd" stroke={P.ink} strokeWidth={6} />
      <rect x={-85} y={-210} width={170} height={48} rx={8} fill={P.terra} stroke={P.ink} strokeWidth={6} />
      <circle cx={-40} cy={-212} r={8} fill={P.ink} />
      <circle cx={40} cy={-212} r={8} fill={P.ink} />
      <text x={0} y={-60} textAnchor="middle" fontFamily="Ruqaa" fontWeight={700} fontSize={66} fill={P.ink} direction="rtl">{year.toLocaleString('ar-EG', {useGrouping: false})}</text>
      <text x={0} y={-16} textAnchor="middle" fontFamily="Ruqaa" fontWeight={700} fontSize={34} fill={P.inkSoft}>سنة</text>
      {Array.from({length: pages}).map((_, k) => {
        const tk = flyFrom + k * 0.22;
        const d = t - tk;
        if (d < 0 || d > 1.1) return null;
        return (
          <g key={k} transform={`translate(${d * 260 + k * 6},${-d * 240 - d * d * 60}) rotate(${d * 70 * (k % 2 ? 1 : -1)})`} opacity={1 - sm(d, 0.6, 1.1)}>
            <rect x={-80} y={-160} width={160} height={150} fill="#f8eedb" stroke={P.ink} strokeWidth={5} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- the film ----------
export const KahfToon: React.FC = () => {
  const t = useT();
  const ampI = ampAt(ENV.intro, t);
  const ampO = ampAt(ENV.outro, t - OUTRO_AT);
  // ---- S2 walk
  const PATH = [[250, 1560], [790, 1390], [360, 900], [790, 640]];
  const walkP = Math.min(1, Math.max(0, (t - 5.3) / (11.0 - 5.3)));
  const cycleC = Math.max(0, t - 10.6) * 0.3 + Math.max(0, t - 12.0) ** 2 * 0.09;
  const year = Math.round(lerp(1, 309, sm(t, 12.3, 14.9)));
  return (
    <AbsoluteFill style={{backgroundColor: P.paper}}>
      <style>{toonFonts}</style>

      {/* S1 — narrator intro */}
      <Scene t={t} a={0} b={5.75}>
        <Library t={t} />
        <Narrator t={t} amp={ampI} outfit={OUTFIT} gesture={sm(t, 0.4, 0.9) * (1 - sm(t, 2.5, 3.0)) + 0.85 * sm(t, 3.1, 3.6) * (1 - sm(t, 5.0, 5.6))} look={Math.sin(t * 0.7) * 0.5} blinks={[1.15, 3.0, 4.45]} brows={bump(t, 4.85, 0.4)} />
        <Cloud cx={560} cy={250} sx={330} sy={190} o={sm(t, 0.3, 0.7)} tail={[470, 480]} />
        <g opacity={sm(t, 0.5, 0.8) * (1 - sm(t, 3.0, 3.3))}>
          <path d="M 330,330 Q 560,100 790,330" stroke={P.inkSoft} strokeWidth={5} fill="none" strokeDasharray="14 12" />
          {(() => {
            const c = (t - 0.5) * 0.55 + Math.max(0, t - 1.4) ** 2 * 0.35;
            const u = c % 1;
            const pt = [lerp(790, 330, u), 330 - Math.sin(u * Math.PI) * 170];
            return Math.floor(c) % 2 === 0 ? <Sun x={pt[0]} y={pt[1]} r={24} t={t} /> : <Moon x={pt[0]} y={pt[1]} r={24} />;
          })()}
          <Hand text="٣٠٩ سنة" x={560} y={330} t={t} a={0.6} dur={0.9} size={84} color={P.rust} />
        </g>
        <g opacity={sm(t, 3.1, 3.4)}>
          <Sun x={lerp(400, 520, sm(t, 3.2, 5.6))} y={lerp(320, 220, sm(t, 3.2, 5.6))} r={30} t={t} />
          <Hand text="يوم!" x={660} y={320} t={t} a={4.7} dur={0.45} size={96} color={P.rust} />
        </g>
      </Scene>

      {/* S2 — the youths walk up to the cave; arrow: they fled with their faith */}
      <Scene t={t} a={5.75} b={10.95}>
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9b07e" />
            <stop offset="1" stopColor="#f6dcb0" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#dusk)" />
        <Sun x={200} y={760} r={44} t={t} />
        <g transform={`translate(${(t - 5.75) * -3},0)`}>
          <path d="M -40,900 L 120,700 L 260,820 L 420,620 L 560,800 L 700,660 L 860,780 L 1120,620 L 1120,1100 L -40,1100 Z" fill="#d9ab7e" stroke={P.inkSoft} strokeWidth={5} />
        </g>
        <g>
          <path d="M -20,1060 C 150,960 300,1000 460,1040 L 460,1300 L -20,1300 Z" fill="#c69367" stroke={P.ink} strokeWidth={6} />
          {/* the town they left */}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={70 + i * 52} y={960 - rnd(i) * 26} width={46} height={70 + rnd(i) * 26} fill="#e3c193" stroke={P.ink} strokeWidth={4} />
          ))}
          <rect x={290} y={860} width={44} height={170} fill="#5b4a40" stroke={P.ink} strokeWidth={5} />
          <path d={`M 312,860 L 312,800 L ${352 + Math.sin(t * 3) * 4},812 L 312,826`} fill="#3d3030" stroke={P.ink} strokeWidth={4} />
          {/* the mountain with the cave */}
          <path d="M 520,1200 C 600,900 700,560 860,420 C 940,380 1020,400 1120,440 L 1120,1200 Z" fill="#a97a58" stroke={P.ink} strokeWidth={7} />
          <path d="M 742,650 C 742,560 858,560 858,650 Z" fill={P.rockDark} stroke={P.ink} strokeWidth={6} />
          <path d="M 640,880 C 700,820 760,800 820,790 M 900,560 C 960,580 1000,620 1040,700" stroke="#8a6044" strokeWidth={5} fill="none" />
          {/* ground + path */}
          <path d="M -20,1240 C 300,1180 700,1220 1120,1160 L 1120,1960 L -20,1960 Z" fill="#d6b07e" stroke={P.ink} strokeWidth={6} />
          <path d={`M ${PATH[0][0]},${PATH[0][1]} C ${PATH[1][0]},${PATH[1][1]} ${PATH[2][0]},${PATH[2][1]} ${PATH[3][0]},${PATH[3][1]}`} stroke="#f3e2c0" strokeWidth={34} fill="none" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M ${80 + i * 140},${1420 + rnd(i) * 300} l 8,-26 m 4,26 l 10,-20`} stroke={P.olive} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
        {/* light of faith over them */}
        <g opacity={sm(t, 6.3, 6.9) * (1 - sm(t, 7.9, 8.5)) * 0.5}>
          {(() => {
            const g = bez(0.08 + 0.7 * walkP - 0.06, PATH);
            return [0, 1, 2].map((i) => <path key={i} d={`M ${g[0] - 140 + i * 140},0 L ${g[0] - 70 + i * 60},${g[1] - 80} L ${g[0] - 20 + i * 60},${g[1] - 80} Z`} fill="#fff1c9" />);
          })()}
        </g>
        {/* walkers, far first */}
        <g>
          {(() => {
            const items = [0, 1, 2, 3].map((i) => ({i, u: 0.1 + 0.72 * walkP - i * 0.075}));
            const dogU = 0.1 + 0.72 * walkP - 0.31;
            const nodes: {u: number; el: React.ReactNode}[] = items.map(({i, u}) => {
              const [x, y] = bez(Math.max(0, u), PATH);
              const s = lerp(0.24, 0.92, (y - 640) / (1560 - 640));
              return {u, el: <Youth key={i} x={x + (i % 2 ? 46 : -40) * s} y={y} s={s} phase={t * 7 + i * 1.3} walking={1} cloak={YOUTH_CLOAKS[i]} lantern={i === 0} staff={i === 2} />};
            });
            const [dx, dy] = bez(Math.max(0, dogU), PATH);
            const [nx] = bez(Math.max(0, dogU) + 0.01, PATH);
            const ds = lerp(0.24, 0.92, (dy - 640) / (1560 - 640));
            nodes.push({u: dogU, el: <Dog key="dog" x={dx} y={dy} s={ds * 0.9} phase={t * 9} walking={1} flip={nx < dx} />});
            return nodes.sort((a, b) => b.u - a.u).map((n) => n.el);
          })()}
        </g>
        {/* fled with their faith: town -> cave */}
        <Draw d="M 330,850 C 380,560 560,470 720,560" t={t} a={8.3} b={9.5} len={700} color={P.rust} w={8} dash="22 16" head={[720, 560, 35]} />
        <Hand text="الكهف" x={930} y={540} t={t} a={9.8} dur={0.5} size={64} color={P.ink} />
        <Hand text="أصحاب الكهف" x={540} y={250} t={t} a={5.85} dur={1.0} size={116} color={P.ink} />
        <Draw d="M 760,300 C 620,318 460,318 320,300" t={t} a={6.7} b={7.3} len={460} color={P.rust} w={6} />
      </Scene>

      {/* S3 — asleep; sun & moon race; years fly; the town changes */}
      <Scene t={t} a={10.95} b={16.0}>
        <CaveInterior t={t} dawn={0} cycle={cycleC} townNew={sm(t, 13.9, 14.9)}>
          <g>
            {[[300, 1330], [470, 1390], [650, 1340], [820, 1410]].map(([x, y], i) => (
              <SleepingYouth key={i} x={x} y={y} s={0.78} cloak={YOUTH_CLOAKS[i]} rise={0} breathe={Math.sin(t * 1.6 + i) * 0.03} />
            ))}
            <Dog x={470} y={1085} s={0.72} phase={0} walking={0} pose={1} wag={0} />
          </g>
          <Calendar x={180} y={1190} year={year} t={t} flyFrom={12.3} flyTo={14.9} />
        </CaveInterior>
      </Scene>

      {/* S4 — verse 25 on a scroll; hourglass; 300 + 9 */}
      <Scene
        t={t}
        a={16.0}
        b={21.2}
        html={
          <div dir="rtl" style={{position: 'absolute', left: 140, right: 140, top: 1100, height: sm(t, 15.9, 16.4) * 360, overflow: 'hidden', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: '0 20px', fontFamily: 'Amiri', fontWeight: 700, fontSize: 70, lineHeight: 1.6, color: P.ink}}>
            {VERSE25.map((x, i) => {
              const p = sm(t, x.s - 0.05, x.s + Math.min(0.4, Math.max(0.15, x.e - x.s)));
              const hl = x.t.includes('ثَلَاثَ') || x.t.includes('مِائَةٍ') || x.t.includes('تِسْعًا');
              return <span key={i} style={{clipPath: `inset(-20% 0 -20% ${(1 - p) * 100}%)`, color: hl ? P.rust : P.ink}}>{x.t}</span>;
            })}
            <div style={{width: '100%', textAlign: 'center', fontFamily: 'Ruqaa', fontSize: 40, color: P.inkSoft, opacity: sm(t, 16.3, 16.8)}}>سورة الكهف ـ ٢٥</div>
          </div>
        }
      >
        <rect width={1080} height={1920} fill={P.paper2} />
        <circle cx={540} cy={470} r={420} fill="url(#glow)" opacity={0.45} />
        {/* orbit of days and nights */}
        <circle cx={540} cy={470} r={290} fill="none" stroke={P.inkSoft} strokeWidth={4} strokeDasharray="10 14" />
        <Sun x={540 + Math.cos(t * 1.1) * 290} y={470 + Math.sin(t * 1.1) * 290} r={28} t={t} />
        <Moon x={540 - Math.cos(t * 1.1) * 290} y={470 - Math.sin(t * 1.1) * 290} r={26} />
        {/* hourglass */}
        <g transform="translate(540,470)">
          {(() => {
            const k = sm(t, 15.6, 20.5);
            const topY = lerp(-160, -24, k);
            return (
              <>
                {(() => {
                  const hw = 14 + 96 * Math.pow(-topY / 180, 0.8);
                  return <path d={`M ${-hw},${topY} L ${hw},${topY} L 12,-12 L -12,-12 Z`} fill={P.sand} />;
                })()}
                <path d={`M -105,170 C -60,${170 - k * 120} 60,${170 - k * 120} 105,170 Z`} fill={P.sand} />
                <path d={`M 0,-10 L 0,${170 - k * 90}`} stroke={P.sand} strokeWidth={6} strokeDasharray="8 6" strokeDashoffset={-t * 60} />
                <path d="M -120,-180 C -120,-60 -20,-30 -14,0 C -20,30 -120,60 -120,180 L 120,180 C 120,60 20,30 14,0 C 20,-30 120,-60 120,-180 Z" fill="none" stroke={P.ink} strokeWidth={8} />
                <rect x={-160} y={-215} width={320} height={36} rx={8} fill="#7b4a2c" stroke={P.ink} strokeWidth={6} />
                <rect x={-160} y={178} width={320} height={36} rx={8} fill="#7b4a2c" stroke={P.ink} strokeWidth={6} />
              </>
            );
          })()}
        </g>
        <Hand text="٣٠٠" x={860} y={900} t={t} a={17.4} dur={0.5} size={96} color={P.ink} />
        <Hand text="+ ٩" x={640} y={900} t={t} a={19.0} dur={0.4} size={96} color={P.ink} />
        <Hand text="= ٣٠٩" x={330} y={900} t={t} a={19.75} dur={0.5} size={104} color={P.rust} />
        <Draw d="M 450,930 C 380,944 290,944 220,930" t={t} a={20.0} b={20.4} len={260} color={P.rust} w={6} />
        {/* scroll rods */}
        <g>
          <rect x={100} y={1060} width={880} height={lerp(30, 410, sm(t, 15.9, 16.4))} fill="#f3e3c3" stroke={P.ink} strokeWidth={6} />
          <rect x={80} y={1040} width={920} height={34} rx={17} fill="#7b4a2c" stroke={P.ink} strokeWidth={6} />
          <rect x={80} y={lerp(1074, 1456, sm(t, 15.9, 16.4))} width={920} height={34} rx={17} fill="#7b4a2c" stroke={P.ink} strokeWidth={6} />
        </g>
      </Scene>

      {/* S5 — they wake: "a day, or part of a day" — but the calendar says 309 */}
      <Scene t={t} a={21.2} b={25.9}>
        <CaveInterior t={t} dawn={1} cycle={0} townNew={1}>
          <g>
            {[[300, 1330], [470, 1390], [650, 1340], [820, 1410]].map(([x, y], i) => (
              <SleepingYouth key={i} x={x} y={y} s={0.78} cloak={YOUTH_CLOAKS[i]} rise={sm(t, 21.3 + i * 0.2, 22.0 + i * 0.2)} breathe={Math.sin(t * 1.6 + i) * 0.03} stretch={i === 1 ? bump(t, 22.7, 0.6) : 0} />
            ))}
            <Dog x={470} y={1085} s={0.72} phase={t * 4} walking={0} pose={1 - sm(t, 21.6, 22.1)} wag={sm(t, 22.1, 22.4)} />
          </g>
          <Calendar x={180} y={1190} year={309} t={t} flyFrom={99} flyTo={99} />
        </CaveInterior>
        <Cloud cx={560} cy={240} sx={300} sy={170} o={sm(t, 21.8, 22.2)} tail={[560, 1060]} />
        <g opacity={sm(t, 22.0, 22.3)}>
          <path d="M 340,300 Q 560,110 780,300" stroke={P.inkSoft} strokeWidth={5} fill="none" strokeDasharray="14 12" />
          {(() => {
            const u = sm(t, 22.2, 25.0) * 0.5;
            return <Sun x={lerp(780, 340, u)} y={300 - Math.sin(u * Math.PI) * 190} r={26} t={t} />;
          })()}
          <Hand text="يوم؟" x={560} y={310} t={t} a={23.4} dur={0.45} size={90} color={P.ink} />
        </g>
        <Draw d="M 330,420 C 220,600 160,780 180,950" t={t} a={23.9} b={24.5} len={600} color={P.rust} w={8} head={[180, 950, 90]} />
      </Scene>

      {/* S6 — whoever guards his faith, Allah guards him */}
      <Scene t={t} a={25.9} b={29.0}>
        <rect width={1080} height={1920} fill="#e8c797" />
        <circle cx={540} cy={900} r={520} fill="url(#glow)" opacity={0.5} />
        {/* wind gusts */}
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <Draw d={`M -20,${700 + i * 120} C 120,${660 + i * 120} 200,${740 + i * 120} 290,${760 + i * 70}`} t={t} a={25.9 + i * 0.15} b={26.6 + i * 0.15} len={400} color="#7d8a95" w={7} head={[290, 760 + i * 70, 10]} />
            <Draw d={`M 1100,${720 + i * 120} C 960,${680 + i * 120} 880,${760 + i * 120} 790,${770 + i * 70}`} t={t} a={26.0 + i * 0.15} b={26.7 + i * 0.15} len={400} color="#7d8a95" w={7} head={[790, 770 + i * 70, 170]} />
          </React.Fragment>
        ))}
        {/* protection */}
        <g opacity={sm(t, 27.0, 27.5)}>
          <circle cx={540} cy={1040} r={lerp(170, 300, sm(t, 27.0, 27.7))} fill="#fff1c9" opacity={0.35} />
          <circle cx={540} cy={1040} r={lerp(170, 300, sm(t, 27.0, 27.7))} fill="none" stroke={P.gold} strokeWidth={10} />
        </g>
        {[0, 1].map((i) => (
          <Draw key={i} d={i ? 'M 800,760 C 860,640 900,560 980,520' : 'M 280,760 C 220,640 180,560 100,520'} t={t} a={27.4} b={27.9} len={360} color="#7d8a95" w={6} head={i ? [980, 520, -30] : [100, 520, 210]} />
        ))}
        {/* flame */}
        <g transform="translate(540,1080)">
          {(() => {
            const s = Math.sin(t * 4.2) * 6 + Math.sin(t * 7.1) * 3;
            const lean = (1 - sm(t, 27.0, 27.5)) * sm(t, 26.0, 26.5) * 14;
            return <path d={`M 0,40 C -46,10 ${-34 + s + lean},-60 ${s + lean},-130 C ${30 + s + lean},-60 46,10 0,40 Z`} fill={P.flame} stroke={P.ink} strokeWidth={6} />;
          })()}
          <path d="M 0,30 C -18,10 -12,-30 0,-60 C 12,-30 18,10 0,30 Z" fill="#fbe0a0" />
        </g>
        {/* two hands shielding the flame from the sides */}
        {[0, 1].map((side) => (
          <g key={side} transform={side ? 'translate(1080,0) scale(-1,1)' : undefined}>
            <path d="M 40,1620 L 330,1180" stroke={P.ink} strokeWidth={132} strokeLinecap="round" />
            <path d="M 40,1620 L 330,1180" stroke="#e6d3ad" strokeWidth={118} strokeLinecap="round" />
            <path d="M 300,1240 C 290,1160 320,1090 360,1050 L 395,985 C 405,966 432,972 426,994 L 408,1040 L 440,950 C 450,930 478,936 472,958 L 446,1036 L 474,966 C 484,946 510,954 504,976 L 480,1048 L 500,1004 C 510,986 534,996 526,1016 L 488,1120 C 470,1190 436,1250 384,1270 C 350,1280 312,1270 300,1240 Z" fill={P.skin} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 330,1150 C 350,1120 380,1112 402,1124" stroke={P.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M 330,1180 C 300,1140 296,1090 318,1070 C 334,1060 346,1080 342,1100" fill={P.skin} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
        ))}
      </Scene>

      {/* S7 — narrator outro: what was the dog's name? write it in the comments */}
      <Scene t={t} a={29.0} b={KT_SEC}>
        <Library t={t} />
        <Narrator t={t} amp={ampO} outfit={OUTFIT} gesture={0.7 * sm(t, 28.7, 29.2) * (1 - sm(t, 30.6, 31.0)) + sm(t, 31.0, 31.4)} point={sm(t, 31.0, 31.4)} look={-0.4} blinks={[29.5, 31.0, 32.5]} brows={bump(t, 30.4, 0.45)} />
        <Cloud cx={560} cy={250} sx={330} sy={190} o={sm(t, 28.4, 28.8)} tail={[470, 480]} />
        <g opacity={sm(t, 28.7, 29.0)}>
          <Dog x={520} y={330} s={0.85} phase={t * 5} walking={0} wag={1} />
        </g>
        <Hand text="؟" x={760} y={300} t={t} a={30.2} dur={0.4} size={150} color={P.rust} />
        <g opacity={sm(t, 31.1, 31.4)} transform="translate(880,1050)">
          <path d="M -120,-80 L 120,-80 C 140,-80 150,-70 150,-50 L 150,40 C 150,60 140,70 120,70 L -40,70 L -90,120 L -80,70 L -120,70 C -140,70 -150,60 -150,40 L -150,-50 C -150,-70 -140,-80 -120,-80 Z" fill={P.paper} stroke={P.ink} strokeWidth={7} />
        </g>
        {[0, 1, 2].map((i) => (
          <Draw key={i} d={`M ${990},${1000 + i * 34} L ${lerp(990, 790, i === 2 ? 0.6 : 1)},${1000 + i * 34}`} t={t} a={31.4 + i * 0.3} b={31.7 + i * 0.3} len={220} color={P.inkSoft} w={8} />
        ))}
      </Scene>

      <PaperCaption t={t} phrases={PHRASES} highlight={HIGHLIGHT} />

      <Audio src={staticFile('kahf/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * KT_FPS)} layout="none"><Audio src={staticFile('kahf/body.mp3')} /></Sequence>
      <Sequence from={Math.round(OUTRO_AT * KT_FPS)} layout="none"><Audio src={staticFile('kahf/outro.mp3')} /></Sequence>
      <Audio src={staticFile('kahf/sfx.wav')} />
    </AbsoluteFill>
  );
};
