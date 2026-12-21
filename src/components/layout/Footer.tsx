import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { Logo } from '../ui/Logo';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  const explore = [
    { to: '/shop', label: t('footer.shop') },
    { to: '/saved', label: t('nav.saved') },
    { to: '/collections', label: t('footer.collections') },
    { to: '/showroom', label: t('footer.showroom') },
    { to: '/story', label: t('footer.story') },
    { to: '/contact', label: t('footer.contact') },
  ];

  const care = [
    { to: '/contact', label: t('footer.contact') },
    { to: '/terms', label: t('footer.delivery') },
    { to: '/story#values', label: t('footer.care') },
    { to: '/privacy', label: t('footer.privacy') },
    { to: '/terms', label: t('footer.terms') },
  ];

  return (
    <footer className="bg-charcoal text-ivory">
      <div className="container-forma pb-8 pt-16 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-6 max-w-sm text-[0.88rem] leading-relaxed text-ivory/55">{t('footer.tagline')}</p>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer noopener"
              className="mt-7 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ivory/70 transition-colors hover:text-ivory"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
              </svg>
              {t('footer.instagram')}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h2 className="field-label !text-ivory/40">{t('footer.exploreTitle')}</h2>
              <ul className="mt-4 space-y-2.5">
                {explore.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-[0.86rem] text-ivory/65 transition-colors duration-300 hover:text-ivory">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="field-label !text-ivory/40">{t('footer.careTitle')}</h2>
              <ul className="mt-4 space-y-2.5">
                {care.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-[0.86rem] text-ivory/65 transition-colors duration-300 hover:text-ivory">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="field-label !text-ivory/40">{t('footer.studioTitle')}</h2>
              <address className="mt-4 space-y-3 not-italic text-[0.86rem] leading-relaxed text-ivory/65">
                <p>{t('footer.address')}</p>
                <p>
                  <a href={`mailto:${t('footer.email')}`} className="transition-colors hover:text-ivory">
                    {t('footer.email')}
                  </a>
                </p>
                <p dir="ltr" className="inline-block">
                  <a href="tel:+212522000000" className="transition-colors hover:text-ivory">
                    {t('footer.phone')}
                  </a>
                </p>
                <p className="text-ivory/40">{t('footer.hours')}</p>
              </address>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-ivory/10 pt-6 text-[0.72rem] text-ivory/40 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-5">
            <p>{t('footer.rights', { year })}</p>
            <span aria-hidden="true" className="hidden h-3 w-px bg-ivory/15 sm:block" />
            <p>{t('footer.made')}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span>{t('footer.legalNote')}</span>
            <LanguageSwitcher light />
          </div>
        </div>
      </div>
    </footer>
  );
}
