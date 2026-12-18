// "Who is truly strong?" — 3 Sunnah steps against anger. Sketch house style (owner's reference videos).
// Hadith: Bukhari 6114 (text shown exactly). Steps: isti'adha (Bukhari 3282, Muslim 2610), silence (Ahmad,
// sahih per al-Albani), sit / lie down (Abu Dawud 4782). The Prophet ﷺ is never depicted: only a glowing scroll.
// Narrator = owner, drawn: navy thobe + light-grey cloak with silver trim, bareheaded, theatre stage spotlight.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import W from './ghadab-words.json';
import ENV from './ghadab-env.json';
import {bump, DarkRoom, Figure, K, lerp, NarratorSk, Neon, Outfit, Overlay, RedRoom, SDefs, sketchFonts, sm, Sparkles, Spark, STAND, Glow, useT, walkPose, WordCaption, VerseCard, Pose} from './sketch/kit';

export const G_FPS = 30;
const BODY_AT = 2.6;
const OUTRO_AT = 30.3;
export const G_SEC = 34.4;
const XF = 0.5;

type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t, s: s + off, e: e + off}));
const words = [...mk(W.intro as WT[], 0), ...mk(W.body as WT[], BODY_AT), ...mk(W.outro as WT[], OUTRO_AT)];
const HADITH = words.slice(13, 23); // «ليس الشديد … الغضب»
const HADITH_ON = [HADITH[0].s - 0.25, HADITH[HADITH.length - 1].e + 0.35];

const OUTFIT: Outfit = {thobe: '#2e3a55', cloak: '#c9ccd2', trim: '#8f96a3'};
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
const Trophy: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={-20} r={190} id="gGold" o={0.8} />
    <path d="M -80,-120 L 80,-120 C 80,-20 40,30 0,40 C -40,30 -80,-20 -80,-120 Z" fill="url(#heartG)" stroke="#7a4a00" strokeWidth={6} />
    <path d="M -80,-100 C -140,-100 -130,-20 -60,-20 M 80,-100 C 140,-100 130,-20 60,-20" stroke="#d99a10" strokeWidth={12} fill="none" />
    <rect x={-14} y={40} width={28} height={50} fill="#e0a51a" stroke="#7a4a00" strokeWidth={5} />
    <rect x={-60} y={88} width={120} height={30} rx={6} fill="#c98a00" stroke="#7a4a00" strokeWidth={5} />
    <Spark x={60} y={-110} s={0.6} t={t} />
  </g>
);
const XMark: React.FC<{x: number; y: number; p: number; size?: number}> = ({x, y, p, size = 150}) => {
  if (p <= 0) return null;
  const a = Math.min(1, p * 2);
  const b = Math.max(0, p * 2 - 1);
  return (
    <g>
      <Neon d={`M ${x - size},${y - size} L ${x - size + 2 * size * a},${y - size + 2 * size * a}`} color="#ff3b3b" w={14} />
      {b > 0 ? <Neon d={`M ${x + size},${y - size} L ${x + size - 2 * size * b},${y - size + 2 * size * b}`} color="#ff3b3b" w={14} /> : null}
    </g>
  );
};
const Scroll: React.FC<{x: number; y: number; s: number; open: number; t: number}> = ({x, y, s, open, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={0} r={360} id="gGold" o={0.75} />
    <rect x={-230} y={-150 * open} width={460} height={300 * open} fill="#f6e3b0" stroke="#7a4a00" strokeWidth={6} />
    {open > 0.6
      ? [0, 1, 2, 3].map((i) => <path key={i} d={`M 170,${-90 + i * 55} C 80,${-100 + i * 55} -60,${-80 + i * 55} -170,${-90 + i * 55}`} stroke="#9a6a1a" strokeWidth={6} fill="none" opacity={(open - 0.6) * 2.5} strokeLinecap="round" />)
      : null}
    <rect x={-260} y={-170 * open - 22} width={520} height={44} rx={22} fill="#b9771a" stroke="#5a3500" strokeWidth={6} />
    <rect x={-260} y={170 * open - 22} width={520} height={44} rx={22} fill="#b9771a" stroke="#5a3500" strokeWidth={6} />
    <Spark x={250} y={-210} s={0.7} t={t} seed={2} />
    <Spark x={-240} y={190} s={0.5} t={t} seed={5} />
  </g>
);
const Megaphone: React.FC<{x: number; y: number; s: number; rot: number; t: number; bolt: number}> = ({x, y, s, rot, t, bolt}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {bolt > 0 ? (
      <g opacity={bolt}>
        <Neon d={`M 170,-10 L 250,${-60 + Math.sin(t * 9) * 10} L 300,-20 L 380,${-80 + Math.sin(t * 7) * 12} L 430,-30`} color="#c85bff" w={7} />
        <Neon d={`M 170,20 L 240,${60 + Math.sin(t * 8) * 10} L 310,30 L 390,${80 + Math.sin(t * 6) * 10}`} color="#c85bff" w={6} />
      </g>
    ) : null}
    <path d="M 0,-30 L 150,-90 L 150,90 L 0,30 Z" fill="#7a2fd0" stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={150} cy={0} rx={22} ry={90} fill="#9b55e8" stroke={K.ink} strokeWidth={7} />
    <rect x={-40} y={-30} width={44} height={60} rx={8} fill="#5a1fa0" stroke={K.ink} strokeWidth={7} />
  </g>
);
const ShieldCyl: React.FC<{x: number; y: number; w: number; h: number; o: number}> = ({x, y, w, h, o}) => (
  <g opacity={o}>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={K.cyan} opacity={0.12} />
    <Neon d={`M ${x - w / 2},${y} L ${x - w / 2},${y - h}`} w={5} />
    <Neon d={`M ${x + w / 2},${y} L ${x + w / 2},${y - h}`} w={5} />
    <Neon d={`M ${x - w / 2},${y - h} A ${w / 2},${w / 7} 0 1 1 ${x + w / 2},${y - h} A ${w / 2},${w / 7} 0 1 1 ${x - w / 2},${y - h}`} w={5} />
    <Neon d={`M ${x - w / 2},${y} A ${w / 2},${w / 7} 0 0 0 ${x + w / 2},${y}`} w={5} />
  </g>
);
const Gauge: React.FC<{x: number; y: number; s: number; v: number}> = ({x, y, s, v}) => {
  const ang = lerp(-80, 80, v);
  const col = v > 0.66 ? '#ff3b3b' : v > 0.33 ? '#ffb020' : '#5cf03a';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -150,0 A 150,150 0 0 1 150,0 Z" fill="#141010" stroke={K.ink} strokeWidth={8} />
      {[['#5cf03a', -180, -120], ['#ffb020', -120, -60], ['#ff3b3b', -60, 0]].map(([c, a0, a1], i) => {
        const r = 120;
        const p0 = [Math.cos(((a0 as number) * Math.PI) / 180) * r, Math.sin(((a0 as number) * Math.PI) / 180) * r];
        const p1 = [Math.cos(((a1 as number) * Math.PI) / 180) * r, Math.sin(((a1 as number) * Math.PI) / 180) * r];
        return <path key={i} d={`M ${p0[0]},${p0[1]} A ${r},${r} 0 0 1 ${p1[0]},${p1[1]}`} stroke={c as string} strokeWidth={22} fill="none" />;
      })}
      <g transform={`rotate(${ang})`}>
        <path d="M -8,0 L 0,-118 L 8,0 Z" fill="#fff" stroke={K.ink} strokeWidth={3} />
      </g>
      <circle r={18} fill={col} stroke={K.ink} strokeWidth={5} />
      <Glow x={0} y={-60} r={190} id={v > 0.66 ? 'gWarm' : 'gCyan'} o={0.35} />
    </g>
  );
};
const Badge: React.FC<{x: number; y: number; n: string; p: number; t: number; active?: number}> = ({x, y, n, p, t, active = 1}) => {
  if (p <= 0) return null;
  const sc = 0.6 + 0.4 * p + 0.08 * active;
  return (
    <g transform={`translate(${x},${y}) scale(${sc})`} opacity={p * lerp(0.45, 1, active)}>
      <circle r={120} fill="url(#gGold)" opacity={0.6 * active} />
      <circle r={66} fill="url(#heartG)" stroke="#7a4a00" strokeWidth={7} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Lalezar" fontSize={92} fill="#4a2a00">{n}</text>
      {active > 0.5 ? <Spark x={58} y={-60} s={0.4} t={t} seed={3} /> : null}
    </g>
  );
};
const Bubble: React.FC<{x: number; y: number; s: number; o: number; flip?: boolean}> = ({x, y, s, o, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} opacity={o}>
    <path d="M -110,-60 C -110,-110 110,-110 110,-60 L 110,20 C 110,60 60,70 20,70 L -20,110 L -16,70 C -80,70 -110,60 -110,20 Z" fill="#5fe0ff" opacity={0.85} stroke="#0d6f86" strokeWidth={6} />
    <path d="M -80,-60 C -60,-80 -20,-84 10,-82" stroke="#e8fbff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);
const Smoke: React.FC<{x: number; y: number; t: number; o: number; dir?: number}> = ({x, y, t, o, dir = 1}) => (
  <g opacity={o} fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${x},${y + i * 30} C ${x + dir * 120},${y - 80 + Math.sin(t * 2 + i) * 40 + i * 30} ${x + dir * 220},${y + 80 + Math.cos(t * 1.7 + i) * 40} ${x + dir * 360},${y + Math.sin(t * 1.3 + i) * 50 + i * 20}`} stroke={K.purple} strokeWidth={46 - i * 10} opacity={0.35 - i * 0.07} />
    ))}
  </g>
);
const Phone: React.FC<{x: number; y: number; s: number; p: number; t: number}> = ({x, y, s, p, t}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s * (0.7 + 0.3 * p)}) rotate(${(1 - p) * 12})`} opacity={p}>
      <rect x={-150} y={-280} width={300} height={560} rx={44} fill="#0c0c0c" stroke="#333" strokeWidth={8} />
      <rect x={-128} y={-250} width={256} height={500} rx={28} fill="#1d7a10" />
      <rect x={-128} y={-250} width={256} height={500} rx={28} fill="url(#gWhite)" opacity={0.18} />
      <Neon d="M -60,-90 L 60,-90 C 80,-90 90,-80 90,-60 L 90,0 C 90,20 80,30 60,30 L -10,30 L -50,70 L -46,30 L -60,30 C -80,30 -90,20 -90,0 L -90,-60 C -90,-80 -80,-90 -60,-90 Z" color={K.green} w={6} />
      {[0, 1, 2].map((i) => <Neon key={i} d={`M ${-60},${-60 + i * 26} L ${lerp(-60, 60, Math.min(1, Math.max(0, (t - 32.7 - i * 0.25) / 0.4)))},${-60 + i * 26}`} color="#eaffea" w={5} />)}
      <Neon d={`M 0,${170 - ((t * 60) % 40)} L 0,110 M -30,140 L 0,110 L 30,140`} color={K.green} w={6} />
    </g>
  );
};

// ---------- the film ----------
export const GhadabSketch: React.FC = () => {
  const t = useT();
  const ampI = ampAt(ENV.intro, t);
  const ampO = ampAt(ENV.outro, t - OUTRO_AT);
  const at = (i: number) => words[i].s;
  // step 3 posture: stand -> sit (فاجلس) -> lie down (فاضطجع)
  const sitP = sm(t, at(43) - 0.1, at(43) + 0.5);
  const lieP = sm(t, at(48) - 0.1, at(48) + 0.6);
  const calm = sm(t, at(43), at(48) + 0.6);
  const sitPose: Pose = {la: [lerp(8, 30, sitP), lerp(-4, -60, sitP)], ra: [lerp(-8, -30, sitP), lerp(4, 60, sitP)], ll: [lerp(3, 28, sitP), lerp(0, -40, sitP)], rl: [lerp(-3, -28, sitP), lerp(0, 40, sitP)]};
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{sketchFonts}</style>

      {/* 1 — narrator: "who is truly strong?" */}
      <Shot t={t} a={0} b={2.75} push={[1.0, 1.05]}>
        <DarkRoom />
        <Spotlight x={540} />
        <NarratorSk x={540} y={1500} s={1.05} t={t} amp={ampI} outfit={OUTFIT} gesture={sm(t, 0.3, 0.8)} mood="smile" blink={bump(t, 1.3, 0.1)} />
        <g opacity={sm(t, 1.0, 1.4)}>
          <Glow x={540} y={300} r={200} id="gCyan" o={0.6} />
          <text x={540} y={380} textAnchor="middle" fontFamily="Lalezar" fontSize={240} fill="#dffaff" stroke="#0a6f86" strokeWidth={6}>؟</text>
        </g>
      </Shot>

      {/* 2 — not the one who beats people: trophy, then crossed out */}
      <Shot t={t} a={2.75} b={5.5}>
        <RedRoom />
        <Trophy x={760} y={560} s={1.0} t={t} />
        <XMark x={760} y={560} p={sm(t, 4.3, 5.0)} size={170} />
        <Figure x={720} y={1560} s={1.05} tone="black" mood="smirk" pose={{la: [-20, -60], ra: [lerp(-10, -85, sm(t, 3.0, 3.4)), lerp(0, -10, sm(t, 3.0, 3.4))], ll: [8, 0], rl: [-10, 0], lean: -6}} />
        <g transform={`translate(${lerp(400, 250, sm(t, 3.2, 3.8))},${1580}) rotate(${lerp(0, -22, sm(t, 3.2, 3.8))})`}>
          <Figure x={0} y={0} s={0.95} mood="surprised" pose={{la: [70, -40], ra: [-110, 30], ll: [20, 10], rl: [-30, 20], tilt: -10}} />
        </g>
      </Shot>

      {/* 3 — "the Prophet ﷺ said": a glowing scroll (no depiction) */}
      <Shot t={t} a={5.5} b={8.3} push={[1.0, 1.06]}>
        <DarkRoom />
        <Spotlight x={540} o={0.8} />
        <Scroll x={540} y={760} s={1.25} open={sm(t, 5.6, 6.6)} t={t} />
        <Sparkles t={t} n={14} x0={140} x1={940} y0={300} y1={1300} seed={11} o={sm(t, 6.0, 7.0)} />
      </Shot>

      {/* 4 — the hadith: wrestler vs calm one */}
      <Shot t={t} a={8.3} b={11.35}>
        <RedRoom />
        <g transform="translate(0,140)">
          <Figure x={330} y={1560} s={0.9} tone="black" mood="angry" pose={{la: [-40, -50], ra: [-90, -20], ll: [14, 0], rl: [-24, 10], lean: 8}} />
          <Figure x={700} y={1560} s={0.9} mood="angry" pose={{la: [90, 20], ra: [40, 50], ll: [20, 10], rl: [-16, 0], lean: -8}} />
          <Glow x={515} y={1180} r={170} id="gWarm" o={0.5} />
        </g>
      </Shot>
      <Shot t={t} a={11.35} b={14.5}>
        <RedRoom />
        <g transform="translate(0,120)">
          <Figure x={330} y={1560} s={0.92} tone="black" mood="angry" pose={{la: [-20, -40], ra: [-80, -30], ll: [10, 0], rl: [-14, 0], lean: 6}} />
          <Megaphone x={420} y={1000} s={0.75} rot={-8} t={t} bolt={sm(t, 11.6, 12.0)} />
          <ShieldCyl x={760} y={1580} w={300} h={640} o={sm(t, 12.3, 12.9)} />
          <Figure x={760} y={1560} s={0.92} mood="smile" pose={STAND} blink={bump(t, 13.2, 0.1)} />
        </g>
      </Shot>

      {/* 5 — "when you get angry": gauge in the red, three steps appear */}
      <Shot t={t} a={14.5} b={18.95} push={[1.0, 1.03]}>
        <RedRoom floorY={1700} />
        <g transform="translate(540,1250)">
          <circle r={360} fill={K.white} stroke={K.ink} strokeWidth={10} />
          <circle r={360} fill="url(#headShade)" />
          <g transform="translate(0,-210)">
            <Gauge x={0} y={60} s={0.9} v={lerp(0.35, 0.95, sm(t, 14.6, 15.9)) + Math.sin(t * 18) * 0.02} />
          </g>
          <g transform="translate(0,90) scale(3)">
            {[-30, 30].map((x) => <path key={x} d={`M ${x - 16},${-34 + (x < 0 ? -6 : 6)} L ${x + 16},${-34 + (x < 0 ? 6 : -6)}`} stroke={K.ink} strokeWidth={6} strokeLinecap="round" />)}
            {[-30, 30].map((x) => <ellipse key={`e${x}`} cx={x} cy={-8} rx={7} ry={10} fill={K.ink} />)}
            <path d="M -24,34 Q 0,20 24,34" stroke={K.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
          {[[-300, -330], [300, -330]].map(([x, y], i) => (
            <path key={i} d={`M ${x},${y} C ${x + (i ? 30 : -30)},${y - 60 - ((t * 80) % 40)} ${x},${y - 100} ${x + (i ? 20 : -20)},${y - 160}`} stroke="#f2f2f2" strokeWidth={14} fill="none" opacity={0.5 * sm(t, 15.0, 15.5)} strokeLinecap="round" />
          ))}
        </g>
        <Badge x={810} y={330} n="١" p={sm(t, at(26) - 0.1, at(26) + 0.3)} t={t} />
        <Badge x={540} y={300} n="٢" p={sm(t, at(26) + 0.15, at(26) + 0.55)} t={t} />
        <Badge x={270} y={330} n="٣" p={sm(t, at(26) + 0.3, at(26) + 0.7)} t={t} />
      </Shot>

      {/* 6 — step 1: seek refuge in Allah — gold shield, the purple smoke retreats */}
      <Shot t={t} a={18.95} b={23.0}>
        <DarkRoom />
        <Spotlight x={540} />
        <Smoke x={lerp(560, 80, sm(t, 21.0, 22.6))} y={1060} t={t} o={0.9 * (1 - sm(t, 21.6, 22.8))} dir={-1} />
        <Smoke x={lerp(520, 1000, sm(t, 21.0, 22.6))} y={1160} t={t + 2} o={0.9 * (1 - sm(t, 21.6, 22.8))} dir={1} />
        <circle cx={540} cy={1180} r={lerp(120, 380, sm(t, 20.6, 21.6))} fill="url(#gGold)" opacity={0.55 * sm(t, 20.6, 21.2)} />
        <circle cx={540} cy={1180} r={lerp(120, 380, sm(t, 20.6, 21.6))} fill="none" stroke={K.gold} strokeWidth={8} opacity={sm(t, 20.6, 21.2)} />
        <Figure x={540} y={1500} s={1.0} mood={t < 20.6 ? 'angry' : 'smile'} pose={{la: [lerp(8, 40, sm(t, 19.8, 20.3)), lerp(-4, -120, sm(t, 19.8, 20.3))], ra: [lerp(-8, -40, sm(t, 19.8, 20.3)), lerp(4, 120, sm(t, 19.8, 20.3))], ll: [3, 0], rl: [-3, 0]}} blink={bump(t, 22.2, 0.1)} />
        <Badge x={150} y={250} n="١" p={1} t={t} />
      </Shot>

      {/* 7 — step 2: be silent — hand over mouth, bubbles fade away */}
      <Shot t={t} a={23.0} b={24.95}>
        <RedRoom />
        {[[260, 620, 0.9], [420, 420, 0.8], [700, 520, 1.0], [860, 720, 0.75], [560, 760, 0.7]].map(([x, y, s], i) => (
          <Bubble key={i} x={x} y={y - sm(t, 24.0 + i * 0.1, 24.8 + i * 0.1) * 120} s={s} o={1 - sm(t, 24.0 + i * 0.1, 24.8 + i * 0.1)} flip={i % 2 === 1} />
        ))}
        <Figure x={540} y={1560} s={1.0} mood="neutral" pose={{la: [8, -4], ra: [lerp(-8, -150, sm(t, 23.8, 24.2)), lerp(4, 150, sm(t, 23.8, 24.2))], ll: [3, 0], rl: [-3, 0]}} />
        <Badge x={150} y={250} n="٢" p={1} t={t} />
      </Shot>

      {/* 8 — step 3: standing -> sit -> lie down; the gauge falls to green */}
      <Shot t={t} a={24.95} b={30.45} push={[1.0, 1.02]}>
        <RedRoom />
        <Gauge x={540} y={520} s={0.95} v={lerp(0.9, 0.12, calm) + Math.sin(t * 14) * 0.02 * (1 - calm)} />
        {/* stool */}
        <g opacity={sitP * (1 - lieP)}>
          <rect x={440} y={1330} width={200} height={190} rx={10} fill="#8a5a3a" stroke={K.ink} strokeWidth={7} />
          <rect x={440} y={1330} width={200} height={30} fill="#a8724c" stroke={K.ink} strokeWidth={6} />
        </g>
        {/* mat */}
        <g opacity={lieP}>
          <rect x={180} y={1520} width={720} height={44} rx={16} fill="#2f6f73" stroke={K.ink} strokeWidth={7} />
        </g>
        <g transform={`translate(${lerp(540, 820, lieP)},${lerp(1560 - sitP * 28, 1525, lieP)}) rotate(${lerp(0, -88, lieP)})`}>
          <Figure x={0} y={0} s={0.98} mood={calm > 0.55 ? 'sleep' : calm > 0.2 ? 'neutral' : 'angry'} pose={sitPose} />
        </g>
        <Badge x={150} y={250} n="٣" p={1} t={t} />
        <g opacity={sm(t, 25.2, 25.6)}>
          {['قائم', 'جالس', 'مضطجع'].map((lab, i) => {
            const active = i === 0 ? 1 - sitP : i === 1 ? sitP * (1 - lieP) : lieP;
            return (
              <g key={lab} transform={`translate(${820 - i * 0},${200 + i * 110})`} opacity={0.45 + 0.55 * active}>
                <rect x={-120} y={-44} width={240} height={86} rx={20} fill={active > 0.5 ? '#ffd23a' : '#2a0b0b'} stroke={K.ink} strokeWidth={5} />
                <text x={0} y={20} textAnchor="middle" fontFamily="Lalezar" fontSize={56} fill={active > 0.5 ? '#3a2200' : '#f3e3c0'}>{lab}</text>
              </g>
            );
          })}
        </g>
      </Shot>

      {/* 9 — narrator outro + the comments phone */}
      <Shot t={t} a={30.45} b={G_SEC} push={[1.0, 1.04]}>
        <DarkRoom />
        <Spotlight x={430} />
        <NarratorSk x={430} y={1500} s={0.98} t={t} amp={ampO} outfit={OUTFIT} gesture={sm(t, 30.5, 31.0)} point={sm(t, 32.5, 32.9)} mood="smile" blink={bump(t, 31.6, 0.1)} look={0.6} />
        <Phone x={850} y={900} s={0.72} p={sm(t, 32.5, 33.0)} t={t} />
        <Badge x={170} y={260} n="١" p={sm(t, 30.6, 31.0)} t={t} active={bump(t, 31.7, 0.9)} />
        <Badge x={340} y={200} n="٢" p={sm(t, 30.75, 31.15)} t={t} active={bump(t, 31.7, 0.9)} />
        <Badge x={510} y={260} n="٣" p={sm(t, 30.9, 31.3)} t={t} active={bump(t, 31.7, 0.9)} />
      </Shot>

      {/* hadith card over shots 4–5 (exact text) */}
      {t >= HADITH_ON[0] - 0.3 && t <= HADITH_ON[1] + 0.3 ? (
        <VerseCard t={t} words={HADITH} refText="رواه البخاري" y={300} o={sm(t, HADITH_ON[0] - 0.3, HADITH_ON[0]) * (1 - sm(t, HADITH_ON[1], HADITH_ON[1] + 0.3))} />
      ) : null}

      <WordCaption t={t} words={words} y={1440} hidden={(x) => x >= HADITH_ON[0] && x <= HADITH_ON[1]} />

      <Audio src={staticFile('ghadab/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * G_FPS)} layout="none"><Audio src={staticFile('ghadab/body.mp3')} /></Sequence>
      <Sequence from={Math.round(OUTRO_AT * G_FPS)} layout="none"><Audio src={staticFile('ghadab/outro.mp3')} /></Sequence>
      <Audio src={staticFile('ghadab/sfx.wav')} />
    </AbsoluteFill>
  );
};
