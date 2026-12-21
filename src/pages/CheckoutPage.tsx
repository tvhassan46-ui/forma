import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, LoaderCircle, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/ui/Reveal';
import {
  createReference,
  getCheckoutProvider,
  getDeliveryFee,
} from '../checkout/checkoutService';
import type { DeliveryMethodId, OrderRequest } from '../checkout/types';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../i18n/LanguageContext';
import { cx, formatPrice } from '../lib/format';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,}$/;

type FormState = {
  email: string;
  phone: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
};

type FieldName = keyof FormState;
type Errors = Partial<Record<FieldName, string>>;

function InputField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  inputMode,
  optional,
  optionalLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  optional?: boolean;
  optionalLabel?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && optionalLabel && <span className="ms-1.5 normal-case tracking-normal opacity-60">({optionalLabel})</span>}
      </label>
      <input
        id={id}
        name={id.replace('checkout-', '')}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field"
      />
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  const { t, pick, lang } = useLanguage();
  const { lines, subtotal, count, openCart } = useCart();

  const [form, setForm] = useState<FormState>({
    email: '',
    phone: '',
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('standard');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<OrderRequest | null>(null);

  const deliveryFee = getDeliveryFee(deliveryMethod, subtotal);
  const total = subtotal + deliveryFee;

  function updateField(key: FieldName, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!EMAIL_RE.test(form.email.trim())) next.email = t('checkout.errorEmail');
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) next.phone = t('checkout.errorPhone');
    if (!form.fullName.trim()) next.fullName = t('checkout.errorRequired');
    if (!form.address.trim()) next.address = t('checkout.errorRequired');
    if (!form.city.trim()) next.city = t('checkout.errorRequired');

    setErrors(next);
    setSaveError(null);
    if (Object.keys(next).length > 0) {
      setFormError(t('checkout.errorSummary'));
      const first = Object.keys(next)[0] as FieldName;
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    setFormError(null);
    setSubmitting(true);
    const provider = getCheckoutProvider();
    const request: OrderRequest = {
      reference: createReference(),
      createdAt: new Date().toISOString(),
      status: 'request_saved',
      currency: 'MAD',
      customer: {
        ...form,
        email: form.email.trim(),
        phone: form.phone.trim(),
        fullName: form.fullName.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        country: t('checkout.countryValue'),
      },
      deliveryMethod,
      lines: lines.map((line) => {
        const color = line.product.colors.find((option) => option.id === line.colorId);
        const material = line.product.materialOptions?.find((option) => option.id === line.materialId);
        return {
          productId: line.productId,
          name: pick(line.product.name),
          color: color ? pick(color.name) : '—',
          material: material ? pick(material.name) : '—',
          quantity: line.quantity,
          unitPrice: line.product.price,
          lineTotal: line.lineTotal,
        };
      }),
      subtotal,
      delivery: deliveryFee,
      total,
      payment: { provider: provider.id, status: 'not_connected' },
    };

    try {
      const result = await provider.submitOrderRequest(request);
      setSubmitted(result.request);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    } catch {
      setSaveError(t('checkout.errorSave'));
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="page-enter bg-ivory">
        <div className="container-narrow max-w-3xl pb-24 pt-12 md:pb-32 md:pt-20">
          <div className="border border-charcoal/10 bg-white/55 p-6 text-center sm:p-10 md:p-14">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-taupe text-ivory">
              <Check size={24} strokeWidth={1.6} />
            </span>
            <p className="eyebrow mt-6 text-taupe">{t('checkout.successEyebrow')}</p>
            <h1 className="display-md mt-4">{t('checkout.successTitle')}</h1>
            <p className="mx-auto mt-4 max-w-xl text-[0.94rem] leading-relaxed text-charcoal/65">
              {t('checkout.successBody', { ref: submitted.reference })}
            </p>
            <p className="mt-2 text-[0.8rem] text-charcoal/50">{t('checkout.successNote')}</p>

            <div className="mx-auto mt-8 max-w-md border border-charcoal/10 bg-ivory p-5 text-start">
              <p className="field-label">{t('checkout.reference')}</p>
              <p dir="ltr" className="font-mono text-[0.95rem] font-medium tracking-[0.08em] text-charcoal">
                {submitted.reference}
              </p>
              <dl className="mt-5 space-y-2 border-t border-charcoal/10 pt-4 text-[0.86rem]">
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/55">{t('checkout.items', { count })}</dt>
                  <dd>{formatPrice(submitted.subtotal, lang)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/55">{t('checkout.delivery')}</dt>
                  <dd>{submitted.delivery === 0 ? t('checkout.freeLabel') : formatPrice(submitted.delivery, lang)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-charcoal/10 pt-2.5 text-[0.95rem] font-medium">
                  <dt>{t('checkout.total')}</dt>
                  <dd>{formatPrice(submitted.total, lang)}</dd>
                </div>
              </dl>
            </div>

            <p className="mx-auto mt-6 max-w-lg border border-taupe/25 bg-mist/50 px-4 py-3 text-[0.76rem] leading-relaxed text-charcoal/60">
              {t('checkout.demoTag')}
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/shop" className="btn btn-dark">
                {t('checkout.back')}
              </Link>
              <button type="button" onClick={openCart} className="btn btn-outline-dark">
                <ShoppingBag size={14} strokeWidth={1.5} />
                {t('cart.viewBag')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="page-enter bg-ivory">
        <div className="container-narrow flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-charcoal/12 text-taupe">
            <ShoppingBag size={24} strokeWidth={1.2} />
          </span>
          <p className="eyebrow mt-6 text-taupe">{t('checkout.eyebrow')}</p>
          <h1 className="display-md mt-4">{t('checkout.emptyTitle')}</h1>
          <p className="mt-3 max-w-sm text-[0.92rem] text-charcoal/60">{t('checkout.emptyBody')}</p>
          <Link to="/shop" className="btn btn-dark mt-8">
            <ArrowLeft size={14} strokeWidth={1.6} className="arrow-icon" />
            {t('checkout.backToShop')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter bg-ivory">
      <div className="container-forma pb-24 pt-10 md:pt-16">
        <header className="max-w-3xl">
          <p className="eyebrow text-taupe">{t('checkout.eyebrow')}</p>
          <h1 className="display-lg mt-4">{t('checkout.title')}</h1>
          <p className="mt-5 max-w-xl text-[0.94rem] leading-relaxed text-charcoal/65">{t('checkout.body')}</p>
          <p className="mt-5 inline-flex items-start gap-2.5 border border-taupe/30 bg-mist/55 px-3.5 py-2.5 text-[0.74rem] leading-relaxed text-charcoal/70">
            <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-taupe" />
            {t('checkout.demoTag')}
          </p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <form onSubmit={handleSubmit} noValidate className="space-y-10 lg:col-span-7">
            {(formError || saveError) && (
              <div role="alert" className="border border-[#a24936]/30 bg-[#fbf0ec] px-4 py-3 text-[0.84rem] text-[#8c3a29]">
                {formError && <p>{formError}</p>}
                {saveError && <p>{saveError}</p>}
              </div>
            )}

            <section aria-labelledby="checkout-contact-title">
              <div className="flex items-baseline gap-3 border-b border-charcoal/12 pb-3">
                <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-taupe">01</span>
                <h2 id="checkout-contact-title" className="display-sm">
                  {t('checkout.contactTitle')}
                </h2>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <InputField
                  id="checkout-email"
                  label={t('checkout.email')}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={form.email}
                  onChange={(value) => updateField('email', value)}
                  error={errors.email}
                />
                <InputField
                  id="checkout-phone"
                  label={t('checkout.phone')}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  optional
                  optionalLabel={t('common.optional')}
                  value={form.phone}
                  onChange={(value) => updateField('phone', value)}
                  error={errors.phone}
                />
              </div>
            </section>

            <section aria-labelledby="checkout-delivery-title">
              <div className="flex items-baseline gap-3 border-b border-charcoal/12 pb-3">
                <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-taupe">02</span>
                <h2 id="checkout-delivery-title" className="display-sm">
                  {t('checkout.deliveryTitle')}
                </h2>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <InputField
                    id="checkout-fullName"
                    label={t('checkout.fullName')}
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(value) => updateField('fullName', value)}
                    error={errors.fullName}
                  />
                </div>
                <div className="sm:col-span-2">
                  <InputField
                    id="checkout-address"
                    label={t('checkout.address')}
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(value) => updateField('address', value)}
                    error={errors.address}
                  />
                </div>
                <InputField
                  id="checkout-city"
                  label={t('checkout.city')}
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(value) => updateField('city', value)}
                  error={errors.city}
                />
                <InputField
                  id="checkout-postalCode"
                  label={t('checkout.postal')}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  optional
                  optionalLabel={t('common.optional')}
                  value={form.postalCode}
                  onChange={(value) => updateField('postalCode', value)}
                  error={errors.postalCode}
                />
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-country" className="field-label">
                    {t('checkout.country')}
                  </label>
                  <input id="checkout-country" type="text" value={t('checkout.countryValue')} readOnly aria-readonly="true" className="field cursor-default !bg-mist/50 text-charcoal/70" />
                </div>
              </div>
            </section>

            <section aria-labelledby="checkout-method-title">
              <div className="flex items-baseline gap-3 border-b border-charcoal/12 pb-3">
                <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-taupe">03</span>
                <h2 id="checkout-method-title" className="display-sm">
                  {t('checkout.methodTitle')}
                </h2>
              </div>
              <div role="radiogroup" aria-labelledby="checkout-method-title" className="mt-5 grid gap-3">
                {(['standard', 'whiteGlove'] as DeliveryMethodId[]).map((method) => {
                  const active = deliveryMethod === method;
                  const fee = getDeliveryFee(method, subtotal);
                  return (
                    <button
                      key={method}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setDeliveryMethod(method)}
                      className={cx(
                        'flex items-start gap-3 border p-4 text-start transition-colors duration-300',
                        active ? 'border-charcoal bg-white/75' : 'border-charcoal/15 hover:border-charcoal/40',
                      )}
                    >
                      <span className={cx('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border', active ? 'border-charcoal' : 'border-charcoal/30')}>
                        {active && <span className="h-2 w-2 rounded-full bg-charcoal" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.88rem] font-semibold text-charcoal">
                          {method === 'standard' ? t('checkout.standard') : t('checkout.whiteGlove')}
                        </span>
                        <span className="mt-0.5 block text-[0.78rem] leading-relaxed text-charcoal/55">
                          {method === 'standard' ? t('checkout.standardDesc') : t('checkout.whiteGloveDesc')}
                        </span>
                      </span>
                      <span className="shrink-0 text-[0.8rem] font-medium text-charcoal">
                        {fee === 0 ? t('checkout.freeLabel') : formatPrice(fee, lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section aria-labelledby="checkout-payment-title">
              <div className="flex items-baseline gap-3 border-b border-charcoal/12 pb-3">
                <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-taupe">04</span>
                <h2 id="checkout-payment-title" className="display-sm">
                  {t('checkout.paymentTitle')}
                </h2>
              </div>
              <p className="mt-5 border border-charcoal/12 bg-mist/45 p-4 text-[0.86rem] leading-relaxed text-charcoal/65">{t('checkout.paymentNote')}</p>
            </section>

            <button type="submit" disabled={submitting} className="btn btn-dark min-h-[3.2rem] w-full sm:w-auto sm:min-w-72">
              {submitting ? (
                <>
                  <LoaderCircle size={15} strokeWidth={1.6} className="spin-slow" />
                  {t('checkout.placing')}
                </>
              ) : (
                <>
                  {t('checkout.place')}
                  <ArrowRight size={14} strokeWidth={1.6} className="arrow-icon" />
                </>
              )}
            </button>
          </form>

          <aside className="lg:col-span-5">
            <div className="border border-charcoal/10 bg-mist/55 p-5 md:p-7 lg:sticky lg:top-[130px]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="display-sm">{t('checkout.summaryTitle')}</h2>
                <button type="button" onClick={openCart} className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-taupe underline decoration-taupe/40 underline-offset-4 transition-colors hover:text-charcoal">
                  {t('cart.title')}
                </button>
              </div>

              <ul className="mt-5 divide-y divide-charcoal/10 border-y border-charcoal/10">
                {lines.map((line) => {
                  const color = line.product.colors.find((option) => option.id === line.colorId);
                  const material = line.product.materialOptions?.find((option) => option.id === line.materialId);
                  const variant = [color ? pick(color.name) : null, material ? pick(material.name) : null].filter(Boolean).join(' · ');
                  return (
                    <li key={line.key} className="flex gap-4 py-4">
                      <div className="relative h-[5.6rem] w-[4.3rem] shrink-0 bg-mist">
                        <img src={line.product.image} alt="" className="h-full w-full object-cover" />
                        <span className="absolute -end-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1 text-[0.6rem] font-semibold text-ivory">
                          {line.quantity}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="display-sm text-[1.15rem] leading-tight">{pick(line.product.name)}</p>
                        {variant && <p className="mt-1 text-[0.72rem] leading-relaxed text-charcoal/50">{variant}</p>}
                        <p className="mt-auto pt-2 text-[0.8rem] font-medium">{formatPrice(line.lineTotal, lang)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-5 space-y-3 text-[0.88rem]">
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/55">{t('checkout.items', { count })}</dt>
                  <dd>{formatPrice(subtotal, lang)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/55">{t('checkout.delivery')}</dt>
                  <dd>{deliveryFee === 0 ? t('checkout.freeLabel') : formatPrice(deliveryFee, lang)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-charcoal/12 pt-4">
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-charcoal/65">{t('checkout.total')}</dt>
                  <dd className="display-sm text-[1.55rem]">{formatPrice(total, lang)}</dd>
                </div>
              </dl>
              <p className="mt-4 text-[0.72rem] leading-relaxed text-charcoal/45">{t('common.currencyNote')}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
