import React from 'react';
import {Composition} from 'remotion';
import {Main, FPS, TOTAL_SEC} from './Main';
import {Ibrahim, IBRAHIM_SEC} from './Ibrahim';
import {Musa, MUSA_SEC} from './Musa';
import {MusaCine, MUSA_CINE_SEC} from './MusaCine';
import {UthmanFilm, UTHMAN_SEC, U_FPS} from './UthmanFilm';
import {YusufFilm, YUSUF_SEC, Y_FPS} from './YusufFilm';
import {SulaimanFilm, SULAIMAN_SEC, S_FPS} from './SulaimanFilm';
import {KahfFilm, KAHF_SEC, K_FPS} from './KahfFilm';
import {KahfToon, KT_SEC, KT_FPS} from './KahfToon';
import {GhadabSketch, G_SEC, G_FPS} from './GhadabSketch';
import {SaddamSketch, S_SEC as SD_SEC, S_FPS as SD_FPS} from './SaddamSketch';
import {MusaFilm, MUSA_FILM_SEC, FILM_FPS} from './MusaFilm';
export const Root: React.FC = () => (
  <>
    <Composition id="Yunus" component={Main} durationInFrames={Math.ceil(TOTAL_SEC * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Ibrahim" component={Ibrahim} durationInFrames={Math.ceil(IBRAHIM_SEC * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Musa" component={Musa} durationInFrames={Math.ceil(MUSA_SEC * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="MusaCine" component={MusaCine} durationInFrames={Math.round(MUSA_CINE_SEC * 60)} fps={60} width={1080} height={1920} />
    <Composition id="MusaFilm" component={MusaFilm} durationInFrames={Math.round(MUSA_FILM_SEC * FILM_FPS)} fps={FILM_FPS} width={1080} height={1920} />
    <Composition id="UthmanFilm" component={UthmanFilm} durationInFrames={Math.round(UTHMAN_SEC * U_FPS)} fps={U_FPS} width={1080} height={1920} />
    <Composition id="YusufFilm" component={YusufFilm} durationInFrames={Math.round(YUSUF_SEC * Y_FPS)} fps={Y_FPS} width={1080} height={1920} />
    <Composition id="SaddamSketch" component={SaddamSketch} durationInFrames={Math.round(SD_SEC * SD_FPS)} fps={SD_FPS} width={1080} height={1920} />
    <Composition id="GhadabSketch" component={GhadabSketch} durationInFrames={Math.round(G_SEC * G_FPS)} fps={G_FPS} width={1080} height={1920} />
    <Composition id="KahfToon" component={KahfToon} durationInFrames={Math.round(KT_SEC * KT_FPS)} fps={KT_FPS} width={1080} height={1920} />
    <Composition id="KahfFilm" component={KahfFilm} durationInFrames={Math.round(KAHF_SEC * K_FPS)} fps={K_FPS} width={1080} height={1920} />
    <Composition id="SulaimanFilm" component={SulaimanFilm} durationInFrames={Math.round(SULAIMAN_SEC * S_FPS)} fps={S_FPS} width={1080} height={1920} />
  </>
);
