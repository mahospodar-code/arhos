import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { photo } from '../data/photos';
import { sections } from '../data/translations';
import { areaLabel, cover, withPlace } from '../data/site';
import { Arrow, Container, useMorphNavigate } from './ui';
import { number } from './Pager';

export default function Projects() {
  const { t, projects } = useLanguage();
  const [filterId, setFilterId] = useState<number | null>(null);
  const morph = useMorphNavigate();
  if (!projects.length) return null;
  const types = projects.filter(
    (p, index) => projects.findIndex((x) => x.category === p.category) === index,
  );
  const filter = types.find((p) => p.id === filterId)?.category;
  const visible = filter ? projects.filter((p) => p.category === filter) : projects;

  return (
    <section id="projekty" className="page-section">
      <Container>
        <div className="mb-9 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-14">
          <h2 className="headline">
            {t(sections[0])}
            <sup
              className="ml-3 align-top font-body text-base leading-7 tracking-normal text-mut"
              aria-live="polite"
            >
              ({number(visible.length)})
            </sup>
          </h2>
          {types.length > 1 && (
            <div
              className="flex flex-wrap gap-x-6 text-sm font-semibold md:gap-x-8"
              role="group"
              aria-label={t({ sk: 'Kategória projektu', en: 'Project category' })}
            >
              {[{ id: null, category: t({ sk: 'Všetky', en: 'All' }) }, ...types].map(
                ({ id, category }) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={filterId === id}
                    onClick={() => setFilterId(id)}
                    className="cursor-pointer py-3 text-mut underline-offset-8 transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:underline"
                  >
                    {category}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
        <div className="grid gap-x-[2.4vw] gap-y-14 md:grid-cols-2 md:gap-y-20">
          {visible.map((p) => {
            const to = '/projekt/' + p.id;
            return (
              <Link key={p.id} to={to} onClick={(e) => morph(e, to)} className="group enter-soft block">
                <div data-morph className="aspect-[1.3] overflow-hidden bg-paper2">
                  <img
                    {...photo(cover(p), '(min-width: 768px) 46vw, 100vw')}
                    loading="lazy"
                    alt={withPlace(p)}
                    className="size-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.035]"
                  />
                </div>
                <div className="mt-5 flex items-start justify-between gap-5">
                  <div>
                    <h3 className="font-disp text-[clamp(1.65rem,2.4vw,3rem)] leading-tight tracking-[-.035em]">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm text-mut md:text-base">
                      {[p.location, areaLabel(p), p.year].filter(Boolean).join('   /   ')}
                    </p>
                  </div>
                  <Arrow className="mt-1 shrink-0 -rotate-45 text-3xl transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
