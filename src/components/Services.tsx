import { Link } from 'react-router-dom';
import { sections } from '../data/translations';
import { useLanguage } from '../hooks/useLanguage';
import { number } from './Pager';
import { Arrow, Container } from './ui';

const services = [
  {
    title: { sk: 'Architektonická štúdia', en: 'Concept design' },
    text: {
      sk: 'Overíme, čo umožňuje pozemok a miestne pravidlá. Pripravíme osadenie domu, pôdorysy, vizualizácie a prvý odhad nákladov.',
      en: 'We check the site and local constraints, then draw up a site plan, floor plans, visualisations and an initial cost estimate.',
    },
    type: 'Rodinný dom',
  },
  {
    title: { sk: 'Projekt domu', en: 'House design' },
    text: {
      sk: 'Štúdiu rozpracujeme do dokumentácie pre úrady aj pre stavbu. Zabezpečíme vyjadrenia a povolenia. Súčasťou realizačného projektu sú detaily a výkaz výmer na porovnanie ponúk.',
      en: 'We develop the concept into planning and construction drawings and handle approvals. Detailed drawings and a bill of quantities help you compare contractors’ quotes.',
    },
    type: 'Rodinný dom',
  },
  {
    title: { sk: 'Rekonštrukcia', en: 'Renovation' },
    text: {
      sk: 'Prejdeme s vami existujúci dom alebo byt. V pôdoryse ukážeme, čo má zmysel zachovať, kde otvoriť priestor a ako na pôvodné časti nadviazať novými.',
      en: 'We walk through the existing house or flat with you. Plans show what to keep, where to open up a room and how the new work will meet the old.',
    },
    type: 'Rekonštrukcia',
  },
  {
    title: { sk: 'Interiér a nábytok', en: 'Interiors and furniture' },
    text: {
      sk: 'Navrhneme dispozíciu, osvetlenie, povrchy aj nábytok na mieru. K vizualizáciám pripravíme výkresy pre stolárov a výber svietidiel a zariadenia.',
      en: 'We design layouts, lighting, finishes and fitted furniture. Alongside visualisations we prepare joinery drawings and select light fittings and furnishings.',
    },
    type: 'Interiér',
  },
];

export default function Services() {
  const { t } = useLanguage();
  return (
    <section id="sluzby" className="page-section">
      <Container>
        <h2 className="headline mb-10 md:mb-16">{t(sections[2])}</h2>
        {services.map(({ title, text, type }, i) => (
          <Link
            key={title.sk}
            to="/#kontakt"
            state={{ typ: type }}
            className="group grid grid-cols-12 items-baseline gap-y-4 border-t border-line py-7 transition-colors md:gap-x-[2vw] md:py-10"
          >
            <span className="col-span-2 text-sm text-mut md:col-span-1">{number(i + 1)}</span>
            <h3 className="col-span-9 font-disp text-[clamp(1.45rem,2.5vw,3rem)] leading-tight tracking-[-.035em] group-hover:text-accdeep md:col-span-5">
              {t(title)}
            </h3>
            <p className="col-span-10 col-start-3 max-w-[52ch] leading-relaxed text-mut md:col-span-5 md:col-start-7">
              {t(text)}
            </p>
            <span className="col-start-12 row-start-1 justify-self-end self-start pt-1">
              <span className="sr-only">{t({ sk: 'Kontaktovať ateliér', en: 'Contact the studio' })}</span>
              <Arrow className="-rotate-45 text-2xl transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 md:text-3xl" />
            </span>
          </Link>
        ))}
      </Container>
    </section>
  );
}
