import type { ReactNode } from 'react';
import { CONSENT_OPEN_EVENT } from '../analytics';
import { Container } from '../components/ui';
import { SITE } from '../data/site';
import { useMeta } from '../hooks/useMeta';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-12 gap-y-4 border-t border-line py-10 md:gap-x-10">
      <h2 className="col-span-12 font-disp text-xl leading-snug md:col-span-4">{title}</h2>
      <div className="col-span-12 flex max-w-[66ch] flex-col gap-4 text-[16px] leading-relaxed text-ink/80 md:col-span-8">
        {children}
      </div>
    </section>
  );
}

export default function Privacy() {
  useMeta({
    title: 'Ochrana súkromia — ARHOS ateliér',
    description:
      'Aké osobné údaje ateliér ARHOS spracúva pri kontaktnom formulári a meraní návštevnosti, prečo, ako dlho a aké máte práva.',
    path: '/ochrana-sukromia',
  });

  return (
    <article className="pt-[120px] pb-24 md:pt-[150px]">
      <Container>
        <p className="label">Ochrana súkromia</p>
        <h1 className="mt-8 max-w-[20ch] font-disp text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.02] tracking-[-0.02em] [text-wrap:balance]">
          Aké údaje od vás máme a prečo.
        </h1>
        <p className="mt-8 max-w-[60ch] text-[17px] leading-relaxed text-mut">
          Zbierame len to, čo potrebujeme na odpoveď na váš dopyt. Návštevnosť meriame iba s
          vaším súhlasom.
        </p>

        <div className="mt-16">
          <Block title="Kto údaje spracúva">
            <p>
              {SITE.operator}
              <br />
              E-mail:{' '}
              <a href={`mailto:${SITE.email}`} className="hit underline underline-offset-2">
                {SITE.email}
              </a>
              , telefón: {SITE.phoneDisplay}
            </p>
          </Block>

          <Block title="Kontaktný formulár">
            <p>
              Meno, e-mail, telefón (nepovinný), typ projektu a text správy použijeme na odpoveď
              na váš dopyt a na prípravu ponuky. Právnym základom je rokovanie o zmluve na vašu
              žiadosť (čl. 6 ods. 1 písm. b) GDPR).
            </p>
            <p>
              Ak zmluva nevznikne, údaje vymažeme najneskôr 12 mesiacov od poslednej
              komunikácie. Ak vznikne, uchovávame ich počas trvania zákazky a lehôt, ktoré nám
              ukladajú predpisy.
            </p>
          </Block>

          <Block title="Meranie návštevnosti">
            <p>
              Google Analytics sa načíta až potom, čo kliknete na „Súhlasím“ (čl. 6 ods. 1 písm.
              a) GDPR). Uloží cookies <code className="text-[14px]">_ga</code> a{' '}
              <code className="text-[14px]">_ga_*</code> s platnosťou do 2 rokov. Bez súhlasu
              nemeriame nič.
            </p>
            <p>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
                className="hit cursor-pointer underline underline-offset-2 hover:text-acc"
              >
                Zmeniť nastavenie súhlasu
              </button>
            </p>
          </Block>

          <Block title="Kto ďalší k údajom pristupuje">
            <p>
              Formspree (doručenie správy z formulára), Google (e-mailová schránka a, so
              súhlasom, Google Analytics) a Vercel (prevádzka webu). Títo poskytovatelia môžu
              údaje spracúvať aj mimo EÚ; prenos zabezpečujú zárukami podľa kapitoly V GDPR.
              Údaje nepredávame ani nepoužívame na reklamu.
            </p>
          </Block>

          <Block title="Vaše práva">
            <p>
              Máte právo na prístup k údajom, ich opravu, vymazanie, obmedzenie spracúvania,
              prenosnosť a právo namietať. Súhlas s meraním môžete kedykoľvek odvolať. Stačí
              napísať na {SITE.email}.
            </p>
            <p>
              Sťažnosť môžete podať Úradu na ochranu osobných údajov SR (dataprotection.gov.sk).
            </p>
          </Block>
        </div>
      </Container>
    </article>
  );
}
