import { useEffect, useRef } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { cx, formatPrice } from '../../lib/format';

export function CartDrawer() {
  const { lines, count, subtotal, isCartOpen, closeCart, updateQuantity, removeItem } = useCart();
  const { t, lang, pick, dir } = useLanguage();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeRef.current?.focus(), 120);
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeCart();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [isCartOpen, closeCart]);

  const translate = isCartOpen ? 'translateX(0)' : dir === 'rtl' ? 'translateX(-100%)' : 'translateX(100%)';

  return (
    <>
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={cx(
          'fixed inset-0 z-[90] bg-charcoal/45 backdrop-blur-[3px] transition-opacity duration-500',
          isCartOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t('cart.title')}
        inert={!isCartOpen}
        className={cx(
          'fixed inset-y-0 end-0 z-[91] flex w-full max-w-[30rem] flex-col bg-ivory shadow-[-20px_0_60px_-24px_rgb(41_42_39_/_0.35)] transition-transform duration-500 [transition-timing-function:var(--ease-forma)]',
          isCartOpen ? 'pointer-events-auto' : 'pointer-events-none invisible',
        )}
        style={{ transform: translate }}
      >
        <header className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5 md:px-8">
          <div className="flex items-baseline gap-3">
            <h2 className="display-sm">{t('cart.title')}</h2>
            {count > 0 && (
              <span className="text-[0.7rem] font-medium tracking-[0.08em] text-taupe">
                {count === 1 ? t('cart.itemCountOne') : t('cart.itemCount', { count })}
              </span>
            )}
          </div>
          <button ref={closeRef} type="button" onClick={closeCart} aria-label={t('cart.close')} className="btn-icon !h-10 !w-10">
            <X size={18} strokeWidth={1.5} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 pb-20 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-charcoal/10 text-taupe">
              <ShoppingBag size={28} strokeWidth={1.2} />
            </span>
            <h3 className="display-sm mt-7">{t('cart.emptyTitle')}</h3>
            <p className="mt-2 max-w-xs text-[0.88rem] text-charcoal/55">{t('cart.emptyBody')}</p>
            <button type="button" onClick={closeCart} className="btn btn-dark mt-8">
              {t('cart.continue')}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 md:px-8">
              <ul className="divide-y divide-charcoal/10">
                {lines.map((line) => {
                  const product = line.product;
                  const name = pick(product.name);
                  const color = product.colors.find((c) => c.id === line.colorId);
                  const material = product.materialOptions?.find((m) => m.id === line.materialId);
                  return (
                    <li key={line.key} className="flex gap-4 py-5 md:gap-5">
                      <Link to={`/product/${product.slug}`} onClick={closeCart} className="img-zoom block h-[7.5rem] w-[5.75rem] shrink-0 bg-mist">
                        <img src={product.image} alt={pick(product.imageAlt)} className="h-full w-full object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link to={`/product/${product.slug}`} onClick={closeCart} className="display-sm block text-[1.25rem] leading-tight transition-colors hover:text-taupe">
                              {name}
                            </Link>
                            <p className="mt-1 text-[0.72rem] leading-relaxed text-charcoal/50">
                              {[color ? pick(color.name) : null, material ? pick(material.name) : null].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                          <p className="shrink-0 text-[0.82rem] font-medium">{formatPrice(line.lineTotal, lang)}</p>
                        </div>

                        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                          <div className="flex h-9 items-center border border-charcoal/15" role="group" aria-label={t('cart.quantity')}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(line.key, line.quantity - 1)}
                              aria-label={t('product.decrease')}
                              className="flex h-full w-9 items-center justify-center text-charcoal/65 transition-colors hover:bg-mist hover:text-charcoal"
                            >
                              <Minus size={13} strokeWidth={1.6} />
                            </button>
                            <span className="min-w-7 text-center text-[0.78rem] font-medium tabular-nums" aria-live="polite">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(line.key, line.quantity + 1)}
                              aria-label={t('product.increase')}
                              className="flex h-full w-9 items-center justify-center text-charcoal/65 transition-colors hover:bg-mist hover:text-charcoal"
                            >
                              <Plus size={13} strokeWidth={1.6} />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(line.key)}
                            aria-label={t('cart.remove', { name })}
                            className="inline-flex items-center gap-1.5 pb-1 text-[0.68rem] text-charcoal/45 transition-colors hover:text-[#983f2e]"
                          >
                            <Trash2 size={13} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <footer className="border-t border-charcoal/10 bg-ivory px-6 pb-7 pt-5 md:px-8">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-charcoal/60">{t('cart.subtotal')}</span>
                <span className="display-sm text-[1.5rem]">{formatPrice(subtotal, lang)}</span>
              </div>
              <p className="mt-2 text-[0.72rem] leading-relaxed text-charcoal/45">{t('cart.deliveryNote')}</p>
              <Link to="/checkout" onClick={closeCart} className="btn btn-dark mt-5 w-full">
                {t('cart.checkout')}
                <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
              </Link>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
