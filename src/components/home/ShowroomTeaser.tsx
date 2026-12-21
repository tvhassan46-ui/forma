import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Box } from 'lucide-react';
import { Link } from 'react-router-dom';
import { productById } from '../../data/products';
import { useLanguage } from '../../i18n/LanguageContext';
import { cx, formatPrice } from '../../lib/format';
import { Reveal } from '../ui/Reveal';

const ROOM_IDS = [
  'atlas-modular-sofa',
  'sora-lounge-chair',
  'milo-coffee-table',
  'lune-pendant-light',
  'ari-ceramic-vase',
] as const;

const MARKERS: Record<(typeof ROOM_IDS)[number], { x: string; y: string }> = {
  'atlas-modular-sofa': { x: '53%', y: '46%' },
  'sora-lounge-chair': { x: '22%', y: '57%' },
  'milo-coffee-table': { x: '52%', y: '72%' },
  'lune-pendant-light': { x: '48%', y: '16%' },
  'ari-ceramic-vase': { x: '57%', y: '53%' },
};

export function ShowroomTeaser() {
  const { t, pick, lang } = useLanguage();
  const [activeId, setActiveId] = useState<string>('milo-coffee-table');
  const active = productById(activeId);
  const roomProducts = ROOM_IDS.map((id) => productById(id)).filter((product) => product !== undefined);

  return (
    <section className="relative overflow-hidden bg-charcoal text-ivory">
      <div aria-hidden="true" className="pointer-events-none absolute -start-40 top-10 hidden h-[30rem] w-[30rem] rounded-full border border-ivory/[0.06] lg:block" />
      <div className="container-forma section-pad relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow text-[#c8ad8d]">{t('home.showroomEyebrow')}</p>
            <h2 className="display-lg mt-5 text-ivory">{t('home.showroomTitle')}</h2>
            <p className="mt-6 max-w-md text-[0.93rem] leading-relaxed text-ivory/62">{t('home.showroomBody')}</p>

            <ul className="mt-9 space-y-3.5">
              {[t('home.showroomFeature1'), t('home.showroomFeature2'), t('home.showroomFeature3')].map((feature, index) => (
                <li key={feature} className="flex items-center gap-4 text-[0.86rem] text-ivory/75">
                  <span className="text-[0.6rem] font-semibold tracking-[0.18em] text-[#c8ad8d]">{String(index + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true" className="h-px w-5 bg-ivory/20" />
                  {feature}
                </li>
              ))}
            </ul>

            <Link to="/showroom" className="btn btn-light mt-9">
              <Box size={15} strokeWidth={1.5} />
              {t('home.showroomCta')}
            </Link>
          </Reveal>

          <Reveal delay={140} className="lg:col-span-8">
            <div className="group relative bg-ink">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src="/images/ambient/showroom-room.webp"
                  alt={pick({ en: 'A warm FORMA living room with a linen sofa, oak lounge chair and travertine coffee table.', fr: 'Un salon FORMA chaleureux avec canapé en lin, fauteuil en chêne et table basse en travertin.', ar: 'صالة FORMA دافئة بأريكة كتان وكرسي بلوط وطاولة قهوة من الترافرتين.' })}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[1600ms] [transition-timing-function:var(--ease-forma)] group-hover:scale-[1.025]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/10" />

                <span className="absolute start-4 top-4 z-10 inline-flex items-center gap-2 bg-ivory/90 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-charcoal backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-taupe" />
                  {t('home.showroomTag')}
                </span>

                {roomProducts.map((product) => {
                  const marker = MARKERS[product.id as (typeof ROOM_IDS)[number]];
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setActiveId(product.id)}
                      aria-label={t('showroom.hotspot', { name: pick(product.name) })}
                      aria-pressed={activeId === product.id}
                      style={{ left: marker.x, top: marker.y }}
                      className={cx('hotspot-btn is-dark absolute z-10 -translate-x-1/2 -translate-y-1/2', activeId === product.id && 'is-active')}
                    >
                      {String(ROOM_IDS.indexOf(product.id as (typeof ROOM_IDS)[number]) + 1).padStart(2, '0')}
                    </button>
                  );
                })}

                {active && (
                  <div className="absolute inset-x-4 bottom-4 z-20 flex items-center gap-3.5 bg-ivory/95 p-3 text-charcoal shadow-soft backdrop-blur sm:max-w-[21rem] sm:p-3.5">
                    <img src={active.image} alt="" className="h-[4.4rem] w-[3.4rem] shrink-0 bg-mist object-cover" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-taupe">{t(`category.${active.category}`)}</p>
                      <p className="display-sm mt-0.5 truncate text-[1.25rem]">{pick(active.name)}</p>
                      <p className="mt-0.5 text-[0.76rem] text-charcoal/60">{formatPrice(active.price, lang)}</p>
                    </div>
                    <Link
                      to={`/product/${active.slug}`}
                      aria-label={`${t('showroom.viewPiece')} — ${pick(active.name)}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center border border-charcoal/15 text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} className="arrow-icon" />
                    </Link>
                  </div>
                )}
              </div>
              <p className="mt-3 flex items-center justify-between gap-4 text-[0.7rem] text-ivory/45">
                <span>{t('home.showroomHint')}</span>
                <Link to="/showroom" className="hidden items-center gap-2 text-ivory/65 transition-colors hover:text-ivory sm:inline-flex">
                  {t('home.showroomTag')}
                  <ArrowRight size={12} strokeWidth={1.5} className="arrow-icon" />
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
