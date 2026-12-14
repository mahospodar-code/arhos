import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { track } from '../analytics';
import { useLanguage } from '../hooks/useLanguage';
import { labels, sections } from '../data/translations';
import { Container, CTAButton, Arrow } from './ui';
import { SITE } from '../data/site';

const inputCls =
  'w-full rounded-none border-b border-paper/40 bg-transparent py-3 text-paper placeholder:text-paper/55 transition-colors focus:border-paper focus:outline-none';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}

const types = [
  { sk: 'Rodinný dom', en: 'House' },
  { sk: 'Rekonštrukcia', en: 'Renovation' },
  { sk: 'Interiér', en: 'Interior' },
  { sk: 'Komerčný priestor', en: 'Commercial space' },
  { sk: 'Iné', en: 'Other' },
];

export default function Contact() {
  const { t, language } = useLanguage();
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const location = useLocation();
  const prefill = (location.state as { typ?: string } | null)?.typ;
  const typ = types.find((item) => item.sk === prefill)?.sk ?? types[0].sk;
  const whatsapp =
    language === 'sk'
      ? SITE.whatsapp
      : 'https://wa.me/421910274925?text=' +
        encodeURIComponent('Hello, I am interested in a consultation.');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (!e.currentTarget.reportValidity()) return;
    setStatus('sending');
    try {
      const data = new FormData(e.currentTarget);
      if (data.get('_gotcha')) {
        setStatus('error');
        return;
      }
      const res = await fetch(SITE.formspree, {
        signal: AbortSignal.timeout(20000),
        credentials: 'omit',
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) track('generate_lead', { project_type: String(data.get('typ_projektu') ?? '') });
      setStatus(res.ok ? 'ok' : 'error');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="kontakt" className="page-section bg-ink text-paper">
      <Container className="grid gap-y-16 lg:grid-cols-2 lg:gap-x-[5vw]">
        <div>
          <h2 className="headline">{t(sections[3])}</h2>
          <p className="mt-8 max-w-[38ch] text-lg leading-relaxed text-paper/80">
            {t({
              sk: 'Napíšte nám, čo a kde plánujete. Do 24 hodín sa vám ozveme a dohodneme si nezáväznú konzultáciu.',
              en: 'Tell us what you have in mind and where. We’ll get back to you within 24 hours to arrange an initial consultation.',
            })}
          </p>
          <div className="mt-10 flex flex-col items-start font-disp text-[clamp(1.45rem,2.4vw,3rem)] leading-tight tracking-tight">
            <a href={'mailto:' + SITE.email} className="py-2 hover:underline">
              {SITE.email}
            </a>
            <a href={SITE.phoneHref} className="py-2 hover:underline">
              {SITE.phoneDisplay}
            </a>
          </div>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-link mt-4">
            WhatsApp <Arrow className="-rotate-45" />
          </a>
        </div>
        {status === 'ok' ? (
          <div role="status" className="enter-soft self-start border-t border-paper/40 pt-8">
            <p className="font-disp text-4xl">
              {t({ sk: 'Ďakujeme za správu.', en: 'Thank you for your message.' })}
            </p>
            <p className="mt-5 text-paper/80">
              {t({ sk: 'Ozveme sa vám do 24 hodín.', en: 'We’ll reply within 24 hours.' })}
            </p>
          </div>
        ) : (
          <form
            method="post"
            action={SITE.formspree}
            onSubmit={onSubmit}
            className="grid gap-x-8 gap-y-8 md:grid-cols-2"
          >
            <input name="_gotcha" tabIndex={-1} autoComplete="off" type="text" hidden />
            <Field label={t({ sk: 'Meno a priezvisko *', en: 'Full name *' })}>
              <input
                name="name"
                maxLength={120}
                pattern=".*\S.*"
                required
                autoComplete="name"
                className={inputCls}
              />
            </Field>
            <Field label={t({ sk: 'E-mail *', en: 'Email *' })}>
              <input
                name="email"
                maxLength={254}
                type="email"
                required
                autoComplete="email"
                className={inputCls}
              />
            </Field>
            <Field label={t({ sk: 'Telefón', en: 'Phone' })}>
              <input name="telefon" maxLength={32} type="tel" autoComplete="tel" className={inputCls} />
            </Field>
            <Field label={t({ sk: 'Typ projektu', en: 'Project type' })}>
              <select
                key={typ}
                name="typ_projektu"
                className={inputCls + ' cursor-pointer [&>option]:bg-ink'}
                defaultValue={typ}
              >
                {types.map((item) => (
                  <option key={item.sk} value={item.sk}>
                    {t(item)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label={t({ sk: 'Správa *', en: 'Message *' })}>
                <textarea
                  name="message"
                  maxLength={4000}
                  onChange={(event) =>
                    event.target.setCustomValidity(
                      event.target.value.trim() ? '' : t({ sk: 'Napíšte správu.', en: 'Enter a message.' }),
                    )
                  }
                  required
                  rows={4}
                  className={inputCls + ' resize-y'}
                  placeholder={t({
                    sk: 'Máme pozemok pri Košiciach a plánujeme…',
                    en: 'We have a plot near Košice and plan to…',
                  })}
                />
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-6 md:col-span-2">
              <CTAButton disabled={status === 'sending'}>
                {status === 'sending'
                  ? t({ sk: 'Odosielam…', en: 'Sending…' })
                  : t({ sk: 'Odoslať správu', en: 'Send message' })}
              </CTAButton>
              {status === 'error' && (
                <p role="alert" className="text-sm">
                  {t({
                    sk: 'Správu sa nepodarilo odoslať. Skúste to znova alebo napíšte na ',
                    en: 'Your message could not be sent. Please try again or email ',
                  })}
                  <a href={'mailto:' + SITE.email} className="underline">
                    {SITE.email}
                  </a>
                  .
                </p>
              )}
            </div>
            <p className="text-[13px] text-paper/70 md:col-span-2">
              {t({
                sk: 'Údaje použijeme len na odpoveď na váš dopyt. ',
                en: 'We use your details only to reply to your enquiry. ',
              })}
              <Link to="/ochrana-sukromia" className="underline underline-offset-2">
                {t(labels.privacy)}
              </Link>
            </p>
          </form>
        )}
      </Container>
    </section>
  );
}
