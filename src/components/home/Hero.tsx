import { ArrowRight, Box } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import type { CSSProperties } from 'react';

export function Hero() {
  const { t } = useLanguage();
  const delay = (ms: number) => ({ '--rise-delay': `${ms}ms` }) as CSSProperties;

  return (
    <section className="relative isolate bg-charcoal text-ivory">
      <div className="relative flex min-h-[calc(100svh-95px)] items-end overflow-hidden md:min-h-[calc(100svh-109px)]">
        <div className="absolute inset-0 -z-10">
          <img
            src="/images/ambient/hero-living.webp"
            alt={t('story.imageMaterialsAlt')}
            fetchPriority="high"
            decoding="async"
            className="hero-img h-full w-full object-cover object-[70%_center] md:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-ink/10" />
          <div className="absolute inset-0 bg-ink/15" />
          <div className="absolute inset-y-0 start-0 hidden w-[68%] bg-gradient-to-r from-ink/80 via-ink/35 to-transparent md:block rtl:bg-gradient-to-l" />
        </div>

        <div className="container-forma relative z-10 w-full pb-14 pt-32 md:pb-20 md:pt-40">
          <div className="max-w-[56rem]">
            <p className="eyebrow hero-rise text-ivory/70" style={delay(140)}>
              {t('hero.eyebrow')}
            </p>
            <h1 className="display-xl mt-5 md:mt-7">
              <span className="hero-rise block text-ivory" style={delay(260)}>
                {t('hero.lead')}
              </span>
              <span className="hero-rise display-em block text-[#ece4d8]" style={delay(400)}>
                {t('hero.em')}
              </span>
            </h1>
            <p
              className="hero-rise mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ivory/78 md:mt-8 md:text-[1.03rem]"
              style={delay(560)}
            >
              {t('hero.body')}
            </p>
            <div className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row md:mt-10" style={delay(680)}>
              <Link to="/shop" className="btn btn-light">
                {t('hero.cta1')}
                <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
              </Link>
              <Link to="/showroom" className="btn btn-outline-light">
                <Box size={15} strokeWidth={1.5} />
                {t('hero.cta2')}
              </Link>
            </div>
          </div>
        </div>

        <a
          href="#collection"
          className="hero-fade absolute bottom-8 end-8 z-10 hidden items-center gap-3 text-[0.58rem] font-semibold uppercase tracking-[0.26em] text-ivory/65 transition-colors hover:text-ivory xl:flex"
          style={delay(1000)}
        >
          <span aria-hidden="true" className="h-px w-10 bg-ivory/45" />
          {t('hero.scroll')}
        </a>
      </div>

      <div className="border-b border-charcoal/10 bg-ivory text-charcoal">
        <div className="container-forma grid gap-3 py-5 sm:grid-cols-3 sm:gap-6">
          {[t('hero.meta1'), t('hero.meta2'), t('hero.meta3')].map((label, index) => (
            <div key={label} className="flex items-center gap-3 sm:justify-center">
              <span className="text-[0.58rem] font-semibold tracking-[0.16em] text-taupe">{String(index + 1).padStart(2, '0')}</span>
              <span aria-hidden="true" className="h-3 w-px bg-charcoal/15" />
              <span className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-charcoal/65">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
