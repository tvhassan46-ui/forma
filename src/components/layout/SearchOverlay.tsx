import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { products } from '../../data/products';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatPrice } from '../../lib/format';
import type { Localized } from '../../types';

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function allText(value: Localized) {
  return Object.values(value).join(' ');
}

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, pick } = useLanguage();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return products
      .filter((product) => {
        const haystack = normalize(
          [
            allText(product.name),
            allText(product.tagline),
            allText(product.description),
            allText(product.materials),
            product.category,
            t(`category.${product.category}`),
          ].join(' '),
        );
        return haystack.includes(q);
      })
      .slice(0, 6);
  }, [query, t]);

  const popular = [t('category.seating'), t('category.tables'), t('category.lighting'), t('category.decor')];

  if (!open) return null;

  function go(slug: string) {
    onClose();
    navigate(`/product/${slug}`);
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={t('search.title')} className="fixed inset-0 z-[95] flex flex-col bg-ivory page-enter">
      <div className="border-b border-charcoal/10">
        <div className="container-forma flex h-[72px] items-center justify-between md:h-[82px]">
          <p className="eyebrow text-taupe">{t('search.title')}</p>
          <button type="button" onClick={onClose} aria-label={t('search.close')} className="btn-icon">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="container-forma py-10 md:py-16">
          <div className="mx-auto max-w-3xl">
            <label htmlFor="site-search" className="sr-only">
              {t('search.title')}
            </label>
            <div className="flex items-center gap-4 border-b border-charcoal/25 pb-3 focus-within:border-taupe">
              <Search size={24} strokeWidth={1.3} className="shrink-0 text-taupe" />
              <input
                ref={inputRef}
                id="site-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('search.hint')}
                className="w-full bg-transparent font-display text-[1.8rem] font-light leading-tight text-charcoal outline-none placeholder:text-charcoal/30 md:text-[2.6rem]"
                autoComplete="off"
              />
            </div>

            {!query.trim() && (
              <div className="mt-8">
                <p className="field-label">{t('search.popular')}</p>
                <div className="flex flex-wrap gap-2">
                  {popular.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="border border-charcoal/15 px-4 py-2 text-[0.78rem] text-charcoal/75 transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {query.trim() && results.length === 0 && (
              <p className="mt-10 text-[0.92rem] text-charcoal/60">{t('search.noResults')}</p>
            )}

            {results.length > 0 && (
              <div className="mt-8">
                <p className="field-label">{t('search.results', { count: results.length })}</p>
                <ul className="divide-y divide-charcoal/10 border-y border-charcoal/10">
                  {results.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => go(product.slug)}
                        className="group flex w-full items-center gap-4 py-4 text-start transition-colors hover:bg-mist/50 md:gap-6 md:px-2"
                      >
                        <img
                          src={product.image}
                          alt=""
                          className="h-20 w-16 shrink-0 bg-mist object-cover md:h-24 md:w-20"
                          loading="lazy"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-taupe">
                            {t(`category.${product.category}`)}
                          </span>
                          <span className="display-sm mt-1 block truncate">{pick(product.name)}</span>
                          <span className="mt-1 block text-[0.78rem] text-charcoal/50">{pick(product.tagline)}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3 text-[0.8rem] font-medium">
                          {formatPrice(product.price, lang)}
                          <ArrowUpRight size={16} strokeWidth={1.4} className="arrow-icon text-taupe transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
