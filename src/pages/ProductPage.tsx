import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Box, ChevronDown, Heart, Minus, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ui/ProductCard';
import { Reveal } from '../components/ui/Reveal';
import { ProductViewer } from '../components/three/ProductViewer';
import { useCart } from '../context/CartContext';
import { productBySlug, products } from '../data/products';
import { useLanguage } from '../i18n/LanguageContext';
import { cx, formatPrice } from '../lib/format';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? productBySlug(slug) : undefined;
  const { t, pick, lang } = useLanguage();
  const { addItem, toggleWishlist, isWishlisted } = useCart();

  const [colorId, setColorId] = useState<string | undefined>(undefined);
  const [materialId, setMaterialId] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState<'photo' | '3d'>('photo');

  useEffect(() => {
    if (!product) return;
    setColorId(product.customize?.defaultColor ?? product.colors[0]?.id ?? 'standard');
    setMaterialId(product.customize?.defaultMaterial ?? product.materialOptions?.[0]?.id);
    setQty(1);
    setMode('photo');
  }, [product]);

  if (!product) {
    return (
      <div className="page-enter bg-ivory">
        <div className="container-narrow flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
          <p className="eyebrow text-taupe">FORMA</p>
          <h1 className="display-md mt-5">{t('product.notFound')}</h1>
          <Link to="/shop" className="btn btn-dark mt-8">
            <ArrowLeft size={14} strokeWidth={1.6} className="arrow-icon" />
            {t('product.backToShop')}
          </Link>
        </div>
      </div>
    );
  }

  const selectedColor = product.colors.find((color) => color.id === colorId) ?? product.colors.find((color) => color.id === product.customize?.defaultColor) ?? product.colors[0];
  const selectedMaterial =
    product.materialOptions?.find((option) => option.id === materialId) ??
    product.materialOptions?.find((option) => option.id === product.customize?.defaultMaterial) ??
    product.materialOptions?.[0];
  const wished = isWishlisted(product.id);
  const name = pick(product.name);
  const hasModel = Boolean(product.model);

  const relatedPool = products.filter(
    (item) =>
      item.id !== product.id &&
      (item.category === product.category || item.collectionIds.some((id) => product.collectionIds.includes(id))),
  );
  const related = [
    ...relatedPool,
    ...products.filter((item) => item.id !== product.id && !relatedPool.some((poolItem) => poolItem.id === item.id)),
  ].slice(0, 3);

  function handleAdd() {
    if (!product) return;
    addItem(product, {
      quantity: qty,
      colorId: selectedColor?.id ?? 'standard',
      materialId: selectedMaterial?.id,
    });
  }

  return (
    <div className="page-enter bg-ivory">
      <div className="container-forma pb-20 pt-6 md:pb-28 md:pt-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[0.7rem] text-charcoal/45">
          <Link to="/shop" className="transition-colors hover:text-charcoal">
            {t('product.back')}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/shop?category=${product.category}`} className="transition-colors hover:text-charcoal">
            {t(`category.${product.category}`)}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-charcoal/65" aria-current="page">
            {name}
          </span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-[128px]">
              <div className="relative aspect-[4/5] max-h-[84vh] w-full overflow-hidden bg-mist">
                {mode === '3d' && hasModel ? (
                  <div className="absolute inset-0">
                    <ProductViewer product={product} colorId={selectedColor?.id} materialId={selectedMaterial?.id} />
                  </div>
                ) : (
                  <img
                    src={product.image}
                    alt={pick(product.imageAlt)}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                )}

                {hasModel && (
                  <div
                    role="group"
                    aria-label={t('product.galleryLabel')}
                    className="absolute start-4 top-4 z-30 flex bg-ivory/92 p-1 shadow-soft backdrop-blur sm:start-5 sm:top-5"
                  >
                    <button
                      type="button"
                      aria-pressed={mode === 'photo'}
                      onClick={() => setMode('photo')}
                      className={cx(
                        'px-3.5 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-300',
                        mode === 'photo' ? 'bg-charcoal text-ivory' : 'text-charcoal/60 hover:text-charcoal',
                      )}
                    >
                      {t('product.photo')}
                    </button>
                    <button
                      type="button"
                      aria-pressed={mode === '3d'}
                      onClick={() => setMode('3d')}
                      className={cx(
                        'inline-flex items-center gap-1.5 px-3.5 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-300',
                        mode === '3d' ? 'bg-charcoal text-ivory' : 'text-charcoal/60 hover:text-charcoal',
                      )}
                    >
                      <Box size={12} strokeWidth={1.6} />
                      {t('product.view3d')}
                    </button>
                  </div>
                )}

                {hasModel && mode === 'photo' && (
                  <span className="absolute bottom-4 start-4 z-20 inline-flex items-center gap-2 bg-ivory/92 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-charcoal backdrop-blur sm:bottom-5 sm:start-5">
                    <Box size={12} strokeWidth={1.5} className="text-taupe" />
                    {t('product.modelTag')}
                  </span>
                )}
              </div>

              {hasModel && mode === 'photo' && (
                <p className="mt-3 flex items-center gap-2 text-[0.74rem] text-charcoal/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-taupe" />
                  {t('product.3dNote')}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="eyebrow text-taupe">{t(`category.${product.category}`)}</p>
            <h1 className="display-lg mt-3 !text-[clamp(2.45rem,4.1vw,4.2rem)]">{name}</h1>
            <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-charcoal/60">{pick(product.tagline)}</p>
            <p className="mt-6 text-[1.35rem] font-medium tracking-[0.01em]">{formatPrice(product.price, lang)}</p>
            <p className="mt-5 max-w-xl text-[0.92rem] leading-relaxed text-charcoal/65">{pick(product.description)}</p>

            {product.colors.length > 0 && (
              <fieldset className="mt-8 border-0 p-0">
                <legend className="field-label">
                  {t('product.colorLabel')}
                  {selectedColor && <span className="ms-2 normal-case tracking-normal text-charcoal/70">— {pick(selectedColor.name)}</span>}
                </legend>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color) => {
                    const active = selectedColor?.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setColorId(color.id)}
                        aria-pressed={active}
                        aria-label={pick(color.name)}
                        title={pick(color.name)}
                        className={cx(
                          'h-9 w-9 rounded-full border border-charcoal/20 transition-all duration-300',
                          active ? 'ring-1 ring-charcoal ring-offset-[3px] ring-offset-ivory' : 'hover:scale-105',
                        )}
                        style={{ backgroundColor: color.hex }}
                      />
                    );
                  })}
                </div>
              </fieldset>
            )}

            {product.materialOptions && product.materialOptions.length > 0 && (
              <fieldset className="mt-7 border-0 p-0">
                <legend className="field-label">
                  {t('product.materialLabel')}
                  {selectedMaterial && <span className="ms-2 normal-case tracking-normal text-charcoal/70">— {pick(selectedMaterial.name)}</span>}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.materialOptions.map((option) => {
                    const active = selectedMaterial?.id === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMaterialId(option.id)}
                        aria-pressed={active}
                        className={cx(
                          'border px-4 py-2.5 text-[0.76rem] font-medium transition-colors duration-300',
                          active
                            ? 'border-charcoal bg-charcoal text-ivory'
                            : 'border-charcoal/15 text-charcoal/65 hover:border-charcoal/45 hover:text-charcoal',
                        )}
                      >
                        {pick(option.name)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {hasModel && mode === 'photo' && (
              <div className="mt-8 flex flex-col gap-4 border border-charcoal/12 bg-mist/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Box size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-taupe" />
                  <div>
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em]">{t('product.modelTag')}</p>
                    <p className="mt-1 text-[0.78rem] leading-relaxed text-charcoal/55">{t('product.3dNote')}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setMode('3d')} className="btn btn-outline-dark btn-sm shrink-0">
                  {t('product.view3dShort')}
                </button>
              </div>
            )}

            <p className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.76rem] text-charcoal/60">
              <span className={cx('h-1.5 w-1.5 rounded-full', product.availability === 'in_stock' ? 'bg-[#5f765c]' : 'bg-taupe')} />
              <span className="font-medium text-charcoal/80">
                {product.availability === 'in_stock' ? t('shop.inStock') : t('shop.madeToOrder')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.availability === 'in_stock' ? t('product.inStockNote') : t('product.madeToOrderNote')}</span>
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-[3.15rem] shrink-0 items-center border border-charcoal/18" role="group" aria-label={t('product.quantity')}>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  aria-label={t('product.decrease')}
                  disabled={qty <= 1}
                  className="flex h-full w-11 items-center justify-center text-charcoal/65 transition-colors hover:bg-mist hover:text-charcoal disabled:opacity-30"
                >
                  <Minus size={14} strokeWidth={1.6} />
                </button>
                <span className="w-8 text-center text-[0.86rem] font-medium tabular-nums" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(99, value + 1))}
                  aria-label={t('product.increase')}
                  className="flex h-full w-11 items-center justify-center text-charcoal/65 transition-colors hover:bg-mist hover:text-charcoal"
                >
                  <Plus size={14} strokeWidth={1.6} />
                </button>
              </div>

              <button type="button" onClick={handleAdd} className="btn btn-dark min-h-[3.15rem] flex-1">
                {t('common.addToBag')}
                <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={wished}
                aria-label={wished ? t('shop.wishlistRemove') : t('shop.wishlistAdd')}
                title={wished ? t('shop.wishlistRemove') : t('shop.wishlistAdd')}
                className={cx(
                  'flex h-[3.15rem] w-[3.15rem] shrink-0 items-center justify-center border transition-colors duration-300',
                  wished ? 'border-taupe bg-taupe text-white' : 'border-charcoal/18 text-charcoal hover:border-charcoal',
                )}
              >
                <Heart size={18} strokeWidth={1.4} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <p className="mt-4 text-[0.74rem] leading-relaxed text-charcoal/45">{t('product.freeDelivery')}</p>

            <div className="mt-8 border-t border-charcoal/12">
              <details className="group border-b border-charcoal/12" open>
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[0.66rem] font-semibold uppercase tracking-[0.2em] marker:content-none [&::-webkit-details-marker]:hidden">
                  {t('product.dimensions')}
                  <ChevronDown size={15} strokeWidth={1.5} className="text-charcoal/45 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <dl className="grid grid-cols-2 gap-4 pb-5 sm:grid-cols-4">
                  {[
                    [t('product.width'), product.dimensions.width],
                    [t('product.depth'), product.dimensions.depth],
                    [t('product.height'), product.dimensions.height],
                    ...(product.dimensions.seatHeight ? [[t('product.seatHeight'), product.dimensions.seatHeight]] : []),
                  ].map(([label, value]) => (
                    <div key={String(label)}>
                      <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-charcoal/40">{label}</dt>
                      <dd className="mt-1 text-[0.88rem] text-charcoal/75">
                        {value} {lang === 'ar' ? 'سم' : 'cm'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>

              <details className="group border-b border-charcoal/12">
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[0.66rem] font-semibold uppercase tracking-[0.2em] marker:content-none [&::-webkit-details-marker]:hidden">
                  {t('product.materials')}
                  <ChevronDown size={15} strokeWidth={1.5} className="text-charcoal/45 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-[0.88rem] leading-relaxed text-charcoal/65">{pick(product.materials)}</p>
              </details>

              <details className="group border-b border-charcoal/12">
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[0.66rem] font-semibold uppercase tracking-[0.2em] marker:content-none [&::-webkit-details-marker]:hidden">
                  {t('product.deliveryTitle')}
                  <ChevronDown size={15} strokeWidth={1.5} className="text-charcoal/45 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="space-y-3 pb-5 text-[0.88rem] leading-relaxed text-charcoal/65">
                  <p>{t('product.deliveryText')}</p>
                  <p>
                    <span className="font-semibold text-charcoal/80">{t('product.careTitle')}.</span> {t('product.careText')}
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>

        <section className="mt-20 border-t border-charcoal/12 pt-14 md:mt-28">
          <Reveal>
            <p className="eyebrow text-taupe">{t('product.relatedEyebrow')}</p>
            <h2 className="display-md mt-4 max-w-2xl">{t('product.relatedTitle')}</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-12 min-[520px]:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 80}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
