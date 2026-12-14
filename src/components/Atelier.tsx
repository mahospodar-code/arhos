import { Link } from 'react-router-dom';
import { caption, photo, photoId } from '../data/photos';
import { sections } from '../data/translations';
import { useLanguage } from '../hooks/useLanguage';
import { Arrow, Container, Reveal } from './ui';

export default function Atelier() {
  const { t, projects } = useLanguage();
  const detail = projects.flatMap((p) => p.images).find((src) => photoId(src) === 'ejl0lhplyjcctv2gm04k');
  return (
    <section id="atelier" className="page-section bg-paper2/70">
      <Container className="grid items-center gap-y-12 md:grid-cols-12 md:gap-x-[3vw]">
        <Reveal
          className={
            detail ? 'md:col-span-6 md:col-start-7 md:row-start-1' : 'md:col-span-8 md:col-start-2'
          }
        >
          <h2 className="eyebrow">{t(sections[1])}</h2>
          <p className="mt-9 max-w-[25ch] font-disp text-[clamp(2rem,3.35vw,4.2rem)] leading-[1.09] tracking-[-.036em]">
            {t({
              sk: 'V ateliéri ARHOS navrhujeme rodinné domy, rekonštrukcie a interiéry.',
              en: 'ARHOS is an architecture studio working on houses, renovations and interiors.',
            })}
          </p>
          <p className="mt-7 max-w-[49ch] text-base leading-relaxed text-mut md:text-lg">
            {t({
              sk: 'Pri prvej obhliadke nás zaujíma, kam ráno dopadá slnko a čo vidno od susedov. Pri prvom rozhovore zase, kde doma trávite najviac času. Oboje sa premietne už do prvej skice.',
              en: 'On our first site visit we look at where the morning sun falls and what the neighbours can see. At our first meeting we ask where you spend most of your time at home. Both shape the first sketch.',
            })}
          </p>
          <p className="mt-5 max-w-[49ch] text-base leading-relaxed text-mut md:text-lg">
            {t({
              sk: 'Stretnúť sa môžeme v Michalovciach, Košiciach a Bratislave. Po dohode pracujeme po celom Slovensku.',
              en: 'We meet clients in Michalovce, Košice and Bratislava and take on projects throughout Slovakia.',
            })}
          </p>
          <Link to="/#kontakt" className="text-link mt-7">
            {t({ sk: 'Napísať do ateliéru', en: 'Contact the studio' })} <Arrow className="-rotate-45" />
          </Link>
        </Reveal>
        {detail && (
          <Reveal clip className="md:col-span-5 md:row-start-1">
            <img
              {...photo(detail, '(min-width: 768px) 40vw, 100vw')}
              loading="lazy"
              alt={t(caption(detail)!)}
              className="aspect-square w-full object-cover md:aspect-[4/5]"
            />
          </Reveal>
        )}
      </Container>
    </section>
  );
}
