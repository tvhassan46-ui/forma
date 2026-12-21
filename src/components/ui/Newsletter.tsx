import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus('error');
      return;
    }
    try {
      window.localStorage.setItem('forma-newsletter', JSON.stringify({ email: email.trim(), at: new Date().toISOString() }));
    } catch {
      // The success state still confirms the local preference for this visit.
    }
    setStatus('success');
  }

  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className="relative overflow-hidden bg-mist">
      <div aria-hidden="true" className="pointer-events-none absolute -end-24 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full border border-charcoal/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-10 top-1/2 h-[18rem] w-[18rem] -translate-y-1/2 rounded-full border border-charcoal/5" />
      <div className="container-narrow relative py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-taupe">{t('newsletter.eyebrow')}</p>
          <h2 id="newsletter-title" className="display-md mt-5 text-charcoal">
            {t('newsletter.title')}
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[0.92rem] leading-relaxed text-charcoal/65">{t('newsletter.body')}</p>

          {status === 'success' ? (
            <div role="status" aria-live="polite" className="mx-auto mt-9 flex max-w-lg items-center justify-center gap-3 border border-charcoal/10 bg-ivory px-6 py-5 text-sm text-charcoal">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-taupe text-ivory">
                <Check size={14} strokeWidth={1.8} />
              </span>
              <span>{t('newsletter.success')}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mx-auto mt-9 max-w-xl">
              <label htmlFor="newsletter-email" className="sr-only">
                {t('newsletter.label')}
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder={t('newsletter.placeholder')}
                  aria-invalid={status === 'error'}
                  aria-describedby={status === 'error' ? 'newsletter-error' : 'newsletter-privacy'}
                  className="field flex-1 !bg-transparent !border-x-0 !border-t-0 !border-b !border-charcoal/25 px-1 focus:!bg-transparent focus:!border-taupe"
                />
                <button type="submit" className="btn btn-dark shrink-0">
                  {t('newsletter.button')}
                  <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
                </button>
              </div>
              <div className="mt-3 min-h-6 text-start">
                {status === 'error' && (
                  <p id="newsletter-error" role="alert" className="text-[0.78rem] text-[#983f2e]">
                    {t('newsletter.error')}
                  </p>
                )}
              </div>
              <p id="newsletter-privacy" className="mt-1 text-[0.72rem] leading-relaxed text-charcoal/45">
                {t('newsletter.privacy')}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
