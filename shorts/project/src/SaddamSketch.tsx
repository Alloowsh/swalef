// "How many years did Saddam Hussein rule Iraq?" — neutral history-information short, sketch house style.
// Facts: born 28 Apr 1937 al-Awja near Tikrit; president 16 Jul 1979; Iran–Iraq war 1980–1988; invaded Kuwait
// Aug 1990 -> Gulf War; regime fell Apr 2003 after the US-led invasion; captured Dec 2003 near Tikrit;
// executed 30 Dec 2006. Ruled as president 1979–2003 = 24 years. No violence or execution is shown.
// Narrator = owner, drawn: maroon thobe + camel cloak with gold trim, in a dark history archive with frames.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import W from './saddam-words.json';
import ENV from './saddam-env.json';
import {bump, DarkRoom, Figure, K, lerp, NarratorSk, Neon, Outfit, Overlay, RedRoom, SDefs, sketchFonts, sm, Sparkles, STAND, Glow, useT, walkPose, WordCaption} from './sketch/kit';

export const S_FPS = 30;
const BODY_AT = 3.25;
const OUTRO_AT = 44.15;
export const S_SEC = 49.3;
const XF = 0.5;

type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t, s: s + off, e: e + off}));
const words = [...mk(W.intro as WT[], 0), ...mk(W.body as WT[], BODY_AT), ...mk(W.outro as WT[], OUTRO_AT)];

const OUTFIT: Outfit = {thobe: '#5a1f2b', cloak: '#c49a6c', trim: '#e0b050'};
const UNIFORM = '#5d6b3a';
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
// big gold year / number stamp
const Year: React.FC<{x: number; y: number; txt: string; p: number; size?: number}> = ({x, y, txt, p, size = 200}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${0.75 + 0.25 * p})`} opacity={p}>
      <Glow x={0} y={-size * 0.3} r={size * 1.4} id="gGold" o={0.55} />
      <text x={0} y={0} textAnchor="middle" direction="rtl" fontFamily="Lalezar" fontSize={size} fill="#ffd23a" stroke="#4a2a00" strokeWidth={8} paintOrder="stroke">{txt}</text>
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
const Pin: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y - (1 - p) * 80}) scale(${s})`} opacity={p}>
      <Glow x={0} y={-60} r={150} id="gCyan" o={0.5} />
      <path d="M 0,0 C -20,-40 -60,-70 -60,-110 A 60,60 0 1 1 60,-110 C 60,-70 20,-40 0,0 Z" fill={K.cyan} stroke={K.ink} strokeWidth={7} />
      <circle cx={0} cy={-110} r={22} fill="#e8fbff" stroke={K.ink} strokeWidth={5} />
    </g>
  );
};
// Saddam: generic stick figure in an olive uniform with black hair, thick mustache and a beret (no likeness)
const SaddamHead: React.FC<{beret?: boolean}> = ({beret = true}) => (
  <g>
    <path d="M -80,-22 C -84,-70 -50,-90 0,-90 C 50,-90 84,-70 80,-22 C 66,-50 40,-58 0,-58 C -40,-58 -66,-50 -80,-22 Z" fill="#141212" stroke={K.ink} strokeWidth={5} />
    <path d="M -42,22 C -28,10 -10,12 0,18 C 10,12 28,10 42,22 C 36,34 20,32 0,28 C -20,32 -36,34 -42,22 Z" fill="#141212" stroke={K.ink} strokeWidth={4} />
    {beret ? (
      <g>
        <path d="M -90,-46 C -96,-110 70,-128 98,-70 C 104,-54 80,-48 60,-52 L -86,-40 Z" fill="#1c1c1c" stroke={K.ink} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={-52} cy={-64} r={11} fill={K.gold} stroke={K.ink} strokeWidth={3} />
      </g>
    ) : null}
  </g>
);
const Saddam: React.FC<{x: number; y: number; s: number; pose?: Parameters<typeof Figure>[0]['pose']; mood?: Parameters<typeof Figure>[0]['mood']; beret?: boolean; look?: number}> = ({x, y, s, pose = STAND, mood = 'neutral', beret, look}) => (
  <Figure x={x} y={y} s={s} body={UNIFORM} pose={pose} mood={mood} look={look} head={<SaddamHead beret={beret} />}>
    <path d="M -36,-300 L 36,-300" stroke="#3d4726" strokeWidth={10} />
    <rect x={14} y={-368} width={18} height={10} fill={K.gold} stroke={K.ink} strokeWidth={2} />
  </Figure>
);
const MudHouse: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-200} width={340} height={200} fill="#c99a62" stroke={K.ink} strokeWidth={8} />
    <path d="M -186,-200 L 186,-200" stroke="#8a6236" strokeWidth={16} strokeLinecap="round" />
    <path d="M -40,0 L -40,-110 A 40,40 0 0 1 40,-110 L 40,0 Z" fill="#4a2c14" stroke={K.ink} strokeWidth={6} />
    <rect x={-140} y={-150} width={60} height={50} fill="#2b1a0c" stroke={K.ink} strokeWidth={5} />
    <rect x={80} y={-150} width={60} height={50} fill="#2b1a0c" stroke={K.ink} strokeWidth={5} />
    {[-120, -20, 90].map((xx, i) => <path key={i} d={`M ${xx},-60 l 30,-6`} stroke="#9a7446" strokeWidth={4} />)}
  </g>
);
const Palm: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M 0,0 C 10,-120 -10,-260 14,-400" stroke="#7a5530" strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d="M 0,0 C 10,-120 -10,-260 14,-400" stroke={K.ink} strokeWidth={36} fill="none" strokeLinecap="round" opacity={0.25} />
    <g transform={`translate(14,-400) rotate(${Math.sin(t * 1.3) * 3})`}>
      {[-150, -110, -60, -20, 30, 75, 120, 165].map((a, i) => (
        <path key={i} d={`M 0,0 C ${Math.cos((a * Math.PI) / 180) * 90},${Math.sin((a * Math.PI) / 180) * 90 - 50} ${Math.cos((a * Math.PI) / 180) * 170},${Math.sin((a * Math.PI) / 180) * 120} ${Math.cos((a * Math.PI) / 180) * 210},${Math.sin((a * Math.PI) / 180) * 160 + 40}`} stroke="#3f7a2a" strokeWidth={22} fill="none" strokeLinecap="round" />
      ))}
    </g>
  </g>
);
const Podium: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M -120,0 L -100,-230 L 100,-230 L 120,0 Z" fill="#6a3a1c" stroke={K.ink} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-140} y={-262} width={280} height={36} rx={8} fill="#8a5028" stroke={K.ink} strokeWidth={7} />
    <circle cx={0} cy={-130} r={46} fill="url(#heartG)" stroke="#7a4a00" strokeWidth={5} />
    <path d="M 40,-262 L 70,-330" stroke={K.ink} strokeWidth={8} />
    <circle cx={74} cy={-338} r={14} fill="#333" stroke={K.ink} strokeWidth={4} />
  </g>
);
// plain red/white/black tricolour (no inscription)
const Flag: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  const wv = (k: number) => Math.sin(t * 3 + k) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M 0,0 L 0,-520" stroke="#9a9a9a" strokeWidth={12} />
      {['#ce1126', '#ffffff', '#141414'].map((c, i) => (
        <path key={i} d={`M 6,${-510 + i * 70} C 80,${-510 + i * 70 + wv(0)} 160,${-510 + i * 70 - wv(1)} 240,${-510 + i * 70 + wv(2)} L 240,${-440 + i * 70 + wv(2)} C 160,${-440 + i * 70 - wv(1)} 80,${-440 + i * 70 + wv(0)} 6,${-440 + i * 70} Z`} fill={c} stroke={K.ink} strokeWidth={5} />
      ))}
    </g>
  );
};
const Clock: React.FC<{x: number; y: number; s: number; t: number; spin: number}> = ({x, y, s, t, spin}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={0} r={200} id="gCyan" o={0.35} />
    <circle r={120} fill={K.white} stroke={K.ink} strokeWidth={9} />
    {Array.from({length: 12}).map((_, i) => <path key={i} d="M 0,-100 L 0,-86" stroke={K.ink} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
    <path d="M 0,0 L 0,-80" stroke={K.ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${spin * 360 * 8})`} />
    <path d="M 0,0 L 0,-55" stroke={K.red} strokeWidth={11} strokeLinecap="round" transform={`rotate(${spin * 360})`} />
    <circle r={10} fill={K.ink} />
  </g>
);
const Jet: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M 160,0 L 600,-6 L 600,6 Z" fill="#fff" opacity={0.35} />
    <path d="M -90,0 C -60,-14 60,-16 110,-8 L 140,0 L 110,8 C 60,16 -60,14 -90,0 Z" fill="#c8ccd2" stroke={K.ink} strokeWidth={5} />
    <path d="M 0,-6 L 50,-70 L 70,-70 L 50,-6 Z M 0,6 L 50,70 L 70,70 L 50,6 Z M 100,-6 L 130,-40 L 140,-40 L 132,-4 Z" fill="#a9aeb6" stroke={K.ink} strokeWidth={4} />
  </g>
);
const Statue: React.FC<{x: number; y: number; tip: number}> = ({x, y, tip}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-150} y={-120} width={300} height={120} fill="#8d8a84" stroke={K.ink} strokeWidth={8} />
    <rect x={-120} y={-260} width={240} height={140} fill="#a19e97" stroke={K.ink} strokeWidth={8} />
    <g transform={`translate(80,-260) rotate(${tip * -72}) translate(-80,0)`}>
      <path d="M -40,0 L -30,-260 L 30,-260 L 40,0 Z" fill="#6d6a64" stroke={K.ink} strokeWidth={7} />
      <path d="M -30,-240 L -110,-330 M 30,-240 L 80,-150" stroke="#6d6a64" strokeWidth={30} strokeLinecap="round" />
      <path d="M -30,-240 L -110,-330 M 30,-240 L 80,-150" stroke={K.ink} strokeWidth={36} strokeLinecap="round" opacity={0.25} />
      <circle cx={0} cy={-320} r={60} fill="#6d6a64" stroke={K.ink} strokeWidth={7} />
      {tip < 0.95 ? <Neon d={`M 0,-300 L ${lerp(-400, -460, tip)},${lerp(-120, 60, tip)}`} color={K.cyan} w={5} o={0.85} /> : null}
    </g>
  </g>
);
const Gavel: React.FC<{x: number; y: number; s: number; hit: number}> = ({x, y, s, hit}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={10} width={300} height={50} rx={10} fill="#6a3a1c" stroke={K.ink} strokeWidth={7} />
    <g transform={`translate(110,-40) rotate(${lerp(-40, 8, hit)}) translate(-110,40)`}>
      <path d="M 110,-40 L -60,-40" stroke="#8a5028" strokeWidth={22} strokeLinecap="round" />
      <path d="M 110,-40 L -60,-40" stroke={K.ink} strokeWidth={28} strokeLinecap="round" opacity={0.3} />
      <rect x={-130} y={-80} width={90} height={80} rx={14} fill="#7a4420" stroke={K.ink} strokeWidth={7} />
    </g>
  </g>
);
const Scales: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  const k = Math.sin(t * 1.4) * 6;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={-180} r={260} id="gGold" o={0.45} />
      <path d="M 0,0 L 0,-300 M -80,0 L 80,0" stroke="#d99a10" strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(0,-300) rotate(${k})`}>
        <path d="M -170,0 L 170,0" stroke="#d99a10" strokeWidth={12} strokeLinecap="round" />
        {[-170, 170].map((xx) => (
          <g key={xx} transform={`translate(${xx},0) rotate(${-k})`}>
            <path d="M 0,0 L -60,120 M 0,0 L 60,120" stroke="#b07a10" strokeWidth={4} />
            <path d="M -70,120 Q 0,170 70,120 Z" fill="url(#heartG)" stroke="#7a4a00" strokeWidth={5} />
          </g>
        ))}
      </g>
      <circle cx={0} cy={-312} r={16} fill={K.gold} stroke="#7a4a00" strokeWidth={4} />
    </g>
  );
};
const Calendar: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s * (0.8 + 0.2 * p)})`} opacity={p}>
      <rect x={-180} y={-200} width={360} height={400} rx={26} fill={K.white} stroke={K.ink} strokeWidth={9} />
      <path d="M -180,-110 L 180,-110 L 180,-174 C 180,-190 170,-200 154,-200 L -154,-200 C -170,-200 -180,-190 -180,-174 Z" fill={K.red} stroke={K.ink} strokeWidth={9} />
      {[-90, 90].map((xx) => <rect key={xx} x={xx - 12} y={-232} width={24} height={60} rx={10} fill="#555" stroke={K.ink} strokeWidth={5} />)}
      <text x={0} y={-132} textAnchor="middle" fontFamily="Lalezar" fontSize={62} fill="#fff">ديسمبر</text>
      <text x={0} y={70} textAnchor="middle" fontFamily="Lalezar" fontSize={190} fill={K.ink}>30</text>
      <text x={0} y={160} textAnchor="middle" fontFamily="Lalezar" fontSize={70} fill="#6a0705">2006</text>
    </g>
  );
};
const Phone: React.FC<{x: number; y: number; s: number; p: number; t: number; t0: number}> = ({x, y, s, p, t, t0}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s * (0.7 + 0.3 * p)}) rotate(${(1 - p) * 12})`} opacity={p}>
      <rect x={-150} y={-280} width={300} height={560} rx={44} fill="#0c0c0c" stroke="#333" strokeWidth={8} />
      <rect x={-128} y={-250} width={256} height={500} rx={28} fill="#1d7a10" />
      <rect x={-128} y={-250} width={256} height={500} rx={28} fill="url(#gWhite)" opacity={0.18} />
      <Neon d="M -60,-90 L 60,-90 C 80,-90 90,-80 90,-60 L 90,0 C 90,20 80,30 60,30 L -10,30 L -50,70 L -46,30 L -60,30 C -80,30 -90,20 -90,0 L -90,-60 C -90,-80 -80,-90 -60,-90 Z" color={K.green} w={6} />
      {[0, 1, 2].map((i) => <Neon key={i} d={`M ${-60},${-60 + i * 26} L ${lerp(-60, 60, Math.min(1, Math.max(0, (t - t0 - i * 0.25) / 0.4)))},${-60 + i * 26}`} color="#eaffea" w={5} />)}
      <Neon d={`M 0,${170 - ((t * 60) % 40)} L 0,110 M -30,140 L 0,110 L 30,140`} color={K.green} w={6} />
    </g>
  );
};
// archive wall with empty frames for the narrator's place
const Archive: React.FC = () => (
  <g>
    {[[150, 380, 190, 240], [880, 330, 220, 170], [880, 640, 170, 220], [170, 760, 160, 130]].map(([x, y, w, h], i) => (
      <g key={i}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#2a1a12" stroke="#8a6236" strokeWidth={10} />
        <rect x={x - w / 2 + 16} y={y - h / 2 + 16} width={w - 32} height={h - 32} fill="#3a2a20" opacity={0.8} />
        <path d={`M ${x - w / 2 + 30},${y + h / 2 - 34} L ${x - 10},${y - 10} L ${x + 20},${y + 20} L ${x + w / 2 - 30},${y - 30}`} stroke="#6a5240" strokeWidth={6} fill="none" />
      </g>
    ))}
    <rect x={0} y={1180} width={1080} height={22} fill="#3a2414" />
  </g>
);

// ---------- the film ----------
export const SaddamSketch: React.FC = () => {
  const t = useT();
  const ampI = ampAt(ENV.intro, t);
  const ampO = ampAt(ENV.outro, t - OUTRO_AT);
  const walk = sm(t, 11.4, 13.6);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{sketchFonts}</style>

      {/* 1 — narrator in the history archive: "how many years?" */}
      <Shot t={t} a={0} b={3.3} push={[1.0, 1.05]}>
        <DarkRoom />
        <Archive />
        <Spotlight x={540} />
        <NarratorSk x={540} y={1500} s={1.05} t={t} amp={ampI} outfit={OUTFIT} gesture={sm(t, 0.3, 0.8)} mood="smile" blink={bump(t, 1.9, 0.1)} />
        <g opacity={sm(t, 0.5, 0.9)}>
          <Glow x={540} y={300} r={200} id="gCyan" o={0.6} />
          <text x={540} y={380} textAnchor="middle" fontFamily="Lalezar" fontSize={240} fill="#dffaff" stroke="#0a6f86" strokeWidth={6}>؟</text>
        </g>
      </Shot>

      {/* 2 — born 1937 in al-Awja near Tikrit */}
      <Shot t={t} a={3.3} b={11.1} push={[1.0, 1.05]}>
        <RedRoom spot={0.7} />
        <Palm x={190} y={1340} s={1.0} t={t} />
        <Palm x={930} y={1340} s={0.8} t={t + 1} />
        <MudHouse x={560} y={1340} s={1.15} />
        <Year x={540} y={520} txt="1937" p={sm(t, 7.2, 7.7)} size={210} />
        <Pin x={560} y={1000} s={1.0} p={sm(t, 8.9, 9.4)} />
        <Label x={540} y={760} txt="العوجة · تكريت" p={sm(t, 9.1, 9.6)} />
      </Shot>

      {/* 3 — 1979: steps up to the podium */}
      <Shot t={t} a={11.1} b={17.1}>
        <DarkRoom />
        <Spotlight x={560} o={sm(t, 13.6, 14.4)} />
        <Flag x={820} y={1340} s={0.9} t={t} />
        <Podium x={560} y={1500} />
        <Saddam x={lerp(180, 560, walk)} y={1500 - 0 * walk} s={0.95} pose={walk < 1 && walk > 0 ? walkPose(t * 7, 1) : {la: [lerp(8, 40, sm(t, 15.0, 15.5)), lerp(-4, -40, sm(t, 15.0, 15.5))], ra: [-8, 4], ll: [3, 0], rl: [-3, 0]}} mood="neutral" beret={false} />
        <Year x={540} y={430} txt="1979" p={sm(t, 13.2, 13.7)} size={210} />
        <Label x={540} y={640} txt="رئيسًا للعراق" p={sm(t, 15.0, 15.5)} fill="#ffd23a" color="#3a2200" />
      </Shot>

      {/* 4 — 1980–1988: war with Iran, eight years */}
      <Shot t={t} a={17.1} b={22.7}>
        <RedRoom />
        <Label x={260} y={880} txt="العراق" p={sm(t, 17.4, 17.8)} />
        <Label x={820} y={880} txt="إيران" p={sm(t, 17.4, 17.8)} />
        <Figure x={260} y={1560} s={0.85} body={UNIFORM} mood="angry" pose={{la: [-20, -40], ra: [-70, -20], ll: [10, 0], rl: [-14, 0], lean: 6}} />
        <Figure x={820} y={1560} s={0.85} tone="black" mood="angry" pose={{la: [70, 20], ra: [20, 40], ll: [14, 0], rl: [-10, 0], lean: -6}} />
        <g opacity={sm(t, 18.6, 19.1)}>
          <Neon d="M 450,1080 L 630,1260" color="#ff3b3b" w={12} />
          <Neon d="M 630,1080 L 450,1260" color="#ff3b3b" w={12} />
        </g>
        <Clock x={540} y={480} s={1.0} t={t} spin={sm(t, 20.4, 22.4)} />
        <Year x={540} y={820} txt="8 سنوات" p={sm(t, 21.0, 21.5)} size={150} />
      </Shot>

      {/* 5 — 1990: Kuwait, then the Gulf War */}
      <Shot t={t} a={22.7} b={28.3}>
        <DarkRoom />
        <Year x={540} y={420} txt="1990" p={sm(t, 23.3, 23.8)} size={210} />
        <Label x={300} y={1000} txt="العراق" p={sm(t, 22.9, 23.3)} />
        <Label x={790} y={1000} txt="الكويت" p={sm(t, 25.3, 25.7)} fill="#ffd23a" color="#3a2200" />
        <Neon d={`M 420,1000 L ${lerp(420, 650, sm(t, 25.3, 26.0))},1000`} color={K.cyan} w={10} />
        {sm(t, 25.8, 26.0) > 0 ? <Neon d="M 620,970 L 660,1000 L 620,1030" color={K.cyan} w={10} o={sm(t, 25.8, 26.0)} /> : null}
        <Jet x={lerp(1250, -300, sm(t, 26.4, 27.8))} y={680} s={0.9} o={sm(t, 26.4, 26.6)} />
        <Jet x={lerp(1400, -150, sm(t, 26.7, 28.1))} y={780} s={0.7} o={sm(t, 26.7, 26.9)} />
        <Label x={540} y={1300} txt="حرب الخليج" p={sm(t, 27.2, 27.6)} fill="#ff3b3b" color="#fff" fs={72} />
      </Shot>

      {/* 6 — 2003: rule falls; capture near Tikrit */}
      <Shot t={t} a={28.3} b={35.3}>
        <RedRoom />
        <Year x={540} y={400} txt="2003" p={sm(t, 29.4, 29.9)} size={210} />
        <g opacity={1 - sm(t, 33.0, 33.5)}>
          <Statue x={620} y={1420} tip={sm(t, 30.6, 32.0)} />
          <Figure x={170} y={1560} s={0.7} mood="surprised" pose={{la: [60, -60], ra: [-60, 60], ll: [3, 0], rl: [-3, 0]}} />
        </g>
        <g opacity={sm(t, 33.2, 33.7)}>
          <MudHouse x={540} y={1400} s={0.9} />
          <Palm x={200} y={1400} s={0.8} t={t} />
        </g>
        <Pin x={540} y={1060} s={1.0} p={sm(t, 33.4, 33.9)} />
        <Label x={540} y={720} txt="قُبض عليه قرب تكريت" p={sm(t, 33.6, 34.1)} />
      </Shot>

      {/* 7 — 30 December 2006: the court's sentence (gavel + scales only) */}
      <Shot t={t} a={35.3} b={41.0}>
        <DarkRoom />
        <Spotlight x={540} o={0.7} />
        <Calendar x={540} y={560} s={1.1} p={sm(t, 35.6, 36.2)} />
        <Scales x={300} y={1300} s={0.9} t={t} />
        <Gavel x={760} y={1230} s={1.1} hit={bump(t, 38.8, 0.35)} />
        <Sparkles t={t} n={8} x0={600} x1={920} y0={1110} y1={1250} seed={4} o={bump(t, 38.85, 0.4)} />
      </Shot>

      {/* 8 — ruled 24 years: timeline 1979 -> 2003 */}
      <Shot t={t} a={41.0} b={44.3} push={[1.0, 1.03]}>
        <RedRoom spot={0.6} />
        <path d="M 160,1060 L 920,1060" stroke={K.ink} strokeWidth={26} strokeLinecap="round" />
        <Neon d={`M 920,1060 L ${lerp(920, 160, sm(t, 41.3, 43.0))},1060`} color={K.gold} w={14} />
        <Label x={900} y={1180} txt="1979" p={sm(t, 41.1, 41.4)} />
        <Label x={180} y={1180} txt="2003" p={sm(t, 42.8, 43.1)} />
        <Year x={540} y={760} txt={`${Math.round(lerp(0, 24, sm(t, 41.3, 43.0)))}`} p={sm(t, 41.2, 41.5)} size={300} />
        <Label x={540} y={880} txt="سنة" p={sm(t, 43.0, 43.3)} fill="#ffd23a" color="#3a2200" fs={70} />
      </Shot>

      {/* 9 — narrator outro + the comments phone */}
      <Shot t={t} a={44.3} b={S_SEC} push={[1.0, 1.04]}>
        <DarkRoom />
        <Archive />
        <Spotlight x={430} />
        <NarratorSk x={430} y={1500} s={0.98} t={t} amp={ampO} outfit={OUTFIT} gesture={sm(t, 44.4, 44.9)} point={sm(t, 47.3, 47.7)} mood="smile" blink={bump(t, 45.6, 0.1)} look={0.6} />
        <Phone x={850} y={900} s={0.72} p={sm(t, 47.3, 47.8)} t={t} t0={47.6} />
      </Shot>

      <WordCaption t={t} words={words} y={1440} />

      <Audio src={staticFile('saddam/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * S_FPS)} layout="none"><Audio src={staticFile('saddam/body.mp3')} /></Sequence>
      <Sequence from={Math.round(OUTRO_AT * S_FPS)} layout="none"><Audio src={staticFile('saddam/outro.mp3')} /></Sequence>
      <Audio src={staticFile('saddam/sfx.wav')} />
    </AbsoluteFill>
  );
};
