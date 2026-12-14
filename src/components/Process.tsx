import { labels } from '../data/translations';
import { useLanguage } from '../hooks/useLanguage';
import { Container } from './ui';

const groups = [
  {
    label: labels.process,
    items: [
      [
        { sk: '01   Úvodná konzultácia', en: '01   First meeting' },
        {
          sk: 'Prejdeme si vaše predstavy, miesto a rozpočet. Po stretnutí dostanete návrh rozsahu prác, cenu a harmonogram.',
          en: 'We discuss the site, your ideas and the budget. After the meeting we send a proposed scope, fee and timeline.',
        },
      ],
      [
        { sk: '02   Štúdia', en: '02   Concept design' },
        {
          sk: 'Nad pôdorysmi a vizualizáciami si spoločne overíme, ako budete jednotlivé miestnosti používať. Návrh upravíme podľa pripomienok.',
          en: 'We use plans and visualisations to walk through how you will use each room. Your comments inform the next draft.',
        },
      ],
      [
        { sk: '03   Povolenia', en: '03   Approvals' },
        {
          sk: 'Pripravíme potrebné podklady, oslovíme správcov sietí a zabezpečíme komunikáciu s úradmi.',
          en: 'We prepare the paperwork, contact utility providers and liaise with the authorities.',
        },
      ],
      [
        { sk: '04   Realizačný projekt', en: '04   Construction drawings' },
        {
          sk: 'Do výkresov doplníme skladby konštrukcií a detaily spojov. Zhotovitelia dostanú rovnaký výkaz výmer, aby ste vedeli porovnať ich ponuky.',
          en: 'We detail junctions and build-ups. Each contractor receives the same bill of quantities so that quotes are comparable.',
        },
      ],
      [
        { sk: '05   Autorský dozor', en: '05   Site visits' },
        {
          sk: 'Na stavbe kontrolujeme súlad s projektom. Spolu s remeselníkmi riešime vzorky materiálov aj detaily, ktoré treba prispôsobiť na mieste.',
          en: 'We check the work against the drawings and review samples and details with the trades on site.',
        },
      ],
    ],
  },
  {
    label: { sk: 'Časté otázky', en: 'Questions' },
    items: [
      [
        { sk: 'Koľko stojí projekt domu?', en: 'How much does a project cost?' },
        {
          sk: 'Cena sa odvíja od veľkosti, zložitosti a rozsahu dokumentácie. Po úvodnom rozhovore vám pošleme nezáväznú ponuku s cenou za každú fázu.',
          en: 'Fees depend on size, complexity and the documentation you need. After our first conversation we send a no-obligation proposal with fees for each stage.',
        },
      ],
      [
        { sk: 'Ako dlho trvá návrh?', en: 'How long does design take?' },
        {
          sk: 'Na štúdiu zvyčajne potrebujeme niekoľko týždňov. Dokumentácia s povoleniami trvá niekoľko mesiacov. Termíny dohodneme na začiatku.',
          en: 'Concept design usually takes a few weeks. Documentation and approvals take several months. We agree on a timeline at the outset.',
        },
      ],
      [
        { sk: 'Vybavíte aj povolenia?', en: 'Do you handle permits?' },
        {
          sk: 'Áno. Môžete nám zveriť celý proces od vyjadrení správcov sietí po vybavenie povolení.',
          en: 'Yes. We can handle the process from utility statements through to permits.',
        },
      ],
      [
        { sk: 'Môžem si objednať iba interiér?', en: 'Can I commission an interior alone?' },
        {
          sk: 'Áno. Navrhujeme aj samostatné interiéry bytov a domov vrátane nábytku na mieru.',
          en: 'Yes. We design interiors for existing flats and houses, including bespoke furniture.',
        },
      ],
      [
        { sk: 'Kde pôsobíte?', en: 'Where do you work?' },
        {
          sk: 'Najčastejšie v Michalovciach, Košiciach a Bratislave. Po dohode prídeme aj inde na Slovensku.',
          en: 'Most of our work is in Michalovce, Košice and Bratislava. We travel throughout Slovakia by arrangement.',
        },
      ],
    ],
  },
];

export default function Process() {
  const { t } = useLanguage();
  return (
    <section id="proces" className="scroll-mt-24 pb-24 md:pb-36">
      <Container className="grid gap-14 md:grid-cols-2 md:gap-[7vw]">
        {groups.map(({ label, items }) => (
          <div key={label.sk}>
            <h2 className="eyebrow mb-7">{t(label)}</h2>
            {items.map(([question, answer]) => (
              <details key={question.sk} className="faq border-t border-line last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-disp text-xl tracking-tight whitespace-pre-wrap transition-colors hover:text-accdeep md:text-2xl">
                  {t(question)}{' '}
                  <span className="faq-x font-body text-2xl font-light" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="max-w-[52ch] pb-7 leading-relaxed text-mut">{t(answer)}</p>
              </details>
            ))}
          </div>
        ))}
      </Container>
    </section>
  );
}
