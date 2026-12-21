import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Canvas } from '@react-three/fiber';
import { Bounds, Center, Environment, Lightformer, OrbitControls, useBounds, useProgress } from '@react-three/drei';
import { LoaderCircle, Maximize2, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Product } from '../../types';
import { FurnitureModel } from './Model';
import { ViewerErrorBoundary } from './ViewerErrorBoundary';

function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(onReady);
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [onReady]);
  return null;
}

function ResetController({ resetKey }: { resetKey: number }) {
  const bounds = useBounds();
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    bounds.refresh().clip().fit();
  }, [resetKey, bounds]);
  return null;
}

type SurfaceProps = {
  product: Product;
  colorId?: string;
  materialId?: string;
  fullscreen?: boolean;
  onEnterFullscreen?: () => void;
  onExitFullscreen?: () => void;
  closeButtonRef?: RefObject<HTMLButtonElement | null>;
};

function ViewerSurface({ product, colorId, materialId, fullscreen = false, onEnterFullscreen, onExitFullscreen, closeButtonRef }: SurfaceProps) {
  const { t, pick } = useLanguage();
  const [resetKey, setResetKey] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const { active, progress } = useProgress();

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const retry = useCallback(() => {
    setFailed(false);
    setReady(false);
    setRetryKey((value) => value + 1);
  }, []);

  const dpr = useMemo<[number, number]>(() => {
    const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    return coarse ? [1, 1.5] : [1, 1.8];
  }, []);

  const loading = !failed && (!ready || active);
  const name = pick(product.name);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#efebe3]"
      role="img"
      aria-label={`${name} — ${t('product.modelTag')}`}
    >
      {!failed && (
        <ViewerErrorBoundary resetKey={`${product.id}-${retryKey}`} fallback={null} onError={onError}>
          <Canvas
            key={`${product.id}-${retryKey}`}
            shadows
            dpr={dpr}
            camera={{ position: [3.4, 2.2, 4.8], fov: 32, near: 0.05, far: 60 }}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.toneMappingExposure = 1.04;
            }}
          >
            <color attach="background" args={['#efebe3']} />
            <hemisphereLight args={['#fff8ee', '#b5a38f', 0.6]} />
            <directionalLight
              position={[3.6, 5.6, 4.2]}
              intensity={2.5}
              color="#fff1dd"
              castShadow
              shadow-mapSize={[1024, 1024]}
              shadow-bias={-0.0004}
              shadow-normalBias={0.02}
              shadow-radius={5}
              shadow-camera-near={0.1}
              shadow-camera-far={22}
              shadow-camera-left={-5}
              shadow-camera-right={5}
              shadow-camera-top={5}
              shadow-camera-bottom={-4}
            />
            <directionalLight position={[-4, 2.6, -3]} intensity={0.55} color="#ffe8d2" />

            <Environment resolution={128} frames={1}>
              <Lightformer form="rect" intensity={2.4} color="#fff4e4" position={[3, 4, 3]} scale={[4, 4, 1]} />
              <Lightformer form="rect" intensity={1.2} color="#f0dcc6" position={[-4, 2, 1]} rotation-y={Math.PI / 2} scale={[3, 4, 1]} />
              <Lightformer form="ring" intensity={1} color="#ffffff" position={[0, 5, -2]} scale={2.2} />
            </Environment>

            {product.model && (
              <Bounds fit clip observe margin={1.24} maxDuration={0.8}>
                <Center>
                  <FurnitureModel url={product.model} product={product} colorId={colorId} materialId={materialId} />
                </Center>
                <ResetController resetKey={resetKey} />
                <SceneReady onReady={onReady} />
              </Bounds>
            )}

            <OrbitControls
              makeDefault
              enablePan={false}
              enableDamping
              dampingFactor={0.075}
              rotateSpeed={0.65}
              zoomSpeed={0.7}
              minDistance={0.8}
              maxDistance={14}
              minPolarAngle={0.2}
              maxPolarAngle={Math.PI / 2 + 0.08}
              touches={{ ONE: 0, TWO: 2 }}
            />
          </Canvas>
        </ViewerErrorBoundary>
      )}

      {loading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#efebe3]" role="status" aria-live="polite">
          <LoaderCircle size={26} strokeWidth={1.3} className="spin-slow text-taupe" />
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-charcoal/55">{t('product.loading3d')}</p>
          <div className="h-px w-36 overflow-hidden bg-charcoal/10">
            <div className="h-full bg-taupe transition-[width] duration-300" style={{ width: `${Math.max(10, Math.round(progress))}%` }} />
          </div>
        </div>
      )}

      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-center">
          <img src={product.image} alt={pick(product.imageAlt)} className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-ivory via-ivory/70 to-ivory/25" />
          <div className="relative z-10 max-w-sm px-6">
            <p className="display-sm">{t('product.error3dTitle')}</p>
            <p className="mt-2 text-[0.84rem] leading-relaxed text-charcoal/60">{t('product.error3dBody')}</p>
            <button type="button" onClick={retry} className="btn btn-outline-dark btn-sm mt-6">
              {t('product.retry')}
            </button>
          </div>
        </div>
      )}

      {!failed && (
        <div className="absolute end-3 top-3 z-20 flex gap-2">
          <button
            type="button"
            onClick={() => setResetKey((value) => value + 1)}
            aria-label={t('product.resetView')}
            title={t('product.resetView')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/10 bg-ivory/80 text-charcoal backdrop-blur transition-colors duration-300 hover:bg-ivory"
          >
            <RotateCcw size={15} strokeWidth={1.5} />
          </button>
          {fullscreen ? (
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onExitFullscreen}
              aria-label={t('product.exitFullscreen')}
              title={t('product.exitFullscreen')}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/10 bg-ivory/80 text-charcoal backdrop-blur transition-colors duration-300 hover:bg-ivory"
            >
              <X size={17} strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onEnterFullscreen}
              aria-label={t('product.fullscreen')}
              title={t('product.fullscreen')}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/10 bg-ivory/80 text-charcoal backdrop-blur transition-colors duration-300 hover:bg-ivory"
            >
              <Maximize2 size={15} strokeWidth={1.5} />
            </button>
          )}
        </div>
      )}

      {!failed && !loading && (
        <p className="pointer-events-none absolute inset-x-4 bottom-3 z-10 text-center text-[0.64rem] font-medium tracking-[0.06em] text-charcoal/50">
          {t('product.dragHint')}
        </p>
      )}
    </div>
  );
}

/**
 * Isolated 3D product viewer. It only renders when a real GLB is present in
 * the product data. Includes lazy model loading, finish switching, reset,
 * fullscreen, touch orbit controls and a photo fallback on failure.
 */
export function ProductViewer({ product, colorId, materialId }: { product: Product; colorId?: string; materialId?: string }) {
  const { t, pick } = useLanguage();
  const [fullscreen, setFullscreen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 120);
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setFullscreen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreen]);

  if (!product.model) return null;

  return (
    <>
      <ViewerSurface
        key={`inline-${product.id}`}
        product={product}
        colorId={colorId}
        materialId={materialId}
        onEnterFullscreen={() => setFullscreen(true)}
      />
      {fullscreen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${pick(product.name)} — ${t('product.modelTag')}`}
            className="fixed inset-0 z-[130] bg-[#efebe3] page-enter"
          >
            <ViewerSurface
              key={`fullscreen-${product.id}`}
              product={product}
              colorId={colorId}
              materialId={materialId}
              fullscreen
              onExitFullscreen={() => setFullscreen(false)}
              closeButtonRef={closeButtonRef}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
