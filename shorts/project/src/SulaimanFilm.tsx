// Sulaiman & the ant — film edition (30fps). Owner narrates intro/outro (HeyGen lip-sync;
// black thobe + white ghutra, date-palm grove at golden hour). No prophet depicted; the army is never shown.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile} from 'remotion';
import W from './sulaiman-words.json';
import {CaptionShade, CineTitle, cineFonts, CL, CPhrase, ease, GodRays, Grain, KineticCaptions, Mist, smooth, useTime, Vignette} from './cine/common';

export const S_FPS = 30;
const BODY_AT = 4.5;
const OUTRO_AT = 32.6;
export const SULAIMAN_SEC = 37.4;
type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t: t.replace(/[.:]$/, ''), s: s + off, e: e + off}));
const w = [...mk(W.intro as WT[], 0), ...mk(W.body as WT[], BODY_AT), ...mk(W.outro as WT[], OUTRO_AT)];
const ph = (a: number, b: number, verse?: string): CPhrase => ({words: w.slice(a, b), verse, start: w[a].s, end: w[b - 1].e});
const V18 = 'سورة النمل ـ ١٨';
const PHRASES: CPhrase[] = [
  ph(0, 2), ph(2, 6),
  ph(6, 12), ph(12, 15),
  ph(15, 18), ph(18, 21),
  ph(21, 26, V18), ph(26, 29, V18), ph(29, 33, V18),
  ph(33, 37),
  ph(37, 41, 'سورة النمل ـ ١٩'),
  ph(41, 45), ph(45, 48),
  ph(48, 52), ph(52, 56),
];
const HIGHLIGHT = ['يتبسّم!', 'جيشٌ', 'عظيم', 'نملةٌ', 'النَّمْلُ', 'مَسَاكِنَكُمْ', 'يَشْعُرُونَ»', '«فَتَبَسَّمَ', 'قومها،', 'العذر', 'مثلها؟'];

type Shot = {src: string; from: number; to: number; push: [number, number]; grade: string; xf: number};
const SHOTS: Shot[] = [
  {src: 'sulaiman/nar-intro.mp4', from: 0, to: 4.6, push: [1.04, 1.0], grade: 'contrast(1.04)', xf: 0},
  {src: 'uthman/seg/camels.mp4', from: 4.6, to: 10.7, push: [1.08, 1.0], grade: 'brightness(0.82) contrast(1.12) saturate(0.85) sepia(0.2)', xf: 1.0},
  {src: 'sulaiman/seg/ant1.mp4', from: 10.7, to: 16.4, push: [1.0, 1.06], grade: 'contrast(1.06)', xf: 0.6},
  {src: 'sulaiman/seg/ant2.mp4', from: 16.4, to: 22.2, push: [1.0, 1.05], grade: 'contrast(1.06) saturate(1.05)', xf: 0.6},
  {src: 'uthman/seg/dry.mp4', from: 22.2, to: 27.8, push: [1.0, 1.05], grade: 'sepia(0.45) saturate(1.3) hue-rotate(-8deg) brightness(1.02) contrast(1.06)', xf: 0.6},
  {src: 'sulaiman/seg/ant3.mp4', from: 27.8, to: 32.6, push: [1.04, 1.0], grade: 'contrast(1.05) saturate(1.1)', xf: 0.6},
  {src: 'sulaiman/nar-outro.mp4', from: 32.6, to: SULAIMAN_SEC, push: [1.0, 1.03], grade: 'contrast(1.04)', xf: 1.0},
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

export const SulaimanFilm: React.FC = () => {
  const t = useTime();
  return (
    <AbsoluteFill style={{backgroundColor: '#0a0806'}}>
      <style>{cineFonts}</style>
      {SHOTS.map((s, i) => {
        const a = i === 0 ? 0 : s.from - s.xf;
        return (
          <Sequence key={s.src} from={Math.round(a * S_FPS)} durationInFrames={Math.round((s.to - a) * S_FPS)} layout="none">
            <ShotLayer s={s} first={i === 0} last={i === SHOTS.length - 1} />
          </Sequence>
        );
      })}
      {/* the unseen army: only a rising dust cloud over the valley */}
      <Mist opacity={smooth(t, 4.6, 5.8) * (1 - smooth(t, 10.2, 11.0)) * 0.6} color="225,190,140" y={1250} speed={26} seed="army" />
      <Mist opacity={smooth(t, 18.0, 19.0) * (1 - smooth(t, 21.6, 22.3)) * 0.35} color="225,190,140" y={700} speed={30} seed="army2" />
      <GodRays opacity={smooth(t, 22.2, 23.4) * (1 - smooth(t, 27.2, 28.0)) * 0.4} cx={760} cy={160} color="255,215,150" />
      <CaptionShade strength={0.45} />
      <Vignette strength={0.5} />
      <Grain opacity={0.04} />
      <Sequence from={Math.round(BODY_AT * S_FPS)} durationInFrames={Math.round(5.0 * S_FPS)} layout="none">
        <CineTitle text="سليمان عليه السلام والنملة" until={5.0} />
      </Sequence>
      <KineticCaptions phrases={PHRASES} highlight={HIGHLIGHT} total={SULAIMAN_SEC} />
      <Audio src={staticFile('sulaiman/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * S_FPS)} layout="none"><Audio src={staticFile('sulaiman/body.mp3')} /></Sequence>
      <Sequence from={Math.round(OUTRO_AT * S_FPS)} layout="none"><Audio src={staticFile('sulaiman/outro.mp3')} /></Sequence>
      <Audio src={staticFile('sulaiman/sfx.wav')} />
    </AbsoluteFill>
  );
};
