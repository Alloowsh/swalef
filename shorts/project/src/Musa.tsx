import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, clamp, clean, FPS, fontFaces, Phrase, s2f, W, Word} from './Main';
import words from './musa-words.json';

const COUNTS = [3, 4, 3, 2, 4, 4, 5, 7, 7, 4, 5];
const VERSES: Record<number, string> = {3: 'سورة الشعراء ـ ٦١', 6: 'سورة الشعراء ـ ٦٢'};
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
export const MUSA_SEC = Math.ceil(ALL[ALL.length - 1].e + 1.2);

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix = (c1: number[], c2: number[], k: number) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], k))).join(',')})`;

const HORIZON = 860;
const STRIKE = () => PS(7) + 1.9; // "اضرب بعصاك"
const splitAt = (t: number) => interpolate(t, [STRIKE() + 0.2, PS(8) + 1.6], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});

const seaLine = (t: number, y: number, amp: number, x0: number, x1: number, speed: number) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 20) {
    pts.push(`${x},${(y + Math.sin(x / 120 + t * speed) * amp + Math.sin(x / 47 - t * speed * 1.6) * amp * 0.4).toFixed(1)}`);
  }
  return pts;
};

const Sea: React.FC<{t: number; rough: number; k: number}> = ({t, rough, k}) => {
  // k = split progress. Before split: full sea. During split: center wedge opens, side walls rise.
  const rows = [
    {y: HORIZON + 30, amp: 8, c: '#1c3a57'},
    {y: HORIZON + 200, amp: 18, c: '#163049'},
    {y: HORIZON + 420, amp: 28, c: '#10263b'},
    {y: HORIZON + 700, amp: 38, c: '#0b1c2d'},
  ];
  const gapBottom = 420 * k; // half-width of the dry path at the bottom of the frame
  const wallH = 780 * k;
  return (
    <g>
      <rect x={0} y={HORIZON} width={1080} height={1920 - HORIZON} fill="#0d2236" />
      {rows.map((r, i) => (
        <polygon key={i} points={`0,1920 ${seaLine(t, r.y, r.amp * (0.6 + rough), 0, 1080, 1.4 + rough * 1.6 + i * 0.3).join(' ')} 1080,1920`} fill={r.c} />
      ))}
      {k > 0 && (
        <g>
          {/* dry seabed path, in perspective */}
          <polygon points={`${540 - gapBottom},1920 ${540 - 6 * k},${HORIZON} ${540 + 6 * k},${HORIZON} ${540 + gapBottom},1920`} fill={mix([90, 75, 55], [196, 170, 120], k)} />
          {/* walls of water */}
          {[-1, 1].map((side) => {
            const edgeB = 540 + side * gapBottom;
            const edgeT = 540 + side * 6 * k;
            const outer = side < 0 ? 0 : 1080;
            const topPts: string[] = [];
            for (let i = 0; i <= 20; i++) {
              const f = i / 20;
              const x = lerp(edgeT, edgeB, f);
              const y = lerp(HORIZON - 40 * k, 1920 - wallH, f) + Math.sin(t * 3 + i) * 6 * k;
              topPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
            }
            return (
              <g key={side}>
                <polygon points={`${outer},${HORIZON} ${topPts.join(' ')} ${outer},1920`} fill="url(#wall)" opacity={0.97} />
                <polyline points={topPts.join(' ')} stroke="#d7f2ff" strokeWidth={6} fill="none" opacity={0.7} />
                {[0.2, 0.45, 0.7].map((f, j) => {
                  const x = lerp(edgeT, edgeB, f) + side * 40;
                  return <line key={j} x1={x} y1={lerp(HORIZON, 1920 - wallH, f) + 30} x2={x + side * 30} y2={1920} stroke="#9fd8f2" strokeOpacity={0.18} strokeWidth={10} />;
                })}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = splitAt(t);
  // the army behind: red-orange glow rising from the bottom of the frame
  const army = interpolate(t, [PS(1), PS(2), PS(6)], [0, 0.55, 0.9], clamp) * (1 - k);
  const rough = interpolate(t, [0, PS(4), PS(6), PS(6) + 1.5], [0.3, 0.8, 0.8, 0.2], clamp);
  const calm = interpolate(t, [PS(6) - 0.2, PS(6) + 1], [0, 1], clamp);
  const dawn = interpolate(t, [STRIKE(), PS(9)], [0, 1], clamp);
  const skyTop = mix([4, 7, 16], [40, 70, 120], dawn);
  const skyBot = mix([16, 28, 48], [240, 190, 130], dawn);
  const flash = interpolate(t, [STRIKE(), STRIKE() + 0.08, STRIKE() + 0.7], [0, 0.9, 0], clamp);
  const staffY = interpolate(t, [STRIKE() - 0.8, STRIKE()], [-700, 0], {...clamp, easing: (x) => x * x});
  const staffO = interpolate(t, [STRIKE() - 0.8, STRIKE() - 0.6, STRIKE() + 0.6, STRIKE() + 1.2], [0, 1, 1, 0], clamp);
  const zoom = interpolate(t, [0, PS(7)], [1.0, 1.08], clamp) - k * 0.06;
  const shake = t > PS(1) && t < PS(6) ? Math.sin(t * 40) * 2 * army : 0;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${skyTop}, ${skyBot} 45%)`}}>
      <svg width={1080} height={1920} style={{transform: `translate(${shake}px,0) scale(${zoom})`}}>
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3f88b0" />
            <stop offset="55%" stopColor="#1b4d72" />
            <stop offset="100%" stopColor="#0a2238" />
          </linearGradient>
          <radialGradient id="armyGlow" cx="50%" cy="100%" r="70%">
            <stop offset="0%" stopColor="#ff6a1a" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#ff2a00" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="calmGlow" cx="50%" cy="40%" r="45%">
            <stop offset="0%" stopColor="#fff3cf" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#fff3cf" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6d8" />
            <stop offset="50%" stopColor="#ffd27a" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#ffb25a" stopOpacity={0} />
          </radialGradient>
        </defs>
        {new Array(50).fill(0).map((_, i) => (
          <circle key={i} cx={random(`s${i}`) * 1080} cy={random(`t${i}`) * (HORIZON - 60)} r={1.2 + random(`u${i}`) * 2} fill="#fff" opacity={(0.4 + 0.4 * Math.sin(t * 2 + i)) * (1 - dawn)} />
        ))}
        <circle cx={540} cy={HORIZON - 10} r={360} fill="url(#sun)" opacity={dawn} />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#calmGlow)" opacity={calm * (1 - dawn) * 0.8} />
        <Sea t={t} rough={rough} k={k} />
        {/* torches of the army behind, at the bottom edge */}
        <rect x={0} y={1100} width={1080} height={820} fill="url(#armyGlow)" opacity={army} />
        {new Array(26).fill(0).map((_, i) => {
          const x = random(`ax${i}`) * 1080;
          const y = 1840 + random(`ay${i}`) * 70 - army * 60;
          return <circle key={i} cx={x} cy={y} r={7 + Math.sin(t * 9 + i) * 2} fill="#ffb347" opacity={army} />;
        })}
        {/* dust drifting from the army */}
        {new Array(30).fill(0).map((_, i) => {
          const x = ((random(`dx${i}`) * 1300 + t * 40) % 1300) - 100;
          const y = 1500 + random(`dy${i}`) * 400 - ((t * 25) % 200);
          return <circle key={i} cx={x} cy={y} r={30 + random(`dr${i}`) * 60} fill="#a07050" opacity={0.08 * army} />;
        })}
        {/* the staff strikes the sea (an object only, no figure) */}
        <g transform={`translate(540, ${HORIZON + 560 + staffY}) rotate(8)`} opacity={staffO}>
          <rect x={-9} y={-620} width={18} height={620} rx={9} fill="#6b4426" stroke="#3e2614" strokeWidth={3} />
          <path d="M -9 -620 Q -40 -660 0 -690 Q 30 -660 9 -620 Z" fill="#6b4426" />
        </g>
      </svg>
      <AbsoluteFill style={{background: '#eaf6ff', opacity: flash}} />
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, s2f(PS(2) - 0.6), s2f(PS(2))], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 230, opacity: o}}>
      <div dir="rtl" style={{fontFamily: 'Amiri', fontSize: 64, color: '#cfe6ff', textShadow: '0 4px 20px #000'}}>
        قصة موسى عليه السلام
      </div>
      <div style={{width: 260, height: 3, background: 'linear-gradient(90deg, transparent, #8fc4ea, transparent)', marginTop: 14}} />
    </AbsoluteFill>
  );
};

const CaptionBand: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(transparent 50%, rgba(0,0,0,0.42) 60%, rgba(0,0,0,0.42) 80%, transparent 90%)'}} />
);

export const Musa: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontFaces}</style>
      <World />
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
      <Audio src={staticFile('musa.mp3')} />
    </AbsoluteFill>
  );
};
