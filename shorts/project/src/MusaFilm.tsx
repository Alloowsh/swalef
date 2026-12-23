// Musa & the sea — cinematic film edition (30fps).
// Realistic AI-filmed plates (no people, no prophets) composited with the original narration,
// slow push-ins, soft cross-dissolves, per-scene colour grade, volumetric light and kinetic Arabic captions.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import words from './musa-words.json';
import {Bokeh, buildTimeline, CaptionShade, CineTitle, cineFonts, CL, ease, GodRays, Grain, KineticCaptions, Mist, smooth, useTime, Vignette} from './cine/common';

export const FILM_FPS = 30;
const TL = buildTimeline(words as never, [3, 4, 3, 2, 4, 4, 5, 7, 7, 4, 5], {3: 'سورة الشعراء ـ ٦١', 6: 'سورة الشعراء ـ ٦٢'}, 1.6);
export const MUSA_FILM_SEC = TL.total;
const HIGHLIGHT = ['البحر', 'فرعون', 'موسى', 'مهرب', 'طريق', 'بعصاك', 'فانشق', 'كالجبل', 'العظيم', 'سيهدين', 'ربي'];
const XF = 0.6; // cross-dissolve length (s)

type Shot = {src: string; from: number; to: number; push: [number, number]; drift?: [number, number]; grade: string};
// scene cuts follow the narration phrases
const SHOTS: Shot[] = [
  // "البحر من أمامهم" — dark open sea under heavy cloud
  {src: 'A', from: 0, to: 4.5, push: [1.0, 1.05], grade: 'brightness(0.92) contrast(1.08) saturate(0.85)'},
  // "وجيش فرعون من خلفهم … إنا لمدركون … لا مهرب" — clouds closing in, ember glow on the horizon
  {src: 'B', from: 4.5, to: 10.6, push: [1.06, 1.0], drift: [0, -30], grade: 'brightness(0.8) contrast(1.15) saturate(0.6) sepia(0.25)'},
  // "لكن موسى قال بثقة: كلا إن معي ربي سيهدين" — clouds part, moonlight breaks through
  {src: 'C', from: 10.6, to: 16.5, push: [1.0, 1.06], grade: 'brightness(1.0) contrast(1.06) saturate(0.95)'},
  // "فأوحى الله إليه أن اضرب بعصاك البحر" — the staff meets the water
  {src: 'D', from: 16.5, to: 20.0, push: [1.0, 1.04], grade: 'brightness(0.98) contrast(1.08) saturate(0.9)'},
  // "فانشق البحر وصار كل فرق كالطود العظيم" — towering walls of water
  {src: 'E', from: 20.0, to: 24.4, push: [1.0, 1.05], grade: 'brightness(1.02) contrast(1.1) saturate(1.0)'},
  // "حين تغلق كل الطرق … قلها: إن معي ربي سيهدين" — the light at the end of the path
  {src: 'F', from: 24.4, to: TL.total, push: [1.0, 1.08], grade: 'sepia(0.85) saturate(1.8) hue-rotate(-22deg) brightness(1.08) contrast(1.08)'},
];

const ShotLayer: React.FC<{s: Shot; first: boolean; last: boolean}> = ({s, first, last}) => {
  const t = useTime() + s.from; // absolute time
  const len = s.to - s.from + (last ? 0 : XF);
  const p = interpolate(t, [s.from, s.from + len], [0, 1], {...CL, easing: ease});
  const scale = s.push[0] + (s.push[1] - s.push[0]) * p;
  const ty = s.drift ? s.drift[0] + (s.drift[1] - s.drift[0]) * p : 0;
  const fadeIn = first ? smooth(t, 0, 0.8) : smooth(t, s.from, s.from + XF);
  const fadeOut = last ? 1 - smooth(t, s.to - 1.8, s.to) : 1;
  return (
    <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
      <AbsoluteFill style={{transform: `translateY(${ty}px) scale(${scale})`, filter: s.grade}}>
        <OffthreadVideo src={staticFile(`clips/seg/${s.src}.mp4`)} muted style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// warm horizon glow + drifting dust: the unseen army behind them (never shown)
const EmberHorizon: React.FC = () => {
  const t = useTime();
  const o = smooth(t, 4.6, 6.0) * (1 - smooth(t, 10.2, 11.0));
  if (o <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{opacity: o * (0.55 + 0.08 * Math.sin(t * 0.8)), background: 'radial-gradient(ellipse 90% 28% at 50% 100%, rgba(255,120,40,0.55), rgba(160,50,10,0.25) 45%, transparent 75%)', mixBlendMode: 'screen'}} />
      <Bokeh count={26} color="rgb(255,170,90)" opacity={o * 0.55} seed="emb" rise={26} drift={18} minR={2} maxR={9} yMin={1100} yMax={1920} />
      <Mist opacity={o * 0.5} color="140,110,90" y={1650} speed={22} seed="dust" />
    </>
  );
};

export const MusaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FILM_FPS;
  const PS = TL.PS;
  return (
    <AbsoluteFill style={{backgroundColor: '#03060a'}}>
      <style>{cineFonts}</style>
      {SHOTS.map((s, i) => {
        const startF = Math.round(s.from * FILM_FPS);
        const endF = Math.round((i === SHOTS.length - 1 ? s.to : s.to + XF) * FILM_FPS);
        return (
          <Sequence key={s.src} from={startF} durationInFrames={endF - startF} layout="none">
            <ShotLayer s={s} first={i === 0} last={i === SHOTS.length - 1} />
          </Sequence>
        );
      })}

      <EmberHorizon />
      {/* moonlight shafts as the clouds part */}
      <GodRays opacity={smooth(t, 12.5, 15.0) * (1 - smooth(t, 16.2, 17.0)) * 0.45} cx={560} cy={560} color="200,225,255" />
      {/* sea spray drifting across the parted walls */}
      <Mist opacity={smooth(t, 20.3, 21.5) * (1 - smooth(t, 24.2, 25.0)) * 0.55} color="190,215,235" y={1250} speed={30} seed="spray" />
      {/* the golden light of deliverance at the end */}
      <AbsoluteFill style={{opacity: smooth(t, 24.6, 27.0), background: 'radial-gradient(ellipse 80% 45% at 52% 18%, rgba(255,196,110,0.55), rgba(255,160,80,0.18) 55%, transparent 85%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{opacity: smooth(t, 24.6, 27.0) * 0.35, background: 'linear-gradient(rgba(255,190,110,0.5), rgba(120,70,30,0.25))', mixBlendMode: 'color'}} />
      <GodRays opacity={smooth(t, 25.0, 27.5) * 0.6} cx={560} cy={260} color="255,214,150" />
      <Bokeh count={18} color="rgb(255,225,170)" opacity={smooth(t, 25.5, 27.5) * 0.4} seed="end" rise={18} drift={12} minR={3} maxR={12} />

      <CaptionShade strength={0.42} />
      <Vignette strength={0.6} />
      <Grain opacity={0.05} />
      <Sequence durationInFrames={Math.round(PS(2) * FILM_FPS)} layout="none">
        <CineTitle text="قصة موسى عليه السلام" until={PS(2)} />
      </Sequence>
      <KineticCaptions phrases={TL.phrases} highlight={HIGHLIGHT} total={TL.total} />
      <Audio src={staticFile('musa.mp3')} />
      <Audio src={staticFile('sfx-film.wav')} />
    </AbsoluteFill>
  );
};
