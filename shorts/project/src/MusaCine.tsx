// Cinematic re-production of "Musa and the sea" (narration audio unchanged).
// One continuous 3D shot (real heightfield ocean) + 2D parallax VFX + kinetic Arabic captions.
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import words from './musa-words.json';
import {Bokeh, buildTimeline, CaptionShade, CineTitle, cineFonts, GodRays, Grain, KineticCaptions, Mist, smooth, useTime, Vignette} from './cine/common';

const TL = buildTimeline(words as never, [3, 4, 3, 2, 4, 4, 5, 7, 7, 4, 5], {3: 'سورة الشعراء ـ ٦١', 6: 'سورة الشعراء ـ ٦٢'}, 1.6);
export const MUSA_CINE_SEC = TL.total;
const {PS, PE} = TL;
const HIGHLIGHT = ['البحر', 'فرعون', 'موسى', 'مهرب', 'طريق', 'بعصاك', 'فانشق', 'كالجبل', 'العظيم', 'سيهدين', 'ربي'];

// ---------- story beats (seconds), all derived from the narration ----------
const T_STAFF_IN = PS(7) + 0.3; // "فأوحى الله إليه"
const T_TOUCH = 18.9; // just after "اضرب بعصاك"
const T_SPLIT0 = PS(8) - 0.4; // "فانشق البحر"
const T_SPLIT1 = PE(8) - 0.3; // "...كالجبل العظيم"

const beats = (t: number) => {
  const army = smooth(t, PS(1) - 0.2, PS(1) + 2.6) * (1 - 0.45 * smooth(t, PS(6), PE(6))) * (1 - smooth(t, T_SPLIT0, T_SPLIT1));
  const rough = 0.4 + 0.45 * smooth(t, PS(1), PS(4) + 1) - 0.6 * smooth(t, PS(6) - 0.2, PE(6) + 0.5);
  const calm = smooth(t, PS(6) - 0.3, PS(6) + 1.2) * (1 - smooth(t, T_SPLIT1, PS(10)));
  const k = smooth(t, T_SPLIT0, T_SPLIT1);
  const dawn = smooth(t, T_SPLIT0 + 1, PS(10) + 1.5);
  const staff = smooth(t, T_STAFF_IN, T_TOUCH) * (1 - smooth(t, T_SPLIT0 + 0.8, T_SPLIT0 + 2.2));
  return {army, rough: Math.max(0.12, rough), calm, k, dawn, staff};
};

// ---------- ocean heightfield ----------
const NX = 150;
const NZ = 210;
const xs = new Float32Array(NX + 1).map((_, i) => {
  const u = (i / NX) * 2 - 1;
  return Math.sign(u) * 34 * Math.pow(Math.abs(u), 1.7);
});
const zs = new Float32Array(NZ + 1).map((_, j) => 18 - 190 * Math.pow(j / NZ, 1.55));

const ss = (a: number, b: number, x: number) => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};

const height = (x: number, z: number, t: number, rough: number, k: number) => {
  const w1 = 0.3 * Math.sin(0.42 * (x * 0.3 + z) + 1.05 * t);
  const w2 = 0.17 * Math.sin(0.77 * (x * 0.8 - z * 0.6) + 1.5 * t);
  const w3 = 0.08 * Math.sin(1.9 * (x * 0.2 + z * 0.9) + 2.2 * t);
  const w4 = 0.04 * Math.sin(2.9 * (x - z * 0.3) + 2.9 * t);
  let h = rough * (w1 + w2 + w3) + w4 * 0.7;
  // gentle ring of ripples where the staff touches the water
  const dt = t - T_TOUCH;
  if (dt > 0 && dt < 6) {
    const d = Math.hypot(x, z + 6);
    const front = dt * 4.5;
    h += 0.22 * Math.exp(-dt * 0.55) * Math.exp(-((d - front) ** 2) / 2.2) * Math.cos((d - front) * 2.4);
  }
  if (k > 0) {
    const g = 2.4 * k + 0.2;
    const d = Math.abs(x) - g;
    const rise = ss(-0.15, 0.9, d);
    const wallH = 7.5 * k * Math.exp(-Math.max(0, d) / 11);
    const crest = 0.12 * k * Math.sin(z * 0.45 + t * 1.1) * rise * Math.exp(-Math.max(0, d) / 4);
    h = h * (1 - 0.6 * k) + rise * wallH + crest - (1 - rise) * 4.2 * k;
  }
  return h;
};

const deep = new THREE.Color('#0e3f5e');
const mid = new THREE.Color('#1f7a9c');
const glass = new THREE.Color('#4fb3cf');
const foam = new THREE.Color('#cfe9f2');

const Ocean: React.FC<{t: number; rough: number; k: number}> = ({t, rough, k}) => {
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array((NX + 1) * (NZ + 1) * 3);
    const col = new Float32Array((NX + 1) * (NZ + 1) * 3);
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i;
        const b = a + 1;
        const c = a + NX + 1;
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    return g;
  }, []);
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;
  const col = geom.getAttribute('color') as THREE.BufferAttribute;
  const tmp = new THREE.Color();
  for (let j = 0; j <= NZ; j++) {
    for (let i = 0; i <= NX; i++) {
      const n = j * (NX + 1) + i;
      const x = xs[i];
      const z = zs[j];
      const h = height(x, z, t, rough, k);
      pos.setXYZ(n, x, h, z);
      const wallTop = 7.5 * k;
      const foamF = k > 0.05 ? ss(0.82 * wallTop, wallTop, h) : ss(0.38, 0.75, h * rough);
      const wallMix = k > 0.05 ? ss(0.5, wallTop * 0.7, h) : 0;
      tmp.copy(deep).lerp(mid, Math.min(1, Math.max(0, h * 0.8 + 0.35)) * 0.7).lerp(glass, wallMix * 0.55).lerp(foam, foamF * 0.75);
      col.setXYZ(n, tmp.r, tmp.g, tmp.b);
    }
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  geom.computeVertexNormals();
  return (
    <mesh geometry={geom}>
      <meshStandardMaterial vertexColors roughness={0.38} metalness={0.05} />
    </mesh>
  );
};

// ---------- sky dome ----------
const skyVert = `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = `
uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunAmt; uniform vec3 moonDir; uniform float moonAmt;
varying vec3 vDir;
void main(){
  float y = clamp(vDir.y, -0.2, 1.0);
  vec3 c = mix(horizon, top, pow(smoothstep(-0.02, 0.55, y), 0.7));
  float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
  c += sunCol * (pow(s, 600.0) * 2.5 + pow(s, 24.0) * 0.55 + pow(s, 4.0) * 0.18) * sunAmt;
  float m = max(dot(normalize(vDir), normalize(moonDir)), 0.0);
  c += vec3(0.85,0.9,1.0) * (smoothstep(0.9993, 0.9996, m) * 1.2 + pow(m, 80.0) * 0.25) * moonAmt;
  gl_FragColor = vec4(c, 1.0);
}`;

const Sky: React.FC<{dawn: number}> = ({dawn}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: {value: new THREE.Color()},
          horizon: {value: new THREE.Color()},
          sunDir: {value: new THREE.Vector3(0, 0.03, -1)},
          sunCol: {value: new THREE.Color('#ffcf8a')},
          sunAmt: {value: 0},
          moonDir: {value: new THREE.Vector3(0.32, 0.36, -1)},
          moonAmt: {value: 1},
        },
      }),
    [],
  );
  (mat.uniforms.top.value as THREE.Color).set('#040914').lerp(new THREE.Color('#3a5d8f'), dawn);
  (mat.uniforms.horizon.value as THREE.Color).set('#13263d').lerp(new THREE.Color('#f2b77c'), dawn);
  (mat.uniforms.sunDir.value as THREE.Vector3).set(0, -0.06 + 0.12 * dawn, -1);
  mat.uniforms.sunAmt.value = dawn;
  mat.uniforms.moonAmt.value = 1 - dawn;
  return (
    <mesh material={mat}>
      <sphereGeometry args={[480, 48, 32]} />
    </mesh>
  );
};

const Stars: React.FC<{o: number}> = ({o}) => {
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) {
      const th = rnd() * Math.PI * 2;
      const y = 0.05 + rnd() * 0.95;
      const r = Math.sqrt(1 - y * y);
      p.push(Math.cos(th) * r * 460, y * 460, Math.sin(th) * r * 460);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geom}>
      <pointsMaterial size={2.2} sizeAttenuation={false} color="#dfe8ff" transparent opacity={0.75 * o} fog={false} depthWrite={false} />
    </points>
  );
};

// the staff: an object only, lowered slowly into the frame and touching the water
const Staff: React.FC<{a: number; t: number}> = ({a, t}) => {
  if (a <= 0.001) return null;
  const y = 14 - 10.2 * a;
  const glow = Math.max(0, Math.min(1, (t - T_TOUCH + 0.3) / 0.8)) * Math.max(0, 1 - (t - T_TOUCH - 1.5) / 2);
  return (
    <group position={[0.6, y, -6]} rotation={[0, 0, 0.07]}>
      <mesh>
        <cylinderGeometry args={[0.075, 0.1, 7.6, 16]} />
        <meshStandardMaterial color="#5a3a22" roughness={0.85} emissive="#ffb36a" emissiveIntensity={glow * 0.35} />
      </mesh>
      <mesh position={[0, 3.9, 0]}>
        <torusGeometry args={[0.22, 0.07, 10, 24, Math.PI]} />
        <meshStandardMaterial color="#5a3a22" roughness={0.85} />
      </mesh>
    </group>
  );
};

const Rig: React.FC<{t: number; k: number; dawn: number}> = ({t, k, dawn}) => {
  const {camera, scene} = useThree();
  const push = smooth(t, 0, PS(8));
  const enter = smooth(t, T_SPLIT0 + 1.2, TL.total);
  const z = 15 - 4.5 * push - 12 * enter;
  const y = 2.5 - 0.25 * push - 0.75 * enter;
  const sway = Math.sin(t * 0.21) * 0.12;
  camera.position.set(sway, y, z);
  camera.lookAt(sway * 0.4, 1.3 + 0.5 * k, -80);
  const fogC = new THREE.Color('#0a1626').lerp(new THREE.Color('#e7c49a'), dawn);
  if (!scene.fog) scene.fog = new THREE.Fog(fogC, 35, 175);
  (scene.fog as THREE.Fog).color.copy(fogC);
  return null;
};

const Scene3D: React.FC = () => {
  const t = useTime();
  const b = beats(t);
  return (
    <>
      <Rig t={t} k={b.k} dawn={b.dawn} />
      <Sky dawn={b.dawn} />
      <Stars o={1 - b.dawn} />
      <hemisphereLight args={[new THREE.Color('#2b4a70').lerp(new THREE.Color('#ffd7a8'), b.dawn), new THREE.Color('#05080c'), 0.95 + 0.3 * b.calm + 0.6 * b.dawn]} />
      <directionalLight position={[40, 45, -120]} color="#a9c2ea" intensity={2.4 * (1 - b.dawn) + 0.8 * b.calm} />
      <directionalLight position={[0, 6, 60]} color="#ff7a2e" intensity={3.2 * b.army} />
      <directionalLight position={[0, 10, -200]} color="#ffc98c" intensity={3.2 * b.dawn} />
      <Ocean t={t} rough={b.rough} k={b.k} />
      <mesh position={[0, -2.15, -70]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 190]} />
        <meshStandardMaterial color="#a88d62" roughness={0.92} />
      </mesh>
      <Staff a={b.staff} t={t} />
    </>
  );
};

export const MusaCine: React.FC = () => {
  const {width, height: H} = useVideoConfig();
  const t = useTime();
  const b = beats(t);
  return (
    <AbsoluteFill style={{background: '#02060c'}}>
      <style>{cineFonts}</style>
      <ThreeCanvas
        width={width}
        height={H}
        camera={{fov: 52, near: 0.1, far: 1200, position: [0, 2.5, 15]}}
        gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.25, outputColorSpace: THREE.SRGBColorSpace}}
      >
        <Scene3D />
      </ThreeCanvas>
      {/* warm torchlight of the army behind (felt, not shown) */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 45% at 50% 100%, rgba(255,120,40,0.55), transparent 70%)', opacity: b.army}} />
      {/* parallax VFX layers */}
      <Mist opacity={0.32 + 0.25 * b.dawn} color={b.dawn > 0.5 ? '255,226,190' : '150,175,205'} y={880} speed={10} seed="hz" />
      <GodRays opacity={0.6 * b.dawn} cx={540} cy={830} />
      <Bokeh count={34} color="#ffb05a" opacity={0.85 * b.army} seed="emb" rise={45} drift={14} minR={3} maxR={18} yMin={1150} yMax={1920} />
      <Bokeh count={22} color="#e6f6ff" opacity={0.5 * b.k * (1 - b.dawn * 0.6)} seed="spray" rise={-12} drift={20} minR={6} maxR={30} yMin={700} yMax={1500} />
      <Bokeh count={16} color="#fff1d0" opacity={0.45 * b.dawn} seed="dust" rise={8} drift={18} minR={4} maxR={14} yMin={600} yMax={1700} />
      <CaptionShade strength={0.42} />
      <Vignette strength={0.6} />
      <Grain opacity={0.05} />
      <Sequence from={0} durationInFrames={Math.round(PS(2) * 60)}>
        <CineTitle text="قصة موسى عليه السلام" until={PS(2)} />
      </Sequence>
      <KineticCaptions phrases={TL.phrases} highlight={HIGHLIGHT} total={TL.total} />
      <Audio src={staticFile('musa.mp3')} />
    </AbsoluteFill>
  );
};
