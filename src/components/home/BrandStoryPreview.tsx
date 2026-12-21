import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { Reveal } from '../ui/Reveal';

export function BrandStoryPreview() {
  const { t } = useLanguage();

  return (
    <section className="section-pad overflow-hidden bg-ivory">
      <div className="container-forma">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="relative grid grid-cols-12 gap-3 sm:gap-5">
              <div className="img-zoom col-span-8 bg-mist">
                <img
                  src="/images/ambient/story-craft.webp"
                  alt={t('story.imageCraftAlt')}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
              <div className="col-span-4 flex flex-col justify-end pb-6 sm:pb-10">
                <div className="img-zoom bg-mist">
                  <img
                    src="/images/ambient/story-materials.webp"
                    alt={t('story.imageMaterialsAlt')}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <p className="mt-4 hidden text-[0.6rem] font-semibold uppercase leading-relaxed tracking-[0.22em] text-charcoal/45 sm:block">
                  Casablanca
                  <br />
                  Est. 2018
                </p>
              </div>
              <span className="absolute -bottom-3 start-3 bg-ivory px-3 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-taupe sm:bottom-5 sm:start-6">
                {t('home.storyEyebrow')}
              </span>
            </div>
          </Reveal>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal>
              <p className="eyebrow text-taupe">{t('brand.tagline')}</p>
              <h2 className="display-lg mt-5">
                <span className="block">{t('home.storyTitleLead')}</span>
                <span className="display-em block text-taupe">{t('home.storyTitleEm')}</span>
              </h2>
              <p className="mt-7 text-[0.94rem] leading-relaxed text-charcoal/65">{t('home.storyBody1')}</p>
              <p className="mt-4 text-[0.94rem] leading-relaxed text-charcoal/65">{t('home.storyBody2')}</p>
            </Reveal>

            <Reveal delay={120}>
              <dl className="mt-10 grid grid-cols-3 divide-x divide-charcoal/10 rtl:divide-x-reverse">
                {[
                  [t('home.storyStat1Value'), t('home.storyStat1Label')],
                  [t('home.storyStat2Value'), t('home.storyStat2Label')],
                  [t('home.storyStat3Value'), t('home.storyStat3Label')],
                ].map(([value, label], index) => (
                  <div key={label} className={index === 0 ? 'pe-4' : 'px-4 last:pe-0 first:ps-0'}>
                    <dt className="display-sm text-taupe">{value}</dt>
                    <dd className="mt-1.5 text-[0.68rem] leading-snug text-charcoal/50">{label}</dd>
                  </div>
                ))}
              </dl>
              <Link to="/story" className="link-line mt-9">
                {t('home.storyCta')}
                <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
