import { Heart, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { cx, formatPrice } from '../../lib/format';
import type { Product } from '../../types';

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { pick, t, lang } = useLanguage();
  const { addItem, toggleWishlist, isWishlisted } = useCart();
  const wished = isWishlisted(product.id);
  const name = pick(product.name);

  function quickAdd() {
    addItem(product, {
      colorId: product.customize?.defaultColor ?? product.colors[0]?.id,
      materialId: product.customize?.defaultMaterial ?? product.materialOptions?.[0]?.id,
    });
  }

  return (
    <article className={cx('group relative flex flex-col', className)}>
      <div className="relative bg-mist">
        <Link to={`/product/${product.slug}`} className="img-zoom relative block aspect-[4/5] w-full" aria-label={name}>
          <img
            src={product.image}
            alt={pick(product.imageAlt)}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-4">
          <div className="flex flex-wrap gap-1.5">
            {product.isNew && (
              <span className="bg-ivory/95 px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-charcoal backdrop-blur">
                {t('shop.new')}
              </span>
            )}
            {product.model && (
              <span className="bg-charcoal/85 px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur">
                {t('shop.view3D')}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wished}
          aria-label={wished ? t('shop.wishlistRemove') : t('shop.wishlistAdd')}
          className={cx(
            'absolute end-3.5 top-12 z-20 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur transition-all duration-500',
            wished ? 'bg-ivory text-taupe shadow-soft' : 'bg-ivory/70 text-charcoal hover:bg-ivory',
          )}
        >
          <Heart size={16} strokeWidth={1.5} fill={wished ? 'currentColor' : 'none'} />
        </button>

        {product.colors.length > 0 && (
          <div className="pointer-events-none absolute bottom-[4.8rem] start-4 z-10 flex items-center gap-1.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
            {product.colors.slice(0, 3).map((color) => (
              <span
                key={color.id}
                title={pick(color.name)}
                className="h-3 w-3 rounded-full border border-white/80 shadow-sm"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={quickAdd}
          className="absolute bottom-4 start-4 end-4 z-20 flex min-h-11 translate-y-0 items-center justify-center gap-2 bg-ivory/95 px-4 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-charcoal opacity-100 shadow-soft backdrop-blur transition-all duration-500 hover:bg-charcoal hover:text-ivory md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
        >
          <Plus size={14} strokeWidth={1.7} />
          {t('shop.quickAdd')}
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-taupe">{t(`category.${product.category}`)}</p>
            <h3 className="display-sm mt-1.5">
              <Link to={`/product/${product.slug}`} className="transition-colors duration-300 hover:text-taupe">
                {name}
              </Link>
            </h3>
          </div>
          <p className="shrink-0 pt-4 text-[0.82rem] font-medium tracking-[0.02em] text-charcoal">{formatPrice(product.price, lang)}</p>
        </div>
        <p className="mt-1.5 line-clamp-1 text-[0.8rem] text-charcoal/50">{pick(product.tagline)}</p>
      </div>
    </article>
  );
}
