// Yusuf — the dream. Film edition (30fps). The owner narrates intro/outro to camera
// (HeyGen lip-sync, new outfit + place: grey thobe, red shemagh, mud-brick rooftop under stars); the story uses realistic plates — no prophet depicted.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile} from 'remotion';
import W from './yusuf-words.json';
import {CaptionShade, CineTitle, cineFonts, CL, CPhrase, ease, GodRays, Grain, KineticCaptions, Mist, smooth, useTime, Vignette} from './cine/common';

export const Y_FPS = 30;
export const YUSUF_SEC = 30.1;
type WT = [string, number, number];
const w = (W as WT[]).map(([t, s, e]) => ({t: t.replace(/[.:]$/, ''), s, e}));
const ph = (a: number, b: number, verse?: string): CPhrase => ({words: w.slice(a, b), verse, start: w[a].s, end: w[b - 1].e});
const PHRASES: CPhrase[] = [
  ph(0, 2), ph(2, 6),
  ph(6, 11, 'سورة يوسف ـ ٤'), ph(11, 16, 'سورة يوسف ـ ٤'),
  ph(16, 20), ph(20, 25),
  ph(25, 27), ph(27, 32),
  ph(32, 36),
  ph(36, 41, 'سورة يوسف ـ ٧'), ph(41, 43, 'سورة يوسف ـ ٧'),
  ph(43, 46), ph(46, 50),
];
const HIGHLIGHT = ['كَوْكَبًا', 'سَاجِدِينَ»', 'يعقوب', 'إخوتك', 'أعظم', 'مُلك', 'يُوسُفَ', 'آيَاتٌ', '«نعم»'];

type Shot = {src: string; from: number; to: number; push: [number, number]; grade: string; xf: number};
const SHOTS: Shot[] = [
  {src: 'yusuf/nar-intro.mp4', from: 0, to: 4.5, push: [1.04, 1.0], grade: 'contrast(1.04)', xf: 0},
  {src: 'clips/seg/C.mp4', from: 4.5, to: 10.05, push: [1.0, 1.07], grade: 'brightness(0.9) contrast(1.1) saturate(0.85)', xf: 1.0},
  {src: 'uthman/seg/dry.mp4', from: 10.05, to: 14.6, push: [1.06, 1.0], grade: 'brightness(0.62) contrast(1.15) saturate(0.7) hue-rotate(185deg) sepia(0.15)', xf: 0.6},
  {src: 'uthman/seg/camels.mp4', from: 14.6, to: 18.25, push: [1.0, 1.05], grade: 'contrast(1.06) saturate(1.05)', xf: 0.6},
  {src: 'uthman/seg/well.mp4', from: 18.25, to: 21.2, push: [1.0, 1.08], grade: 'brightness(0.55) contrast(1.2) saturate(0.6)', xf: 1.0},
  {src: 'clips/seg/B.mp4', from: 21.2, to: 25.9, push: [1.0, 1.06], grade: 'sepia(0.8) saturate(1.7) hue-rotate(-18deg) brightness(1.05) contrast(1.08)', xf: 0.6},
  {src: 'yusuf/nar-outro.mp4', from: 25.9, to: YUSUF_SEC, push: [1.0, 1.03], grade: 'contrast(1.04)', xf: 1.0},
];

const ShotLayer: React.FC<{s: Shot; first: boolean; last: boolean}> = ({s, first, last}) => {
  const t = useTime() + s.from - s.xf;
  const p = interpolate(t, [s.from, s.to], [0, 1], {...CL, easing: ease});
  const scale = s.push[0] + (s.push[1] - s.push[0]) * p;
  const fadeIn = first ? 1 : interpolate(t, [s.from - s.xf, s.from], [0, 1], CL);
  const fadeOut = last ? 1 - smooth(t, s.to - 1.0, s.to) : 1;
  return (
    <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
      <AbsoluteFill style={{transform: `scale(${scale})`, filter: s.grade}}>
        <OffthreadVideo src={staticFile(s.src)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// eleven stars appear one by one as «أَحَدَ عَشَرَ كَوْكَبًا» is spoken
const STARS: [number, number][] = [[180, 260], [330, 170], [470, 300], [610, 150], [760, 250], [900, 180], [250, 420], [420, 520], [690, 460], [860, 400], [560, 640]];
const ElevenStars: React.FC = () => {
  const t = useTime();
  const out = 1 - smooth(t, 9.7, 10.5);
  if (t < 4.8 || out <= 0) return null;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {STARS.map(([x, y], i) => {
        const o = smooth(t, 5.0 + i * 0.12, 5.6 + i * 0.12) * out * (0.75 + 0.25 * Math.sin(t * 2.3 + i * 1.7));
        const r = 26 + (i % 3) * 8;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: o, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,250,235,1) 0%, rgba(255,235,190,0.55) 14%, rgba(255,220,160,0.12) 40%, transparent 70%)'}} />;
      })}
    </AbsoluteFill>
  );
};

export const YusufFilm: React.FC = () => {
  const t = useTime();
  return (
    <AbsoluteFill style={{backgroundColor: '#05060a'}}>
      <style>{cineFonts}</style>
      {SHOTS.map((s, i) => {
        const a = i === 0 ? 0 : s.from - s.xf;
        return (
          <Sequence key={s.src} from={Math.round(a * Y_FPS)} durationInFrames={Math.round((s.to - a) * Y_FPS)} layout="none">
            <ShotLayer s={s} first={i === 0} last={i === SHOTS.length - 1} />
          </Sequence>
        );
      })}
      <ElevenStars />
      <Mist opacity={smooth(t, 14.3, 15.3) * (1 - smooth(t, 17.7, 18.5)) * 0.4} color="230,200,160" y={1550} speed={18} seed="sand" />
      <GodRays opacity={smooth(t, 20.7, 21.9) * (1 - smooth(t, 24.9, 25.7)) * 0.4} cx={540} cy={120} color="255,215,150" />
      <CaptionShade strength={0.45} />
      <Vignette strength={0.5} />
      <Grain opacity={0.04} />
      <Sequence from={Math.round(4.5 * Y_FPS)} durationInFrames={Math.round(5.0 * Y_FPS)} layout="none">
        <CineTitle text="يوسف عليه السلام: الرؤيا" until={5.0} />
      </Sequence>
      <KineticCaptions phrases={PHRASES} highlight={HIGHLIGHT} total={YUSUF_SEC} />
      <Audio src={staticFile('yusuf/intro.mp3')} />
      <Sequence from={Math.round(4.1 * Y_FPS)} layout="none"><Audio src={staticFile('yusuf/body.mp3')} /></Sequence>
      <Sequence from={Math.round(25.9 * Y_FPS)} layout="none"><Audio src={staticFile('yusuf/outro.mp3')} /></Sequence>
      <Audio src={staticFile('yusuf/sfx.wav')} />
    </AbsoluteFill>
  );
};
