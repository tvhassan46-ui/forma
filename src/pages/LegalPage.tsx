import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

type LegalKind = 'privacy' | 'terms';

const SECTIONS: Record<LegalKind, { title: TranslationKey; body: TranslationKey }[]> = {
  privacy: [
    { title: 'privacy.sec1Title', body: 'privacy.sec1Body' },
    { title: 'privacy.sec2Title', body: 'privacy.sec2Body' },
    { title: 'privacy.sec3Title', body: 'privacy.sec3Body' },
    { title: 'privacy.sec4Title', body: 'privacy.sec4Body' },
  ],
  terms: [
    { title: 'terms.sec1Title', body: 'terms.sec1Body' },
    { title: 'terms.sec2Title', body: 'terms.sec2Body' },
    { title: 'terms.sec3Title', body: 'terms.sec3Body' },
    { title: 'terms.sec4Title', body: 'terms.sec4Body' },
  ],
};

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const { t } = useLanguage();
  const sections = SECTIONS[kind];

  return (
    <div className="page-enter bg-ivory">
      <div className="container-narrow max-w-3xl pb-24 pt-12 md:pb-32 md:pt-20">
        <p className="eyebrow text-taupe">FORMA</p>
        <h1 className="display-lg mt-5">{t(kind === 'privacy' ? 'privacy.title' : 'terms.title')}</h1>
        <p className="mt-4 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-charcoal/40">
          {t(kind === 'privacy' ? 'privacy.updated' : 'terms.updated')}
        </p>
        <p className="mt-8 max-w-2xl text-[1rem] leading-relaxed text-charcoal/70">
          {t(kind === 'privacy' ? 'privacy.intro' : 'terms.intro')}
        </p>

        <div className="mt-12 border-t border-charcoal/12">
          {sections.map((section, index) => (
            <section key={section.title} className="grid gap-3 border-b border-charcoal/12 py-8 md:grid-cols-[3rem_1fr] md:gap-6">
              <span className="text-[0.64rem] font-semibold tracking-[0.2em] text-taupe">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="display-sm">{t(section.title)}</h2>
                <p className="mt-3 text-[0.94rem] leading-relaxed text-charcoal/65">{t(section.body)}</p>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
