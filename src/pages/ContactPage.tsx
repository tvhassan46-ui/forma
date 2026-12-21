import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Reveal } from '../components/ui/Reveal';
import { useLanguage } from '../i18n/LanguageContext';

type Errors = Partial<Record<'name' | 'email' | 'message', string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = t('checkout.errorRequired');
    if (!EMAIL_RE.test(form.email.trim())) next.email = t('checkout.errorEmail');
    if (form.message.trim().length < 10) next.message = t('checkout.errorRequired');
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setSent(false);
      const first = Object.keys(next)[0];
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    const subject = encodeURIComponent(form.subject.trim() || 'FORMA — A note from the website');
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()}\n${form.email.trim()}`);
    window.location.href = `mailto:hello@forma.ma?subject=${subject}&body=${body}`;
    setSent(true);
  }

  const field = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="page-enter bg-ivory">
      <header className="border-b border-charcoal/10">
        <div className="container-forma grid gap-8 pb-12 pt-12 md:pt-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-taupe">{t('contact.eyebrow')}</p>
            <h1 className="display-lg mt-5 max-w-3xl">{t('contact.title')}</h1>
          </div>
          <p className="max-w-md text-[0.92rem] leading-relaxed text-charcoal/60 lg:col-span-4 lg:pb-2">{t('contact.body')}</p>
        </div>
      </header>

      <div className="container-forma grid gap-12 py-14 md:py-20 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow text-taupe">{t('contact.studioTitle')}</p>
          <address className="mt-7 space-y-6 not-italic">
            <div className="flex items-start gap-4">
              <MapPin size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-taupe" />
              <div>
                <p className="field-label">{t('contact.studioTitle')}</p>
                <p className="max-w-xs text-[0.92rem] leading-relaxed text-charcoal/75">{t('contact.address')}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-taupe" />
              <div>
                <p className="field-label">{t('contact.emailLabel')}</p>
                <a href={`mailto:${t('contact.email')}`} className="text-[0.92rem] text-charcoal/75 underline decoration-charcoal/20 underline-offset-4 transition-colors hover:text-taupe">
                  {t('contact.email')}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-taupe" />
              <div>
                <p className="field-label">{t('checkout.phone')}</p>
                <a href="tel:+212522000000" dir="ltr" className="inline-block text-[0.92rem] text-charcoal/75 underline decoration-charcoal/20 underline-offset-4 transition-colors hover:text-taupe">
                  {t('contact.phone')}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-taupe" />
              <div>
                <p className="field-label">{t('contact.hoursLabel')}</p>
                <p className="max-w-xs text-[0.92rem] leading-relaxed text-charcoal/75">{t('contact.hours')}</p>
              </div>
            </div>
          </address>
          <div className="img-zoom mt-10 hidden bg-mist lg:block">
            <img src="/images/ambient/story-materials.webp" alt={t('story.imageMaterialsAlt')} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-6 lg:col-start-7">
          <div className="border border-charcoal/10 bg-white/50 p-6 sm:p-8 md:p-10">
            <h2 className="display-md">{t('contact.formTitle')}</h2>
            {sent && (
              <p role="status" aria-live="polite" className="mt-5 border border-taupe/30 bg-ivory px-4 py-3 text-[0.86rem] leading-relaxed text-charcoal/75">
                {t('contact.success')}
              </p>
            )}
            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label">
                    {t('contact.name')}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => field('name', event.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="field"
                  />
                  {errors.name && <p id="contact-name-error" className="field-error">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="contact-email" className="field-label">
                    {t('contact.emailLabel')}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={form.email}
                    onChange={(event) => field('email', event.target.value)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="field"
                  />
                  {errors.email && <p id="contact-email-error" className="field-error">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="field-label">
                  {t('contact.subject')} <span className="normal-case tracking-normal opacity-60">({t('common.optional')})</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(event) => field('subject', event.target.value)}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="field-label">
                  {t('contact.message')}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(event) => field('message', event.target.value)}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="field resize-y"
                />
                {errors.message && <p id="contact-message-error" className="field-error">{errors.message}</p>}
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button type="submit" className="btn btn-dark">
                  {t('contact.send')}
                </button>
                <p className="max-w-xs text-[0.72rem] leading-relaxed text-charcoal/45">{t('contact.mailtoNote')}</p>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
