import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="page-enter flex min-h-[62vh] items-center bg-ivory">
      <div className="container-narrow text-center">
        <p className="eyebrow text-taupe">{t('notFound.eyebrow')}</p>
        <h1 className="display-lg mt-5">{t('notFound.title')}</h1>
        <p className="mx-auto mt-5 max-w-md text-[0.92rem] text-charcoal/60">{t('notFound.body')}</p>
        <Link to="/" className="btn btn-dark mt-8">
          <ArrowLeft size={14} strokeWidth={1.6} className="arrow-icon" />
          {t('notFound.cta')}
        </Link>
      </div>
    </div>
  );
}
