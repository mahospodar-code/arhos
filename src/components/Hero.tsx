import { Link } from 'react-router-dom';
import { CTALink, Container, Dimension, Reveal, useMorphNavigate } from './ui';
import { areaLabel, cldFill, cover, featuredProject, withPlace } from '../data/site';

const featured = featuredProject;
// druhá fotka býva farebný záber exteriéru (titulná je ČB portrét); keď chýba, poslúži titulná
const heroSrc = featured && (featured.images[1] ?? cover(featured));

/** Hero je celý viditeľný hneď — žiadny reveal nad zlomom (LCP fotka nesmie čakať na observer). */
export default function Hero() {
  const morph = useMorphNavigate();
  return (
    <section className="relative pt-[120px] pb-4 md:pt-[150px] md:pb-8">
      <Container>
        <p className="label flex items-center gap-4">
          <span className="inline-block h-px w-10 bg-ink/40" aria-hidden />
          Architektonický ateliér — Michalovce · Košice · Bratislava
        </p>

        <div className="mt-8 grid grid-cols-12 items-end gap-y-10 md:gap-x-10">
          <h1 className="col-span-12 font-disp text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.98] tracking-[-0.025em] [text-wrap:balance] lg:col-span-8">
            Premyslené do detailu. Navrhnuté pre{' '}
            <span className="tracking-[-0.01em] text-acc">ľahký život.</span>
          </h1>
          <div className="col-span-12 lg:col-span-4">
            <p className="max-w-[44ch] text-[16.5px] leading-relaxed text-mut">
              Rodinné domy, interiéry a rekonštrukcie — od prvej skice po kolaudáciu. Bez
              katalógových kompromisov a bez improvizácie na stavbe.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <CTALink to="#kontakt">Nezáväzná konzultácia</CTALink>
              <CTALink to="#projekty" variant="ghost">
                Pozrieť projekty
              </CTALink>
            </div>
            <p className="label mt-5 !tracking-[0.18em]">Odpovieme do 24 hodín</p>
          </div>
        </div>

        {featured && heroSrc && (
          <Link
            to={`/projekt/${featured.id}`}
            onClick={(e) => morph(e, `/projekt/${featured.id}`)}
            className="group mt-14 block md:mt-20"
          >
            <figure>
              <div data-morph className="overflow-hidden bg-paper2">
                <picture>
                  <source media="(min-width: 768px)" srcSet={cldFill(heroSrc, 2000, '16:9')} />
                  <img
                    src={cldFill(heroSrc, 900, '4:5', 'south')}
                    alt={`${withPlace(featured)} — návrh ateliéru ARHOS`}
                    width={2000}
                    height={1125}
                    fetchPriority="high"
                    className="aspect-[4/5] w-full object-cover transition-[scale] duration-600 ease-[ease] motion-safe:group-hover:scale-[1.02] md:aspect-[16/9]"
                  />
                </picture>
              </div>
              <Reveal>
                <figcaption className="mt-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="label !tracking-[0.16em] transition-colors group-hover:!text-ink">
                      {withPlace(featured)}
                    </span>
                    <span className="label shrink-0 tabular-nums">{featured.year}</span>
                  </div>
                  {areaLabel(featured) && (
                    <Dimension value={areaLabel(featured)!} className="mt-3" />
                  )}
                </figcaption>
              </Reveal>
            </figure>
          </Link>
        )}
      </Container>
    </section>
  );
}
