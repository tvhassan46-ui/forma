import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/ui/Reveal';
import { collections } from '../data/collections';
import { products } from '../data/products';
import { useLanguage } from '../i18n/LanguageContext';

export default function CollectionsPage() {
  const { t, pick } = useLanguage();

  return (
    <div className="page-enter bg-ivory">
      <header className="border-b border-charcoal/10">
        <div className="container-forma grid gap-8 pb-12 pt-12 md:pt-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-taupe">{t('collections.eyebrow')}</p>
            <h1 className="display-lg mt-5 max-w-3xl">{t('collections.title')}</h1>
          </div>
          <p className="max-w-md text-[0.92rem] leading-relaxed text-charcoal/60 lg:col-span-4 lg:pb-2">{t('collections.body')}</p>
        </div>
      </header>

      <div className="container-forma pb-24 pt-12 md:pb-32 md:pt-16">
        <div className="grid gap-x-6 gap-y-16 md:grid-cols-2 lg:gap-x-10 lg:gap-y-24">
          {collections.map((collection, index) => {
            const count = products.filter((product) => product.collectionIds.includes(collection.id)).length;
            return (
              <Reveal key={collection.id} delay={(index % 2) * 110} className={index % 2 === 1 ? 'md:mt-24' : ''}>
                <article className="group">
                  <Link to={`/shop?collection=${collection.id}`} className="block">
                    <div className="img-zoom relative aspect-[4/3] bg-mist">
                      <img
                        src={collection.image}
                        alt={pick(collection.name)}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute start-4 top-4 bg-ivory/90 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-charcoal backdrop-blur">
                        {String(index + 1).padStart(2, '0')} — {t('common.pieces', { count })}
                      </span>
                    </div>
                    <div className="mt-6 flex items-start justify-between gap-6">
                      <div>
                        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-taupe">{pick(collection.tagline)}</p>
                        <h2 className="display-md mt-2.5 transition-colors duration-300 group-hover:text-taupe">{pick(collection.name)}</h2>
                        <p className="mt-3 max-w-lg text-[0.9rem] leading-relaxed text-charcoal/60">{pick(collection.description)}</p>
                      </div>
                      <span className="mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-charcoal/15 transition-colors duration-500 group-hover:border-charcoal group-hover:bg-charcoal group-hover:text-ivory">
                        <ArrowUpRight size={17} strokeWidth={1.4} className="arrow-icon" />
                      </span>
                    </div>
                  </Link>
                  <Link to={`/shop?collection=${collection.id}`} className="link-line mt-5">
                    {t('collections.explore')}
                    <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
                  </Link>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}
