// People of the Cave — film edition (30fps). Owner narrates intro/outro (HeyGen lip-sync; reused Yusuf
// portrait: grey thobe + red-white shemagh, rooftop under stars). The youths and the dog are never shown.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile} from 'remotion';
import W from './kahf-words.json';
import {CaptionShade, CineTitle, cineFonts, CL, CPhrase, ease, GodRays, Grain, KineticCaptions, Mist, smooth, useTime, Vignette} from './cine/common';

export const K_FPS = 30;
const BODY_AT = 5.6;
const OUTRO_AT = 28.6;
export const KAHF_SEC = 33.0;
type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t: t.replace(/[.:]$/, ''), s: s + off, e: e + off}));
const w = [...mk(W.intro as WT[], 0), ...mk(W.body as WT[], BODY_AT), ...mk(W.outro as WT[], OUTRO_AT)];
const ph = (a: number, b: number, verse?: string): CPhrase => ({words: w.slice(a, b), verse, start: w[a].s, end: w[b - 1].e});
const V25 = 'سورة الكهف ـ ٢٥';
const PHRASES: CPhrase[] = [
  ph(0, 4), ph(4, 7),
  ph(7, 10), ph(10, 14),
  ph(14, 17), ph(17, 19),
  ph(19, 22, V25), ph(22, 27, V25),
  ph(27, 30),
  ph(30, 35, 'سورة الكهف ـ ١٩'),
  ph(35, 38), ph(38, 40),
  ph(40, 46), ph(46, 49),
];
const HIGHLIGHT = ['ثلاثمائةٍ', 'يوم!', 'بدينهم', 'كهف', 'السنون…', 'تِسْعًا»', '«لَبِثْنَا', 'يَوْمًا', 'دينه…', 'الله', 'كلبهم؟'];

type Shot = {src: string; from: number; to: number; push: [number, number]; grade: string; xf: number};
const SHOTS: Shot[] = [
  {src: 'kahf/nar-intro.mp4', from: 0, to: 5.7, push: [1.04, 1.0], grade: 'contrast(1.04)', xf: 0},
  {src: 'kahf/seg/k1.mp4', from: 5.7, to: 10.6, push: [1.0, 1.06], grade: 'brightness(0.9) contrast(1.08) saturate(0.7) hue-rotate(-6deg)', xf: 1.0},
  {src: 'clips/seg/A.mp4', from: 10.6, to: 15.5, push: [1.06, 1.0], grade: 'brightness(0.85) contrast(1.1) saturate(0.6)', xf: 0.5},
  {src: 'clips/seg/C.mp4', from: 15.5, to: 20.6, push: [1.0, 1.05], grade: 'brightness(0.9) contrast(1.08) saturate(0.8)', xf: 0.6},
  {src: 'kahf/seg/k2.mp4', from: 20.6, to: 25.0, push: [1.03, 1.08], grade: 'contrast(1.06) saturate(0.8)', xf: 0.6},
  {src: 'clips/seg/B.mp4', from: 25.0, to: 28.6, push: [1.0, 1.05], grade: 'sepia(0.45) saturate(1.3) hue-rotate(-10deg) brightness(1.05) contrast(1.06)', xf: 0.6},
  {src: 'kahf/nar-outro.mp4', from: 28.6, to: KAHF_SEC, push: [1.0, 1.03], grade: 'contrast(1.04)', xf: 1.0},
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

export const KahfFilm: React.FC = () => {
  const t = useTime();
  return (
    <AbsoluteFill style={{backgroundColor: '#07080a'}}>
      <style>{cineFonts}</style>
      {SHOTS.map((s, i) => {
        const a = i === 0 ? 0 : s.from - s.xf;
        return (
          <Sequence key={s.src} from={Math.round(a * K_FPS)} durationInFrames={Math.round((s.to - a) * K_FPS)} layout="none">
            <ShotLayer s={s} first={i === 0} last={i === SHOTS.length - 1} />
          </Sequence>
        );
      })}
      {/* drifting dust inside the cave */}
      <Mist opacity={smooth(t, 5.2, 6.4) * (1 - smooth(t, 10.0, 10.8)) * 0.3} color="200,190,170" y={1300} speed={10} seed="cave1" />
      <Mist opacity={smooth(t, 20.2, 21.2) * (1 - smooth(t, 24.4, 25.2)) * 0.3} color="230,200,150" y={1300} speed={10} seed="cave2" />
      <GodRays opacity={smooth(t, 20.8, 22.0) * (1 - smooth(t, 24.4, 25.2)) * 0.35} cx={560} cy={520} color="255,215,150" />
      <GodRays opacity={smooth(t, 25.0, 26.0) * (1 - smooth(t, 28.0, 28.8)) * 0.35} cx={760} cy={160} color="255,215,150" />
      <CaptionShade strength={0.45} />
      <Vignette strength={0.5} />
      <Grain opacity={0.04} />
      <Sequence from={Math.round(BODY_AT * K_FPS)} durationInFrames={Math.round(5.0 * K_FPS)} layout="none">
        <CineTitle text="أصحاب الكهف" until={5.0} />
      </Sequence>
      <KineticCaptions phrases={PHRASES} highlight={HIGHLIGHT} total={KAHF_SEC} />
      <Audio src={staticFile('kahf/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * K_FPS)} layout="none"><Audio src={staticFile('kahf/body.mp3')} /></Sequence>
      <Sequence from={Math.round(OUTRO_AT * K_FPS)} layout="none"><Audio src={staticFile('kahf/outro.mp3')} /></Sequence>
      <Audio src={staticFile('kahf/sfx.wav')} />
    </AbsoluteFill>
  );
};
