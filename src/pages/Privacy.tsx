import type { ReactNode } from 'react';
import { CONSENT_OPEN_EVENT } from '../analytics';
import { Container } from '../components/ui';
import { SITE } from '../data/site';
import { labels } from '../data/translations';
import { useMeta } from '../hooks/useMeta';
import { useLanguage } from '../hooks/useLanguage';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-y-4 border-t border-line py-10 md:grid-cols-3 md:gap-x-10">
      <h2 className="font-disp text-2xl tracking-tight">{title}</h2>
      <div className="flex max-w-[66ch] flex-col gap-4 leading-relaxed text-ink/80 md:col-span-2">
        {children}
      </div>
    </section>
  );
}

export default function Privacy() {
  const { t } = useLanguage();
  const intro = t({
    sk: 'Zbierame len to, čo potrebujeme na odpoveď na váš dopyt. Návštevnosť meriame iba s vaším súhlasom.',
    en: 'We collect the information needed to respond to your enquiry. We only measure visits with your consent.',
  });
  useMeta({
    title: t(labels.privacy) + ' — ARHOS',
    description: intro,
    path: '/ochrana-sukromia',
    image: 'https://www.arhos.sk/logo-arhos.svg',
  });

  return (
    <article className="pt-32 pb-24 md:pt-40">
      <Container>
        <h1 className="headline">{t(labels.privacy)}</h1>
        <p className="my-12 max-w-[60ch] text-lg leading-relaxed text-mut">{intro}</p>
        <Block title={t({ sk: 'Kto údaje spracúva', en: 'Data controller' })}>
          <p>
            {SITE.operator}
            <br />
            <a href={'mailto:' + SITE.email} className="hit underline underline-offset-2">
              {SITE.email}
            </a>
            <br />
            <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
          </p>
        </Block>
        <Block title={t({ sk: 'Kontaktný formulár', en: 'Contact form' })}>
          <p>
            {t({
              sk: 'Meno, e-mail, telefón (nepovinný), typ projektu a text správy použijeme na odpoveď na váš dopyt a na prípravu ponuky. Právnym základom je rokovanie o zmluve na vašu žiadosť (čl. 6 ods. 1 písm. b) GDPR).',
              en: 'We use your name, email, optional phone number, project type and message to answer your enquiry and prepare a proposal. The legal basis is taking steps at your request before entering into a contract (Article 6(1)(b) GDPR).',
            })}
          </p>
          <p>
            {t({
              sk: 'Ak zmluva nevznikne, údaje vymažeme najneskôr 12 mesiacov od poslednej komunikácie. Ak vznikne, uchovávame ich počas trvania zákazky a lehôt, ktoré nám ukladajú predpisy.',
              en: 'If we do not enter into a contract, we delete your information within 12 months of our last contact. Otherwise we keep it for the duration of the project and any additional period required by law.',
            })}
          </p>
        </Block>
        <Block title={t({ sk: 'Nastavenia prehliadača', en: 'Browser preferences' })}>
          <p>
            {t({
              sk: 'V prehliadači si pamätáme zvolený jazyk a vaše rozhodnutie o meraní návštevnosti. Iba pri správe portfólia ukladáme aj rozpracovaný koncept. Prihlásenie správcu používa zabezpečenú cookie s platnosťou dve hodiny.',
              en: 'Your browser stores your language and analytics preferences. Only the portfolio editor stores a local draft. The administrator signs in with a secure cookie that expires after two hours.',
            })}
          </p>
        </Block>
        <Block title={t({ sk: 'Meranie návštevnosti', en: 'Analytics' })}>
          <p>
            {t({
              sk: 'Google Analytics sa načíta až potom, čo kliknete na „Súhlasím“ (čl. 6 ods. 1 písm. a) GDPR). Uloží cookies _ga a _ga_* s platnosťou do 2 rokov. Bez súhlasu nemeriame nič.',
              en: 'Google Analytics loads only if you select “Accept” (Article 6(1)(a) GDPR). It sets _ga and _ga_* cookies for up to two years. We do not measure visits without your consent.',
            })}
          </p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
            className="hit cursor-pointer self-start underline underline-offset-2 hover:text-accdeep"
          >
            {t(labels.settings)}
          </button>
        </Block>
        <Block title={t({ sk: 'Kto ďalší k údajom pristupuje', en: 'Other parties with access' })}>
          <p>
            {t({
              sk: 'Formspree (doručenie správy z formulára), Google (e-mailová schránka a so súhlasom Google Analytics) Cloudinary (pôvodné fotografie) a Vercel (prevádzka webu a doručovanie nových fotografií). Títo poskytovatelia môžu údaje spracúvať aj mimo EÚ. Prenos zabezpečujú zárukami podľa kapitoly V GDPR. Údaje nepredávame ani nepoužívame na reklamu.',
              en: 'Formspree delivers messages, Google provides email and, with consent, analytics, Cloudinary stores earlier photographs and Vercel hosts the website and serves new images. These providers may process information outside the EU using safeguards under Chapter V GDPR. We do not sell your information or use it for advertising.',
            })}
          </p>
        </Block>
        <Block title={t({ sk: 'Vaše práva', en: 'Your rights' })}>
          <p>
            {t({
              sk: 'Máte právo na prístup k údajom, ich opravu, vymazanie, obmedzenie spracúvania, prenosnosť a právo namietať. Súhlas s meraním môžete kedykoľvek odvolať. Stačí napísať na ',
              en: 'You have the right to access, correct, erase, restrict processing of and transfer your information, and to object to processing. You may withdraw analytics consent at any time. Contact us at ',
            })}
            {SITE.email}.
          </p>
          <p>
            {t({
              sk: 'Sťažnosť môžete podať Úradu na ochranu osobných údajov SR (dataprotection.gov.sk).',
              en: 'You may lodge a complaint with the Slovak Office for Personal Data Protection (dataprotection.gov.sk).',
            })}
          </p>
        </Block>
      </Container>
    </article>
  );
}
