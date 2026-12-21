import { useLanguage } from '../../i18n/LanguageContext';
import type { Lang } from '../../types';
import { cx } from '../../lib/format';

const OPTIONS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'AR' },
];

export function LanguageSwitcher({
  light = false,
  className,
  showLabel = false,
}: {
  light?: boolean;
  className?: string;
  showLabel?: boolean;
}) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className={cx('flex items-center gap-3', className)}>
      {showLabel && (
        <span className={cx('text-[0.6rem] font-semibold uppercase tracking-[0.24em]', light ? 'text-ivory/50' : 'text-charcoal/45')}>
          {t('footer.langLabel')}
        </span>
      )}
      <div
        role="group"
        aria-label={t('common.language')}
        className={cx('flex items-center gap-1 text-[0.66rem] font-semibold tracking-[0.16em]')}
      >
        {OPTIONS.map((option, i) => (
          <span key={option.code} className="inline-flex items-center gap-1">
            {i > 0 && (
              <span aria-hidden="true" className={cx('px-0.5 text-[0.55rem]', light ? 'text-ivory/25' : 'text-charcoal/25')}>
                /
              </span>
            )}
            <button
              type="button"
              onClick={() => setLang(option.code)}
              aria-pressed={lang === option.code}
              aria-label={option.code === 'en' ? 'English' : option.code === 'fr' ? 'Français' : 'العربية'}
              className={cx(
                'px-0.5 py-1 transition-colors duration-300',
                lang === option.code
                  ? light
                    ? 'text-ivory underline decoration-taupe decoration-1 underline-offset-[5px]'
                    : 'text-charcoal underline decoration-taupe decoration-1 underline-offset-[5px]'
                  : light
                    ? 'text-ivory/45 hover:text-ivory'
                    : 'text-charcoal/45 hover:text-charcoal',
              )}
            >
              {option.label}
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
