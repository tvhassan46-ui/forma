import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { ArrowUpRight, LoaderCircle, Plus, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/ui/Reveal';
import { ViewerErrorBoundary } from '../components/three/ViewerErrorBoundary';
import { useCart } from '../context/CartContext';
import { productById } from '../data/products';
import { SHOWROOM_IDS } from '../data/showroom';
import { useLanguage } from '../i18n/LanguageContext';
import { formatPrice } from '../lib/format';
import type { Product } from '../types';

const ShowroomCanvas = lazy(() => import('../components/three/ShowroomCanvas'));

function StageLoading() {
  const { t } = useLanguage();
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-[#e7e1d7]" role="status" aria-live="polite">
      <LoaderCircle size={28} strokeWidth={1.2} className="spin-slow text-taupe" />
      <div className="text-center">
        <p className="display-sm text-[1.7rem]">{t('showroom.loading')}</p>
        <p className="mt-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-charcoal/45">{t('showroom.loadingHint')}</p>
      </div>
    </div>
  );
}

export default function ShowroomPage() {
  const { t, pick, lang } = useLanguage();
  const { addItem } = useCart();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [retryKey, setRetryKey] = useState(0);

  const roomProducts = useMemo(
    () => SHOWROOM_IDS.map((id) => productById(id)).filter((product): product is Product => !!product),
    [],
  );
  const selected = selectedId ? roomProducts.find((product) => product.id === selectedId) ?? null : null;

  const handleSelect = useCallback((id: string) => setSelectedId(id), []);
  const closePiece = useCallback(() => setSelectedId(null), []);
  const resetView = useCallback(() => {
    setSelectedId(null);
    setResetNonce((value) => value + 1);
  }, []);
  const retry = useCallback(() => setRetryKey((value) => value + 1), []);

  function focusFromList(id: string) {
    setSelectedId(id);
    const stage = document.getElementById('showroom-stage');
    if (!stage) return;
    const top = stage.getBoundingClientRect().top + window.scrollY - 92;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function addSelected(product: Product) {
    addItem(product, {
      quantity: 1,
      colorId: product.customize?.defaultColor ?? product.colors[0]?.id,
      materialId: product.customize?.defaultMaterial ?? product.materialOptions?.[0]?.id,
    });
  }

  const fallback = (
    <div className="absolute inset-0">
      <img src="/images/ambient/showroom-room.webp" alt="" className="h-full w-full object-cover opacity-75" />
      <div className="absolute inset-0 bg-ink/65" />
      <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-ivory">
        <div className="max-w-md">
          <p className="eyebrow text-[#d4baa0]">FORMA</p>
          <p className="display-md mt-4">{t('showroom.fallbackTitle')}</p>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-ivory/70">{t('showroom.fallbackBody')}</p>
          <button type="button" onClick={retry} className="btn btn-light mt-7">
            {t('showroom.retry')}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-enter bg-ivory">
      <section
        id="showroom-stage"
        aria-label={t('showroom.eyebrow')}
        className="relative h-[calc(100svh-95px)] min-h-[620px] w-full scroll-mt-24 overflow-hidden bg-[#ddd5c9] md:h-[calc(100svh-109px)] md:min-h-[680px]"
      >
        <Suspense fallback={<StageLoading />}>
          <ViewerErrorBoundary resetKey={`showroom-${retryKey}`} fallback={fallback}>
            <ShowroomCanvas key={retryKey} selectedId={selectedId} onSelect={handleSelect} resetNonce={resetNonce} />
          </ViewerErrorBoundary>
        </Suspense>

        <div className="pointer-events-none absolute start-3 top-3 z-30 bg-ivory/88 px-3 py-2 text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-charcoal backdrop-blur md:hidden">
          {t('showroom.roomLabel')}
        </div>

        <button
          type="button"
          onClick={resetView}
          className="absolute end-3 top-3 z-30 inline-flex h-10 items-center gap-2 bg-ivory/88 px-3.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-charcoal shadow-soft backdrop-blur transition-colors duration-300 hover:bg-ivory md:end-8 md:top-8 md:px-4"
        >
          <RotateCcw size={14} strokeWidth={1.5} />
          <span className="hidden sm:inline">{t('showroom.reset')}</span>
        </button>

        <div className="pointer-events-none absolute bottom-5 start-8 z-30 hidden max-w-[20rem] bg-ivory/86 p-5 text-charcoal shadow-soft backdrop-blur-md md:block">
          <p className="eyebrow text-taupe">{t('showroom.roomLabel')}</p>
          <p className="display-sm mt-2 text-[1.5rem]">{t('home.showroomTitle')}</p>
          <p className="mt-3 text-[0.72rem] leading-relaxed text-charcoal/60">
            {t('showroom.hintRotate')} · {t('showroom.hintZoom')} · {t('showroom.hintSelect')}
          </p>
        </div>

        {!selected && (
          <p className="pointer-events-none absolute inset-x-4 bottom-4 z-30 bg-ivory/80 px-3 py-2 text-center text-[0.68rem] text-charcoal/65 backdrop-blur md:hidden">
            {t('showroom.tapHint')}
          </p>
        )}

        {selected && (
          <aside
            key={selected.id}
            aria-label={t('showroom.selectedLabel')}
            className="page-enter absolute inset-x-3 bottom-3 z-40 max-h-[76%] overflow-y-auto bg-ivory/97 p-4 shadow-soft backdrop-blur md:inset-x-auto md:bottom-auto md:end-8 md:top-24 md:w-[21.5rem] md:max-h-[calc(100%-8rem)] md:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-taupe">{t('showroom.selectedLabel')}</span>
              <button
                type="button"
                onClick={closePiece}
                aria-label={t('showroom.closePiece')}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-charcoal/12 text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
              >
                <X size={15} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex gap-4 md:block">
              <img
                src={selected.image}
                alt={pick(selected.imageAlt)}
                className="h-28 w-24 shrink-0 bg-mist object-cover md:mb-4 md:h-44 md:w-full"
              />
              <div className="min-w-0">
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-taupe">{t(`category.${selected.category}`)}</p>
                <h2 className="display-sm mt-1">{pick(selected.name)}</h2>
                <p className="mt-1 text-[0.88rem] font-medium">{formatPrice(selected.price, lang)}</p>
                <p className="mt-2 hidden text-[0.82rem] leading-relaxed text-charcoal/55 sm:block">{pick(selected.tagline)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 min-[400px]:flex-row">
              <button type="button" onClick={() => addSelected(selected)} className="btn btn-dark btn-sm flex-1 !px-3">
                {t('common.addToBag')}
              </button>
              <Link to={`/product/${selected.slug}`} className="btn btn-outline-dark btn-sm flex-1 !px-3">
                {t('showroom.viewPiece')}
              </Link>
            </div>
          </aside>
        )}
      </section>

      <section className="bg-ivory">
        <div className="container-forma grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow text-taupe">{t('showroom.eyebrow')}</p>
            <h1 className="display-lg mt-5">{t('showroom.title')}</h1>
            <p className="mt-6 max-w-lg text-[0.95rem] leading-relaxed text-charcoal/65">{t('showroom.body')}</p>

            <div className="mt-9 border-t border-charcoal/12 pt-6">
              <p className="field-label">{t('showroom.controlsTitle')}</p>
              <ul className="space-y-3">
                {[t('showroom.hintRotate'), t('showroom.hintZoom'), t('showroom.hintSelect'), t('showroom.hintReset')].map((hint, index) => (
                  <li key={hint} className="flex items-center gap-4 text-[0.88rem] text-charcoal/65">
                    <span className="text-[0.6rem] font-semibold tracking-[0.18em] text-taupe">{String(index + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true" className="h-px w-5 bg-charcoal/15" />
                    {hint}
                  </li>
                ))}
              </ul>
              <p className="mt-5 max-w-md text-[0.76rem] leading-relaxed text-charcoal/45">{t('showroom.scrollNote')}</p>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-6 lg:col-start-7">
            <p className="eyebrow text-taupe">{t('showroom.discoverTitle')}</p>
            <div className="mt-5 grid gap-3">
              {roomProducts.map((product, index) => (
                <div key={product.id} className="flex items-center gap-3 border border-charcoal/10 bg-white/35 p-2.5 transition-colors duration-300 hover:border-charcoal/25">
                  <img src={product.image} alt="" loading="lazy" className="h-[4.4rem] w-[3.5rem] shrink-0 bg-mist object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-taupe">
                      {String(index + 1).padStart(2, '0')} · {t(`category.${product.category}`)}
                    </p>
                    <p className="display-sm mt-0.5 truncate text-[1.2rem]">{pick(product.name)}</p>
                    <p className="mt-0.5 text-[0.76rem] text-charcoal/55">{formatPrice(product.price, lang)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => focusFromList(product.id)}
                    aria-label={`${t('showroom.hotspot', { name: pick(product.name) })}`}
                    title={t('showroom.selectedLabel')}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-charcoal/15 text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
                  >
                    <Plus size={15} strokeWidth={1.5} />
                  </button>
                  <Link
                    to={`/product/${product.slug}`}
                    aria-label={`${t('showroom.viewPiece')} — ${pick(product.name)}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-charcoal/15 text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
                  >
                    <ArrowUpRight size={15} strokeWidth={1.5} className="arrow-icon" />
                  </Link>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
