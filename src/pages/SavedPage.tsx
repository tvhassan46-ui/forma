import { ArrowRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ui/ProductCard';
import { Reveal } from '../components/ui/Reveal';
import { useCart } from '../context/CartContext';
import { productById } from '../data/products';
import { useLanguage } from '../i18n/LanguageContext';

export default function SavedPage() {
  const { t } = useLanguage();
  const { wishlist, addItem, openCart } = useCart();
  const saved = wishlist.flatMap((id) => {
    const product = productById(id);
    return product ? [product] : [];
  });

  function addAll() {
    for (const product of saved) {
      addItem(product, {
        colorId: product.customize?.defaultColor ?? product.colors[0]?.id,
        materialId: product.customize?.defaultMaterial ?? product.materialOptions?.[0]?.id,
        openDrawer: false,
      });
    }
    openCart();
  }

  return (
    <div className="page-enter bg-ivory">
      <header className="border-b border-charcoal/10">
        <div className="container-forma grid gap-8 pb-12 pt-12 md:pt-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-taupe">{t('saved.eyebrow')}</p>
            <h1 className="display-lg mt-5 max-w-3xl">{t('saved.title')}</h1>
          </div>
          <p className="max-w-md text-[0.92rem] leading-relaxed text-charcoal/60 lg:col-span-4 lg:pb-2">{t('saved.body')}</p>
        </div>
      </header>

      {saved.length === 0 ? (
        <div className="container-forma flex flex-col items-center justify-center px-6 py-24 text-center md:py-32">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-charcoal/12 text-taupe">
            <Heart size={24} strokeWidth={1.2} />
          </span>
          <h2 className="display-sm mt-6">{t('saved.emptyTitle')}</h2>
          <p className="mt-2 max-w-sm text-[0.88rem] text-charcoal/55">{t('saved.emptyBody')}</p>
          <Link to="/shop" className="btn btn-dark mt-8">
            {t('saved.emptyCta')}
            <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
          </Link>
        </div>
      ) : (
        <div className="container-forma pb-24 pt-8 md:pb-32 md:pt-10">
          <div className="flex flex-col gap-4 border-b border-charcoal/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[0.86rem] font-medium text-charcoal" aria-live="polite">
                {saved.length === 1 ? t('saved.countOne') : t('saved.count', { count: saved.length })}
              </p>
              <p className="mt-1.5 max-w-xl text-[0.76rem] leading-relaxed text-charcoal/50">{t('saved.note')}</p>
            </div>
            <button type="button" onClick={addAll} className="btn btn-dark btn-sm shrink-0 self-start sm:self-auto">
              {t('saved.addAll')}
              <ArrowRight size={13} strokeWidth={1.6} className="arrow-icon" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-12 pt-10 min-[520px]:grid-cols-2 md:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
            {saved.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
