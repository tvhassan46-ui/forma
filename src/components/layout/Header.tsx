import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/translations';
import { cx } from '../../lib/format';
import { Logo } from '../ui/Logo';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { SearchOverlay } from './SearchOverlay';

const NAV_ITEMS: { to: string; key: TranslationKey; index: string }[] = [
  { to: '/shop', key: 'nav.shop', index: '01' },
  { to: '/collections', key: 'nav.collections', index: '02' },
  { to: '/showroom', key: 'nav.showroom', index: '03' },
  { to: '/story', key: 'nav.story', index: '04' },
];

const MOBILE_CATEGORIES: { slug: string; key: TranslationKey }[] = [
  { slug: 'seating', key: 'category.seating' },
  { slug: 'tables', key: 'category.tables' },
  { slug: 'lighting', key: 'category.lighting' },
  { slug: 'decor', key: 'category.decor' },
  { slug: 'storage', key: 'category.storage' },
  { slug: 'bedroom', key: 'category.bedroom' },
  { slug: 'accessories', key: 'category.accessories' },
];

export function Header() {
  const { t, pick } = useLanguage();
  const { count, openCart, wishlist } = useCart();
  const savedCount = wishlist.length;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [searchOpen]);

  return (
    <>
      <header className="sticky top-0 z-50">
        <div className="bg-charcoal text-ivory">
          <p className="container-forma py-2 text-center text-[0.55rem] font-medium uppercase tracking-[0.14em] text-ivory/80 sm:text-[0.6rem] sm:tracking-[0.18em] md:text-[0.62rem]">
            <span className="sm:hidden">{t('announce.short')}</span>
            <span className="hidden sm:inline">{t('announce.text')}</span>
          </p>
        </div>
        <div
          className={cx(
            'border-b transition-all duration-500',
            scrolled
              ? 'border-charcoal/10 bg-ivory/92 shadow-[0_12px_40px_-30px_rgb(41_42_39_/_0.45)] backdrop-blur-xl'
              : 'border-charcoal/[0.07] bg-ivory/95 backdrop-blur-md',
          )}
        >
          <div className="container-forma flex h-[64px] items-center justify-between gap-4 md:h-[78px]">
            <Logo className="relative z-10 shrink-0" />

            <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex xl:gap-11">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => cx('nav-link', isActive && 'text-charcoal')}
                >
                  {t(item.key)}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-0.5 sm:gap-1.5">
              <LanguageSwitcher className="me-2 hidden lg:flex" />
              <NavLink
                to="/saved"
                aria-label={savedCount === 1 ? t('nav.savedItemsOne') : t('nav.savedItems', { count: savedCount })}
                title={t('nav.saved')}
                className="relative flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition-colors duration-300 hover:bg-mist"
              >
                <Heart size={19} strokeWidth={1.4} fill={savedCount > 0 ? 'currentColor' : 'none'} className={savedCount > 0 ? 'text-taupe' : undefined} />
                {savedCount > 0 && (
                  <span key={savedCount} className="bag-count bag-count-pop absolute end-0.5 top-0.5">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </NavLink>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t('nav.search')}
                aria-keyshortcuts="Control+K Meta+K"
                className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition-colors duration-300 hover:bg-mist"
              >
                <Search size={19} strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={openCart}
                aria-label={t('nav.bagItems', { count })}
                className="relative me-1 flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition-colors duration-300 hover:bg-mist"
              >
                <ShoppingBag size={19} strokeWidth={1.4} />
                {count > 0 && (
                  <span key={count} className="bag-count bag-count-pop absolute end-0.5 top-0.5">
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t('nav.openMenu')}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition-colors duration-300 hover:bg-mist lg:hidden"
              >
                <Menu size={21} strokeWidth={1.4} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label={t('common.menu')} className="fixed inset-0 z-[85] flex flex-col bg-ivory page-enter lg:hidden">
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-charcoal/10 px-5 sm:px-8">
            <Logo onClick={() => setMenuOpen(false)} />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t('nav.closeMenu')}
              className="btn-icon !h-10 !w-10"
            >
              <X size={19} strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-10 pt-4 sm:px-8">
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV_ITEMS.map((item, i) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-baseline gap-5 border-b border-charcoal/10 py-5 transition-colors hover:text-taupe"
                  style={{ animation: `heroRise .6s var(--ease-forma) ${i * 55}ms both` }}
                >
                  <span className="text-[0.62rem] font-semibold tracking-[0.2em] text-taupe">{item.index}</span>
                  <span className="display-md">{t(item.key)}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-9">
              <p className="field-label">{t('home.categoryLabel')}</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                {MOBILE_CATEGORIES.map((category) => (
                  <Link
                    key={category.slug}
                    to={`/shop?category=${category.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-charcoal/[0.07] py-3 text-[0.86rem] text-charcoal/70 transition-colors hover:text-charcoal"
                  >
                    {t(category.key)}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-5">
              <LanguageSwitcher showLabel />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link to="/saved" onClick={() => setMenuOpen(false)} className="link-line">
                  {t('nav.saved')}{savedCount > 0 ? ` (${savedCount})` : ''}
                </Link>
                <Link to="/contact" onClick={() => setMenuOpen(false)} className="link-line">
                  {t('nav.contact')}
                </Link>
              </div>
            </div>
            <p className="mt-8 max-w-xs text-[0.8rem] leading-relaxed text-charcoal/45">{pick({ en: 'Thoughtful furniture, honest materials and timeless forms.', fr: 'Un mobilier pensé, des matières honnêtes et des formes intemporelles.', ar: 'أثاث مدروس ومواد صادقة وأشكال خالدة.' })}</p>
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
