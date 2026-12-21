import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ui/ProductCard';
import { Reveal } from '../components/ui/Reveal';
import { collections } from '../data/collections';
import { products } from '../data/products';
import { useLanguage } from '../i18n/LanguageContext';
import { translations } from '../i18n/translations';
import { cx } from '../lib/format';
import type { CategoryFilter, CategoryId } from '../types';

const CATEGORIES: CategoryFilter[] = ['all', 'seating', 'tables', 'lighting', 'decor', 'storage', 'bedroom', 'accessories'];
const VALID_CATEGORIES = new Set<string>(CATEGORIES);
const SORTS = ['featured', 'price-asc', 'price-desc', 'newest'] as const;
type SortId = (typeof SORTS)[number];

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function ShopPage() {
  const { t, pick } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') ?? 'all';
  const category: CategoryFilter = VALID_CATEGORIES.has(categoryParam) ? (categoryParam as CategoryFilter) : 'all';
  const collectionId = searchParams.get('collection');
  const collection = collections.find((item) => item.id === collectionId);
  const q = searchParams.get('q') ?? '';
  const sortParam = searchParams.get('sort') ?? 'featured';
  const sort: SortId = (SORTS as readonly string[]).includes(sortParam) ? (sortParam as SortId) : 'featured';

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  }

  function clearAll() {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  const filtered = useMemo(() => {
    const needle = normalize(q.trim());
    const list = products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (collection && !product.collectionIds.includes(collection.id)) return false;
      if (!needle) return true;
      const categoryKey = `category.${product.category}` as const;
      const haystack = normalize(
        [
          ...Object.values(product.name),
          ...Object.values(product.tagline),
          ...Object.values(product.description),
          ...Object.values(product.materials),
          product.category,
          translations.en[categoryKey],
          translations.fr[categoryKey],
          translations.ar[categoryKey],
        ].join(' '),
      );
      return haystack.includes(needle);
    });

    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'newest') sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return sorted;
  }, [category, collection, q, sort]);

  const hasFilters = category !== 'all' || !!collection || q.trim().length > 0;

  return (
    <div className="page-enter bg-ivory">
      <header className="border-b border-charcoal/10">
        <div className="container-forma grid gap-8 pb-12 pt-12 md:pt-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-taupe">{collection ? t('shop.collectionLabel') : t('shop.eyebrow')}</p>
            <h1 className="display-lg mt-5 max-w-3xl">{collection ? pick(collection.name) : t('shop.title')}</h1>
          </div>
          <p className="max-w-md text-[0.92rem] leading-relaxed text-charcoal/60 lg:col-span-4 lg:pb-2">
            {collection ? pick(collection.description) : t('shop.body')}
          </p>
        </div>
      </header>

      <div className="container-forma">
        <div className="border-b border-charcoal/10 py-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div role="group" aria-label={t('shop.filtersLabel')} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 xl:mx-0 xl:flex-wrap xl:px-0 xl:pb-0">
              {CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateParam('category', item === 'all' ? null : item)}
                    className={cx(
                      'shrink-0 border px-3.5 py-2 text-[0.72rem] font-medium transition-colors duration-300',
                      active
                        ? 'border-charcoal bg-charcoal text-ivory'
                        : 'border-charcoal/15 text-charcoal/65 hover:border-charcoal/45 hover:text-charcoal',
                    )}
                  >
                    {t(`category.${item}`)}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                <label htmlFor="shop-search" className="sr-only">
                  {t('shop.searchLabel')}
                </label>
                <Search size={15} strokeWidth={1.5} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <input
                  id="shop-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => {
                    setSearchInput(event.target.value);
                    updateParam('q', event.target.value.trim() ? event.target.value : null);
                  }}
                  placeholder={t('shop.searchPlaceholder')}
                  className="field !min-h-11 !py-2 !ps-9 !pe-9 !text-[0.8rem]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateParam('q', null);
                    }}
                    aria-label={t('shop.clear')}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-charcoal/45 transition-colors hover:text-charcoal"
                  >
                    <X size={14} strokeWidth={1.6} />
                  </button>
                )}
              </div>

              <div className="relative">
                <label htmlFor="shop-sort" className="sr-only">
                  {t('shop.sortLabel')}
                </label>
                <select
                  id="shop-sort"
                  value={sort}
                  onChange={(event) => updateParam('sort', event.target.value === 'featured' ? null : event.target.value)}
                  className="field !min-h-11 w-full appearance-none !py-2 !ps-3 !pe-9 !text-[0.8rem] sm:w-auto"
                >
                  <option value="featured">{t('shop.sortFeatured')}</option>
                  <option value="price-asc">{t('shop.sortPriceAsc')}</option>
                  <option value="price-desc">{t('shop.sortPriceDesc')}</option>
                  <option value="newest">{t('shop.sortNewest')}</option>
                </select>
                <ChevronDown size={14} strokeWidth={1.5} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-charcoal/45" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex min-h-6 items-center justify-between gap-4 text-[0.74rem] text-charcoal/50">
            <p aria-live="polite">{t('shop.results', { count: filtered.length })}</p>
            {hasFilters && (
              <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 font-medium text-taupe underline decoration-taupe/40 underline-offset-4 transition-colors hover:text-charcoal">
                <X size={12} strokeWidth={1.7} />
                {t('shop.clearFilters')}
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-5 gap-y-12 pb-24 pt-10 min-[520px]:grid-cols-2 md:gap-x-6 md:pt-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16 lg:pb-32">
            {filtered.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-24 text-center md:py-32">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-charcoal/12 text-taupe">
              <Search size={24} strokeWidth={1.2} />
            </span>
            <h2 className="display-sm mt-6">{t('shop.noTitle')}</h2>
            <p className="mt-2 max-w-sm text-[0.88rem] text-charcoal/55">{t('shop.noBody')}</p>
            <button type="button" onClick={clearAll} className="btn btn-dark mt-8">
              {t('shop.clearFilters')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export type { CategoryId };
