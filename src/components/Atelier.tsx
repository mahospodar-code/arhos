import { Container, Quiet, Reveal, SectionHead } from './ui';

const VALUES = [
  'Logika dispozície',
  'Prirodzené svetlo',
  'Trvácne materiály',
  'Detail, ktorý cítiť',
];

const FAQ = [
  {
    q: 'Koľko stojí projekt rodinného domu?',
    a: 'Cena závisí od veľkosti a zložitosti zadania. Po úvodnej konzultácii dostanete konkrétnu ponuku s pevným rozsahom — vopred a bez záväzkov.',
  },
  {
    q: 'Ako dlho trvá návrh domu?',
    a: 'Štúdia obvykle niekoľko týždňov, kompletná dokumentácia s povoleniami niekoľko mesiacov. Presný harmonogram si povieme hneď na začiatku.',
  },
  {
    q: 'Vybavíte aj stavebné povolenie?',
    a: 'Áno. Inžiniering a komunikáciu s úradmi preberáme za vás — od vyjadrení správcov sietí až po právoplatné stavebné povolenie.',
  },
  {
    q: 'Navrhujete aj samostatné interiéry?',
    a: 'Áno, interiér riešime aj bez projektu domu — od dispozície cez materiály po výkresy atypického nábytku pre stolárov.',
  },
  {
    q: 'Kde pôsobíte?',
    a: 'Michalovce, Košice a Bratislava sú náš domáci región, po dohode pracujeme po celom Slovensku.',
  },
];

export default function Atelier() {
  return (
    <section id="atelier" className="scroll-mt-20 bg-paper2/50 py-24 md:py-32">
      <Container>
        <SectionHead
          label="Ateliér"
          title={
            <>
              Racionálna architektúra. Autentický interiér. <Quiet>Nadčasový dizajn.</Quiet>
            </>
          }
        />
        <div className="mt-16 grid grid-cols-12 gap-y-14 md:gap-x-10">
          <div className="col-span-12 lg:col-span-5">
            <Reveal>
              <p className="max-w-[48ch] text-[16.5px] leading-relaxed text-ink/80">
                Sme architektonický ateliér pôsobiaci v Michalovciach, Košiciach a Bratislave.
                Uprednostňujeme overené princípy pred krátkodobým efektom — tvoríme architektúru
                postavenú na logike, trvácnych materiáloch a prirodzenom svetle.
              </p>
              <p className="mt-6 font-disp text-xl leading-snug text-ink">
                Kvalitný priestor nepotrebuje vysvetľovanie. Stačí v ňom byť.
              </p>
            </Reveal>
            <Reveal className="mt-12">
              <ul>
                {VALUES.map((v) => (
                  <li key={v} className="border-t border-line py-4 font-disp text-lg">
                    {v}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <h3 className="label mb-6">Časté otázky</h3>
              {FAQ.map((f) => (
                <details key={f.q} className="faq group border-t border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 transition-colors hover:text-acc active:text-acc">
                    <span className="font-disp text-[16.5px]">{f.q}</span>
                    <span className="faq-x relative h-4 w-4 shrink-0 text-ink/50" aria-hidden>
                      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-mut">{f.a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
