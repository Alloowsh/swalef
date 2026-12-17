// Uthman ibn Affan & the well of Rumah — film edition (30fps).
// A contemporary narrator (fictional, AI) opens and closes the story to camera;
// the story itself is told with realistic plates — no companion is depicted.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile} from 'remotion';
import W from './uthman-words.json';
import {CaptionShade, CineTitle, cineFonts, CL, CPhrase, ease, GodRays, Grain, KineticCaptions, Mist, smooth, useTime, Vignette} from './cine/common';

export const U_FPS = 30;
const BODY_AT = 4.2;
const OUTRO_AT = 30.0;
type WT = [string, number, number];
const mk = (src: WT[], off: number) => src.map(([t, s, e]) => ({t: t.replace(/[.:]$/, ''), s: s + off, e: e + off}));
const intro = mk(W.intro as WT[], 0);
const body = mk(W.body as WT[], BODY_AT);
const outro = mk(W.outro as WT[], OUTRO_AT);
const ph = (ws: {t: string; s: number; e: number}[], verse?: string): CPhrase => ({words: ws, verse, start: ws[0].s, end: ws[ws.length - 1].e});
const PHRASES: CPhrase[] = [
  ph(intro),
  ph(body.slice(0, 5)),
  ph(body.slice(5, 10)),
  ph(body.slice(10, 13)),
  ph(body.slice(13, 18), 'رواه البخاري'),
  ph(body.slice(18, 25)),
  ph(body.slice(25, 27)),
  ph(body.slice(27, 30)),
  ph(body.slice(30, 36), 'رواه البخاري'),
  ph(body.slice(36, 38)),
  ph(outro.slice(0, 4)),
  ph(outro.slice(4, 7)),
  ph(outro.slice(7, 10)),
];
export const UTHMAN_SEC = 37.2;
const HIGHLIGHT = ['بئرًا', 'الجنّة', 'الجَنَّةُ»', 'عثمانُ', 'عثمان', 'رُومَةَ', 'العُسْرَةِ', 'للمسلمين', 'لله', 'يضيعُ'];
const XF = 0.5;

type Shot = {src: string; from: number; to: number; push: [number, number]; grade: string; xf?: number};
const xfOf = (s: Shot) => s.xf ?? XF;
const SHOTS: Shot[] = [
  {src: 'uthman/nar-intro.mp4', from: 0, to: 4.0, push: [1.04, 1.0], grade: 'contrast(1.04)'},
  {src: 'uthman/seg/dry.mp4', from: 4.0, to: 9.72, xf: 1.0, push: [1.0, 1.05], grade: 'contrast(1.08) saturate(0.95)'},
  {src: 'uthman/seg/well.mp4', from: 9.72, to: 15.68, push: [1.0, 1.06], grade: 'contrast(1.05)'},
  {src: 'uthman/seg/bucket.mp4', from: 15.68, to: 21.6, push: [1.0, 1.04], grade: 'contrast(1.05) saturate(1.05)'},
  {src: 'uthman/seg/camels.mp4', from: 21.6, to: OUTRO_AT, push: [1.0, 1.06], grade: 'contrast(1.06)'},
  {src: 'uthman/nar-outro.mp4', from: OUTRO_AT, to: UTHMAN_SEC, xf: 1.0, push: [1.0, 1.03], grade: 'contrast(1.04)'},
];

const ShotLayer: React.FC<{s: Shot; first: boolean; last: boolean}> = ({s, first, last}) => {
  const t = useTime() + s.from - (first ? 0 : xfOf(s));
  const p = interpolate(t, [s.from, s.to], [0, 1], {...CL, easing: ease});
  const scale = s.push[0] + (s.push[1] - s.push[0]) * p;
  const fadeIn = first ? smooth(t, 0, 0.5) : interpolate(t, [s.from - xfOf(s), s.from], [0, 1], CL);
  const fadeOut = last ? 1 - smooth(t, s.to - 1.2, s.to) : 1;
  return (
    <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
      <AbsoluteFill style={{transform: `scale(${scale})`, filter: s.grade}}>
        <OffthreadVideo src={staticFile(s.src)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const UthmanFilm: React.FC = () => {
  const t = useTime();
  return (
    <AbsoluteFill style={{backgroundColor: '#07060a'}}>
      <style>{cineFonts}</style>
      {SHOTS.map((s, i) => {
        const a = i === 0 ? 0 : s.from - xfOf(s);
        return (
          <Sequence key={s.src} from={Math.round(a * U_FPS)} durationInFrames={Math.round((s.to - a) * U_FPS)} layout="none">
            <ShotLayer s={s} first={i === 0} last={i === SHOTS.length - 1} />
          </Sequence>
        );
      })}
      {/* heat haze dust over the thirsty land */}
      <Mist opacity={smooth(t, 4.0, 5.0) * (1 - smooth(t, 9.4, 10.2)) * 0.45} color="230,200,160" y={1500} speed={20} seed="dust" />
      {/* warm light on the well as the hadith is spoken */}
      <GodRays opacity={smooth(t, 13.5, 15.0) * (1 - smooth(t, 15.5, 16.3)) * 0.35} cx={620} cy={200} color="255,220,160" />
      <CaptionShade strength={0.45} />
      <Vignette strength={0.5} />
      <Grain opacity={0.04} />
      <Sequence from={Math.round(BODY_AT * U_FPS)} durationInFrames={Math.round(5.5 * U_FPS)} layout="none">
        <CineTitle text="عثمان بن عفان وبئر رومة" until={5.5} />
      </Sequence>
      <KineticCaptions phrases={PHRASES} highlight={HIGHLIGHT} total={UTHMAN_SEC} />
      <Audio src={staticFile('uthman/intro.mp3')} />
      <Sequence from={Math.round(BODY_AT * U_FPS)} layout="none">
        <Audio src={staticFile('uthman/body.mp3')} />
      </Sequence>
      <Sequence from={Math.round(OUTRO_AT * U_FPS)} layout="none">
        <Audio src={staticFile('uthman/outro.mp3')} />
      </Sequence>
      <Audio src={staticFile('uthman/sfx.wav')} />
    </AbsoluteFill>
  );
};
