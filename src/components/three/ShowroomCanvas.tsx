import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  RoundedBox,
  useProgress,
} from '@react-three/drei';
import { LoaderCircle } from 'lucide-react';
import * as THREE from 'three';
import { productById, products } from '../../data/products';
import { SHOWROOM_IDS } from '../../data/showroom';
import { useLanguage } from '../../i18n/LanguageContext';
import { cx } from '../../lib/format';
import type { Product } from '../../types';
import { FurnitureModel } from './Model';

const LANDSCAPE_HOME = {
  position: new THREE.Vector3(4.55, 2.7, 6.65),
  target: new THREE.Vector3(0.25, 1.05, -1.35),
};
const PORTRAIT_HOME = {
  position: new THREE.Vector3(4.7, 3.0, 10.3),
  target: new THREE.Vector3(-0.8, 1.0, -1.4),
};

/* ------------------------------------------------------------------ */
/* Procedural oak floor texture                                        */
/* ------------------------------------------------------------------ */
function makeWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  let seed = 1837;
  const random = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const rows = 8;
  const rowHeight = canvas.height / rows;
  const palette = ['#b89672', '#af8b66', '#b4906a', '#aa855f', '#bc9a76', '#b18e69'];

  for (let row = 0; row < rows; row++) {
    const y = row * rowHeight;
    ctx.fillStyle = palette[row % palette.length];
    ctx.fillRect(0, y, canvas.width, rowHeight);

    // Soft tonal variation within each plank
    const gradient = ctx.createLinearGradient(0, y, canvas.width, y + rowHeight);
    gradient.addColorStop(0, `rgba(255,236,208,${0.04 + random() * 0.05})`);
    gradient.addColorStop(0.5, 'rgba(80,52,28,0.02)');
    gradient.addColorStop(1, `rgba(60,38,18,${0.05 + random() * 0.06})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, canvas.width, rowHeight);

    // Oak grain lines
    for (let i = 0; i < 90; i++) {
      const gy = y + random() * rowHeight;
      const alpha = 0.025 + random() * 0.055;
      ctx.strokeStyle = random() > 0.45 ? `rgba(72,46,24,${alpha})` : `rgba(244,222,190,${alpha})`;
      ctx.lineWidth = 0.6 + random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const amp = 1.5 + random() * 4;
      const cycles = 2 + random() * 3;
      for (let x = 0; x <= canvas.width; x += 32) {
        ctx.lineTo(x, gy + Math.sin((x / canvas.width) * Math.PI * 2 * cycles + random()) * amp);
      }
      ctx.stroke();
    }

    // Plank end joints
    const joints = 1 + Math.floor(random() * 2);
    for (let j = 0; j < joints; j++) {
      const jx = (0.2 + 0.6 * random()) * canvas.width;
      ctx.strokeStyle = 'rgba(68,45,26,0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(jx, y);
      ctx.lineTo(jx, y + rowHeight);
      ctx.stroke();
    }

    // Seam between planks
    ctx.strokeStyle = 'rgba(67,45,27,0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.4, 4.1);
  texture.anisotropy = 8;
  return texture;
}

/* ------------------------------------------------------------------ */
/* Room shell and architecture                                         */
/* ------------------------------------------------------------------ */
function Room({ woodTexture }: { woodTexture: THREE.Texture }) {
  const mats = useMemo(
    () => ({
      plaster: new THREE.MeshStandardMaterial({ color: '#e9e2d7', roughness: 0.96 }),
      ceiling: new THREE.MeshStandardMaterial({ color: '#f2ede5', roughness: 0.97, side: THREE.DoubleSide }),
      floor: new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.58, metalness: 0 }),
      rug: new THREE.MeshStandardMaterial({ color: '#d6ccbd', roughness: 1 }),
      rugInner: new THREE.MeshStandardMaterial({ color: '#e3dbce', roughness: 1 }),
      oak: new THREE.MeshStandardMaterial({ color: '#a17a56', roughness: 0.62 }),
      walnut: new THREE.MeshStandardMaterial({ color: '#6c4b34', roughness: 0.56 }),
      darkWood: new THREE.MeshStandardMaterial({ color: '#3c3027', roughness: 0.7 }),
      frame: new THREE.MeshStandardMaterial({ color: '#3b3631', roughness: 0.42, metalness: 0.55 }),
      curtain: new THREE.MeshStandardMaterial({ color: '#f4eee2', roughness: 1, transparent: true, opacity: 0.62, side: THREE.DoubleSide }),
      windowLight: new THREE.MeshStandardMaterial({
        color: '#fff7e8',
        emissive: new THREE.Color('#f9e6c8'),
        emissiveIntensity: 1.45,
        roughness: 0.25,
      }),
      canvas: new THREE.MeshStandardMaterial({ color: '#e9e1d4', roughness: 0.95 }),
      artClay: new THREE.MeshStandardMaterial({ color: '#b39474', roughness: 0.9 }),
      artWood: new THREE.MeshStandardMaterial({ color: '#cdbfae', roughness: 0.86 }),
      terracotta: new THREE.MeshStandardMaterial({ color: '#b48a6c', roughness: 0.9 }),
      leaf: new THREE.MeshStandardMaterial({ color: '#68705b', roughness: 0.92 }),
      stem: new THREE.MeshStandardMaterial({ color: '#756148', roughness: 0.9 }),
      bookLight: new THREE.MeshStandardMaterial({ color: '#d5cbbc', roughness: 0.9 }),
      bookDark: new THREE.MeshStandardMaterial({ color: '#57514a', roughness: 0.9 }),
    }),
    [woodTexture],
  );

  const slats = useMemo(() => Array.from({ length: 31 }, (_, i) => 2.08 + i * 0.089), []);
  const cabinetSlats = useMemo(() => Array.from({ length: 28 }, (_, i) => 2.19 + i * 0.079), []);
  const leaves = useMemo(
    () => [
      { p: [-4.2, 1.82, -3.95], r: [0.2, 0.4, 0.35], s: [0.42, 0.06, 0.17] },
      { p: [-4.55, 1.95, -3.8], r: [-0.15, -0.5, 0.55], s: [0.38, 0.055, 0.16] },
      { p: [-4.35, 2.2, -4.05], r: [0.25, 0.2, -0.45], s: [0.36, 0.055, 0.15] },
      { p: [-4.05, 1.65, -4.12], r: [0.35, 0.9, 0.7], s: [0.34, 0.05, 0.14] },
      { p: [-4.58, 1.6, -4.15], r: [-0.25, -0.3, 0.85], s: [0.3, 0.05, 0.13] },
      { p: [-4.3, 2.42, -3.92], r: [0.05, 0.6, 0.2], s: [0.28, 0.045, 0.12] },
      { p: [-4.62, 2.22, -4.0], r: [0.15, -0.9, 0.6], s: [0.3, 0.045, 0.12] },
    ],
    [],
  );

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3.4]} receiveShadow material={mats.floor}>
        <planeGeometry args={[10.4, 16.0]} />
      </mesh>

      {/* Back wall and right wall */}
      <mesh position={[0, 1.8, -4.62]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[10.4, 3.6, 0.16]} />
      </mesh>
      <mesh position={[5.12, 1.8, -0.1]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[0.16, 3.6, 9.2]} />
      </mesh>

      {/* Left wall built around a floor-to-ceiling window */}
      <mesh position={[-5.12, 0.09, -0.1]} material={mats.plaster}>
        <boxGeometry args={[0.16, 0.18, 9.2]} />
      </mesh>
      <mesh position={[-5.12, 3.36, -0.1]} material={mats.plaster}>
        <boxGeometry args={[0.16, 0.48, 9.2]} />
      </mesh>
      <mesh position={[-5.12, 1.68, -3.62]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[0.16, 3.0, 2.0]} />
      </mesh>
      <mesh position={[-5.12, 1.68, 2.96]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[0.16, 3.0, 3.12]} />
      </mesh>

      {/* Window glass, frame and mullions */}
      <mesh position={[-5.045, 1.65, -0.6]} rotation={[0, Math.PI / 2, 0]} material={mats.windowLight}>
        <planeGeometry args={[4.0, 3.0]} />
      </mesh>
      {[-2.62, -1.27, 0.07, 1.42].map((z) => (
        <mesh key={z} position={[-4.99, 1.65, z]} castShadow material={mats.frame}>
          <boxGeometry args={[0.075, 3.06, 0.07]} />
        </mesh>
      ))}
      {[0.13, 3.17].map((y) => (
        <mesh key={y} position={[-4.99, y, -0.6]} castShadow material={mats.frame}>
          <boxGeometry args={[0.075, 0.07, 4.12]} />
        </mesh>
      ))}
      <mesh position={[-4.97, 0.15, -0.6]} material={mats.oak}>
        <boxGeometry args={[0.24, 0.045, 4.18]} />
      </mesh>

      {/* Sheer linen curtains */}
      <mesh position={[-4.86, 1.66, -2.22]} rotation={[0, Math.PI / 2, 0]} material={mats.curtain}>
        <planeGeometry args={[0.7, 3.3]} />
      </mesh>
      <mesh position={[-4.84, 1.66, 1.02]} rotation={[0, Math.PI / 2, 0]} material={mats.curtain}>
        <planeGeometry args={[0.78, 3.3]} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 3.6, 4.95]} rotation={[Math.PI / 2, 0, 0]} material={mats.ceiling}>
        <planeGeometry args={[10.3, 19.6]} />
      </mesh>

      {/* Rug */}
      <mesh position={[0, 0.011, -0.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.rug}>
        <planeGeometry args={[7.5, 5.0]} />
      </mesh>
      <mesh position={[0, 0.014, -0.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.rugInner}>
        <planeGeometry args={[6.95, 4.46]} />
      </mesh>

      {/* Triptych plaster artwork above the sofa */}
      <group position={[0, 2.54, -4.51]}>
        <mesh material={mats.walnut} castShadow>
          <boxGeometry args={[2.38, 1.3, 0.05]} />
        </mesh>
        <mesh position={[0, 0, 0.033]} material={mats.canvas}>
          <boxGeometry args={[2.26, 1.18, 0.02]} />
        </mesh>
        <mesh position={[0.38, 0.06, 0.052]} rotation={[Math.PI / 2, 0, 0]} material={mats.artClay}>
          <cylinderGeometry args={[0.3, 0.3, 0.025, 48]} />
        </mesh>
        <mesh position={[-0.48, -0.05, 0.052]} material={mats.artWood}>
          <boxGeometry args={[0.82, 0.5, 0.025]} />
        </mesh>
        <mesh position={[-0.1, 0.3, 0.05]} material={mats.artClay}>
          <boxGeometry args={[0.32, 0.03, 0.02]} />
        </mesh>
      </group>

      {/* Walnut slat wall */}
      <mesh position={[3.38, 1.68, -4.52]} material={mats.darkWood}>
        <boxGeometry args={[3.0, 3.28, 0.05]} />
      </mesh>
      {slats.map((x) => (
        <mesh key={x} position={[x, 1.68, -4.46]} castShadow material={mats.walnut}>
          <boxGeometry args={[0.05, 3.28, 0.07]} />
        </mesh>
      ))}

      {/* Walnut sideboard with fluted doors */}
      <group position={[3.24, 0, -4.25]}>
        <RoundedBox args={[2.32, 0.6, 0.46]} radius={0.025} smoothness={3} position={[0, 0.5, 0]} castShadow receiveShadow material={mats.walnut} />
        <mesh position={[0, 0.825, 0]} castShadow receiveShadow material={mats.walnut}>
          <boxGeometry args={[2.4, 0.045, 0.5]} />
        </mesh>
        {[-1.04, 0, 1.04].map((x) => (
          <mesh key={x} position={[x, 0.1, 0.1]} castShadow material={mats.darkWood}>
            <boxGeometry args={[0.05, 0.2, 0.05]} />
          </mesh>
        ))}
        {[-1.04, 0, 1.04].map((x) => (
          <mesh key={`b-${x}`} position={[x, 0.1, -0.18]} castShadow material={mats.darkWood}>
            <boxGeometry args={[0.05, 0.2, 0.05]} />
          </mesh>
        ))}
        {cabinetSlats.map((x) => (
          <mesh key={x} position={[x - 3.24, 0.5, 0.245]} material={mats.oak}>
            <boxGeometry args={[0.036, 0.52, 0.025]} />
          </mesh>
        ))}
        {/* Quiet styling objects */}
        <mesh position={[-0.72, 0.925, 0.02]} rotation={[0, 0.18, 0]} castShadow material={mats.bookDark}>
          <boxGeometry args={[0.3, 0.035, 0.2]} />
        </mesh>
        <mesh position={[-0.72, 0.955, 0.02]} rotation={[0, 0.05, 0]} castShadow material={mats.bookLight}>
          <boxGeometry args={[0.26, 0.03, 0.18]} />
        </mesh>
        <mesh position={[0.55, 0.94, 0.02]} castShadow material={mats.terracotta}>
          <sphereGeometry args={[0.085, 24, 18]} />
        </mesh>
        <mesh position={[0.75, 0.89, 0.04]} castShadow material={mats.artClay}>
          <cylinderGeometry args={[0.05, 0.075, 0.12, 24]} />
        </mesh>
      </group>

      {/* Corner plant with olive leaves */}
      <group>
        <mesh position={[-4.46, 0.2, -3.95]} castShadow receiveShadow material={mats.terracotta}>
          <cylinderGeometry args={[0.21, 0.16, 0.4, 28]} />
        </mesh>
        <mesh position={[-4.45, 1.15, -3.98]} rotation={[0.06, 0, -0.05]} castShadow material={mats.stem}>
          <cylinderGeometry args={[0.018, 0.028, 1.55, 10]} />
        </mesh>
        {leaves.map((leaf, i) => (
          <mesh
            key={i}
            position={leaf.p as [number, number, number]}
            rotation={leaf.r as [number, number, number]}
            scale={leaf.s as [number, number, number]}
            castShadow
            material={mats.leaf}
          >
            <sphereGeometry args={[1, 16, 10]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lighting                                                            */
/* ------------------------------------------------------------------ */
function ShowroomLighting({ lowPower }: { lowPower: boolean }) {
  const shadowSize = lowPower ? 1024 : 2048;
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const { scene } = useThree();

  useEffect(() => {
    const light = sunRef.current;
    if (!light) return;
    light.target.position.set(1.2, 0.1, -1.7);
    scene.add(light.target);
    return () => {
      scene.remove(light.target);
    };
  }, [scene]);

  return (
    <>
      <hemisphereLight args={['#fff4e4', '#84705c', 0.62]} />
      <ambientLight intensity={0.24} color="#fff7ee" />
      <directionalLight
        ref={sunRef}
        position={[-3.9, 3.25, 1.9]}
        intensity={2.9}
        color="#ffe4bf"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.028}
        shadow-radius={4}
        shadow-camera-near={0.5}
        shadow-camera-far={18}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-4}
      />
      <directionalLight position={[4.6, 3.2, 6.2]} intensity={0.55} color="#fff2e3" />
      <pointLight position={[-0.55, 2.34, 0.05]} intensity={7.5} distance={5.8} decay={2} color="#ffd6a2" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#fff1dd" position={[-4, 3, 2]} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#f0ddc8" position={[4, 3, 3]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#fff7ee" position={[0, 5, -2]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Camera direction                                                    */
/* ------------------------------------------------------------------ */
type Goal = { position: THREE.Vector3; target: THREE.Vector3 };

function CameraRig({
  selectedId,
  resetNonce,
  controlsRef,
}: {
  selectedId: string | null;
  resetNonce: number;
  controlsRef: RefObject<any>;
}) {
  const goalRef = useRef<Goal | null>(null);
  const aspect = useThree((state) => state.size.width / Math.max(1, state.size.height));
  const portrait = aspect < 0.8;

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.copy(LANDSCAPE_HOME.target);
    controls.update();
    const cancel = () => {
      goalRef.current = null;
    };
    controls.addEventListener('start', cancel);
    return () => controls.removeEventListener('start', cancel);
  }, [controlsRef]);

  useEffect(() => {
    const home = portrait ? PORTRAIT_HOME : LANDSCAPE_HOME;
    if (selectedId) {
      const focus = productById(selectedId)?.showroom;
      if (focus) {
        const target = new THREE.Vector3(...focus.target);
        const position = new THREE.Vector3(...focus.camera);
        if (portrait) {
          position.sub(target).multiplyScalar(1.3).add(target);
        }
        goalRef.current = { position, target };
        return;
      }
    }
    goalRef.current = { position: home.position.clone(), target: home.target.clone() };
  }, [selectedId, resetNonce, portrait]);

  useFrame(({ camera }, delta) => {
    const controls = controlsRef.current;
    const goal = goalRef.current;
    if (!controls || !goal) return;
    const step = 1 - Math.exp(-3.1 * Math.min(delta, 0.05));
    camera.position.lerp(goal.position, step);
    controls.target.lerp(goal.target, step);
    controls.update();
    if (camera.position.distanceTo(goal.position) < 0.025 && controls.target.distanceTo(goal.target) < 0.025) {
      goalRef.current = null;
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Clickable furniture + hotspots                                      */
/* ------------------------------------------------------------------ */
function ClickablePiece({
  product,
  rotationY = 0,
  position,
  scale = 1,
  selected,
  onSelect,
}: {
  product: Product;
  rotationY?: number;
  position: [number, number, number];
  scale?: number;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const { t, pick } = useLanguage();
  if (!product.model || !product.showroom) return null;

  return (
    <>
      <group
        position={position}
        rotation={[0, rotationY, 0]}
        scale={scale}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(product.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <FurnitureModel
          url={product.model}
          product={product}
          colorId={product.customize?.defaultColor}
          materialId={product.customize?.defaultMaterial}
        />
      </group>

      <Html position={product.showroom.position} center zIndexRange={[18, 0]} style={{ pointerEvents: 'auto' }}>
        <button
          type="button"
          aria-label={t('showroom.hotspot', { name: pick(product.name) })}
          aria-pressed={selected}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(product.id);
          }}
          className={cx('hotspot-btn', selected && 'is-active')}
        >
          {String(SHOWROOM_IDS.indexOf(product.id as (typeof SHOWROOM_IDS)[number]) + 1).padStart(2, '0')}
        </button>
      </Html>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */
function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(onReady);
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [onReady]);
  return null;
}

type SceneProps = {
  selectedId: string | null;
  onSelect: (id: string) => void;
  resetNonce: number;
  lowPower: boolean;
  onReady: () => void;
};

function ShowroomScene({ selectedId, onSelect, resetNonce, lowPower, onReady }: SceneProps) {
  const woodTexture = useMemo(() => makeWoodTexture(), []);
  const controlsRef = useRef<any>(null);

  const pieces = useMemo(() => {
    const byId = new Map(products.map((product) => [product.id, product]));
    return SHOWROOM_IDS.map((id) => byId.get(id)).filter((product): product is Product => !!product);
  }, []);

  useEffect(() => {
    return () => {
      woodTexture.dispose();
      document.body.style.cursor = 'auto';
    };
  }, [woodTexture]);

  const sora = pieces.find((p) => p.id === 'sora-lounge-chair');
  const milo = pieces.find((p) => p.id === 'milo-coffee-table');
  const lune = pieces.find((p) => p.id === 'lune-pendant-light');
  const ari = pieces.find((p) => p.id === 'ari-ceramic-vase');
  const atlas = pieces.find((p) => p.id === 'atlas-modular-sofa');

  return (
    <>
      <color attach="background" args={['#ddd5c9']} />
      <fog attach="fog" args={['#ddd5c9', 18, 42]} />
      <ShowroomLighting lowPower={lowPower} />
      <Room woodTexture={woodTexture} />

      {atlas && (
        <ClickablePiece product={atlas} position={[0.2, 0, -3.1]} selected={selectedId === atlas.id} onSelect={onSelect} />
      )}
      {sora && (
        <ClickablePiece product={sora} position={[-2.72, 0, -0.9]} rotationY={0.72} selected={selectedId === sora.id} onSelect={onSelect} />
      )}
      {milo && (
        <ClickablePiece product={milo} position={[-0.6, 0, 0.05]} rotationY={0.15} selected={selectedId === milo.id} onSelect={onSelect} />
      )}
      {lune && (
        <ClickablePiece product={lune} position={[-0.55, 3.58, 0.05]} selected={selectedId === lune.id} onSelect={onSelect} />
      )}
      {ari && (
        <ClickablePiece product={ari} position={[-0.36, 0.365, 0.09]} rotationY={0.4} scale={0.95} selected={selectedId === ari.id} onSelect={onSelect} />
      )}

      {/* Styling books on the coffee table */}
      <group position={[-0.84, 0.365, 0.05]}>
        <mesh position={[0.02, 0.018, 0.02]} rotation={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 0.03, 0.18]} />
          <meshStandardMaterial color="#d6ccbd" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.045, 0.015]} rotation={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.21, 0.026, 0.155]} />
          <meshStandardMaterial color="#554f48" roughness={0.9} />
        </mesh>
      </group>

      <CameraRig selectedId={selectedId} resetNonce={resetNonce} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.065}
        rotateSpeed={0.5}
        zoomSpeed={0.62}
        minDistance={1.7}
        maxDistance={14.2}
        minPolarAngle={0.82}
        maxPolarAngle={1.52}
        minAzimuthAngle={-0.78}
        maxAzimuthAngle={0.78}
        touches={{ ONE: 0, TWO: 2 }}
      />
      <ReadySignal onReady={onReady} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Public canvas wrapper                                               */
/* ------------------------------------------------------------------ */
export default function ShowroomCanvas({
  selectedId,
  onSelect,
  resetNonce,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  resetNonce: number;
}) {
  const { t } = useLanguage();
  const [ready, setReady] = useState(false);
  const { active, progress } = useProgress();
  const onReady = useCallback(() => setReady(true), []);

  const lowPower = useMemo(
    () => typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768),
    [],
  );
  const dpr = useMemo<[number, number]>(() => (lowPower ? [1, 1.45] : [1, 1.75]), [lowPower]);

  const loading = !ready || active;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#ddd5c9]">
      <Canvas
        shadows
        dpr={dpr}
        camera={{ position: [4.55, 2.7, 6.65], fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.02;
        }}
      >
        <Suspense fallback={null}>
          <ShowroomScene selectedId={selectedId} onSelect={onSelect} resetNonce={resetNonce} lowPower={lowPower} onReady={onReady} />
        </Suspense>
      </Canvas>

      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-[#e7e1d7]" role="status" aria-live="polite">
          <LoaderCircle size={28} strokeWidth={1.2} className="spin-slow text-taupe" />
          <div className="text-center">
            <p className="display-sm text-[1.7rem] text-charcoal">{t('showroom.loading')}</p>
            <p className="mt-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-charcoal/45">{t('showroom.loadingHint')}</p>
          </div>
          <div className="h-px w-44 overflow-hidden bg-charcoal/10">
            <div className="h-full bg-taupe transition-[width] duration-500" style={{ width: `${Math.max(8, Math.round(progress))}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
