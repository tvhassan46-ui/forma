import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../../data/products';
import { useLanguage } from '../../i18n/LanguageContext';
import type { CategoryFilter } from '../../types';
import { ProductCard } from '../ui/ProductCard';
import { Reveal } from '../ui/Reveal';

const CATEGORY_ORDER: CategoryFilter[] = ['all', 'seating', 'tables', 'lighting', 'decor', 'storage', 'bedroom', 'accessories'];

export function FeaturedCollection() {
  const { t } = useLanguage();
  const featured = products.filter((product) => product.featured).slice(0, 4);

  return (
    <section id="collection" className="section-pad scroll-mt-32 bg-ivory">
      <div className="container-forma">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-taupe">{t('home.featuredEyebrow')}</p>
            <h2 className="display-lg mt-5 max-w-2xl">{t('home.featuredTitle')}</h2>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-md text-[0.92rem] leading-relaxed text-charcoal/60">{t('home.featuredBody')}</p>
            <Link to="/shop" className="link-line mt-5">
              {t('common.viewAll')}
              <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 border-y border-charcoal/10 py-4 md:mt-12">
          <div className="no-scrollbar -mx-5 flex items-center gap-6 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:gap-x-8 md:gap-y-2 md:overflow-visible md:px-0">
            {CATEGORY_ORDER.map((category) => (
              <Link
                key={category}
                to={category === 'all' ? '/shop' : `/shop?category=${category}`}
                className="shrink-0 text-[0.78rem] font-medium text-charcoal/55 transition-colors duration-300 hover:text-charcoal"
              >
                {t(`category.${category}`)}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-12 min-[520px]:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-x-7">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 90} className={index % 2 === 1 ? 'lg:mt-14' : ''}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>

        <div className="mt-16 flex justify-center lg:mt-24">
          <Link to="/shop" className="btn btn-outline-dark">
            {t('common.viewAll')}
            <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
