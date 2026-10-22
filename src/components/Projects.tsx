import { Link } from 'react-router-dom';
import { Container, Dimension, Reveal, SectionHead, useMorphNavigate } from './ui';
import { areaLabel, cld, cover, projects, withPlace, type Project } from '../data/site';

function ProjectCard({ p, ratio, w }: { p: Project; ratio: string; w: number }) {
  const area = areaLabel(p);
  const morph = useMorphNavigate();
  const to = `/projekt/${p.id}`;
  return (
    <Link to={to} onClick={(e) => morph(e, to)} className="group block">
      <Reveal clip>
        <div data-morph className={`relative overflow-hidden bg-paper2 ${ratio}`}>
          <img
            src={cld(cover(p), w)}
            alt={withPlace(p)}
            loading="lazy"
            className="h-full w-full object-cover transition-[scale] duration-600 ease-[ease] motion-safe:group-hover:scale-[1.03]"
          />
        </div>
      </Reveal>
      <Reveal>
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-disp text-xl tracking-tight transition-colors group-hover:text-acc md:text-2xl">
            {p.title}
          </h3>
          <span className="label !tracking-[0.16em] tabular-nums">
            {[p.location, p.year].filter(Boolean).join(' · ')}
          </span>
        </div>
        {area && <Dimension value={area} className="mt-3" />}
        <span className="label mt-3 block">{p.category}</span>
      </Reveal>
    </Link>
  );
}

export default function Projects() {
  if (projects.length === 0) return null;
  return (
    <section id="projekty" className="scroll-mt-20 bg-paper2/60 py-24 md:py-32">
      <Container>
        <SectionHead label="Vybrané projekty" />
        <div className="mt-14 grid grid-cols-12 gap-y-16 md:gap-x-10">
          {/* striedavý rytmus: široký 4:3 vľavo, užší 4:5 vpravo posunutý nižšie — pre ľubovoľný počet */}
          {projects.map((p, i) =>
            i % 2 === 0 ? (
              <div key={p.id} className="col-span-12 md:col-span-7">
                <ProjectCard p={p} ratio="aspect-[4/3]" w={1400} />
              </div>
            ) : (
              <div key={p.id} className="col-span-12 md:col-span-5 md:mt-32">
                <ProjectCard p={p} ratio="aspect-[4/5]" w={1000} />
              </div>
            ),
          )}
        </div>
      </Container>
    </section>
  );
}
