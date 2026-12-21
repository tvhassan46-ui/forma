import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/ui/Reveal';
import { useLanguage } from '../i18n/LanguageContext';

export default function StoryPage() {
  const { t } = useLanguage();

  const chapters = [
    { number: '01', title: t('story.sec1Title'), body: t('story.sec1Body') },
    { number: '02', title: t('story.sec2Title'), body: t('story.sec2Body') },
    { number: '03', title: t('story.sec3Title'), body: t('story.sec3Body') },
  ];

  const values = [
    { number: '01', title: t('story.value1Title'), body: t('story.value1Body') },
    { number: '02', title: t('story.value2Title'), body: t('story.value2Body') },
    { number: '03', title: t('story.value3Title'), body: t('story.value3Body') },
    { number: '04', title: t('story.value4Title'), body: t('story.value4Body') },
  ];

  return (
    <div className="page-enter bg-ivory">
      <header className="relative overflow-hidden pb-12 pt-12 md:pb-16 md:pt-20">
        <div className="container-forma">
          <p className="eyebrow text-taupe">{t('story.eyebrow')}</p>
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <h1 className="display-xl lg:col-span-7">
              <span className="block">{t('story.titleLead')}</span>
              <span className="display-em block text-taupe">{t('story.titleEm')}</span>
            </h1>
            <p className="max-w-xl text-[1rem] leading-relaxed text-charcoal/65 lg:col-span-5 lg:pb-3 lg:text-[1.08rem]">{t('story.intro')}</p>
          </div>
        </div>
      </header>

      <div className="container-forma">
        <Reveal>
          <div className="relative aspect-[16/10] overflow-hidden bg-mist md:aspect-[21/9]">
            <img src="/images/ambient/story-craft.webp" alt={t('story.imageCraftAlt')} className="h-full w-full object-cover object-[center_58%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
            <p className="absolute bottom-5 start-5 max-w-[15rem] text-[0.62rem] font-semibold uppercase leading-relaxed tracking-[0.22em] text-ivory/85 md:bottom-8 md:start-8">
              {t('brand.tagline')}
            </p>
          </div>
        </Reveal>
      </div>

      <section className="section-pad">
        <div className="container-forma grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-36">
              <Reveal>
                <p className="eyebrow text-taupe">{t('story.valuesEyebrow')}</p>
                <h2 className="display-md mt-5 max-w-xs">{t('story.valuesTitle')}</h2>
                <div className="img-zoom mt-8 bg-mist">
                  <img src="/images/ambient/story-materials.webp" alt={t('story.imageMaterialsAlt')} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </div>
          </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            {chapters.map((chapter, index) => (
              <Reveal key={chapter.number} delay={index * 80} className="border-t border-charcoal/12 pb-10 pt-7 first:border-t-0 first:pt-0 md:pb-14 md:pt-9">
                <div className="grid gap-4 md:grid-cols-[3.5rem_1fr] md:gap-6">
                  <span className="text-[0.66rem] font-semibold tracking-[0.2em] text-taupe">{chapter.number}</span>
                  <div>
                    <h3 className="display-md">{chapter.title}</h3>
                    <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-charcoal/65">{chapter.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}

            <Reveal delay={100} className="border-t border-charcoal/12 pt-10 md:pt-12">
              <blockquote className="max-w-2xl">
                <p className="display-md text-charcoal/85">“{t('story.quote')}”</p>
                <footer className="mt-5 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-taupe">{t('story.attribution')}</footer>
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="values" className="scroll-mt-32 bg-mist">
        <div className="container-forma section-pad">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-taupe">{t('story.valuesEyebrow')}</p>
            <h2 className="display-lg mt-5">{t('story.valuesTitle')}</h2>
          </Reveal>
          <dl className="mt-12 grid gap-x-8 gap-y-10 border-t border-charcoal/12 pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-10">
            {values.map((value, index) => (
              <Reveal key={value.number} delay={index * 80}>
                <dt>
                  <span className="text-[0.62rem] font-semibold tracking-[0.2em] text-taupe">{value.number}</span>
                  <span className="display-sm mt-3 block">{value.title}</span>
                </dt>
                <dd className="mt-3 text-[0.88rem] leading-relaxed text-charcoal/60">{value.body}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={120} className="mt-14">
            <Link to="/shop" className="btn btn-dark">
              {t('story.cta')}
              <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
