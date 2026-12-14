import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { caption, photo, selection, viewFor } from '../data/photos';
import { labels } from '../data/translations';
import { withPlace } from '../data/site';
import { Arrow, Container } from './ui';
import Elevation from './Elevation';
import { Pager, useSwipe } from './Pager';

export default function Hero() {
  const { projects, t } = useLanguage();
  const slides = selection(projects);
  const [index, setIndex] = useState(0);
  const stage = useRef<HTMLElement>(null);
  const count = slides.length;
  const step = (dir: number) => setIndex((i) => (i + dir + count) % count);
  const swipe = useSwipe(step);

  useEffect(() => {
    if (count < 2) return;
    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]') || !stage.current) return;
      if (stage.current.getBoundingClientRect().bottom < innerHeight / 2) return;
      if (event.target !== document.body && !stage.current.contains(event.target as Node)) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const dir = event.key === 'ArrowRight' ? 1 : -1;
        setIndex((i) => (i + dir + count) % count);
      }
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [count]);

  if (!count)
    return (
      <div className="h-20">
        <h1 className="sr-only">ARHOS</h1>
      </div>
    );
  const { project, url } = slides[index];
  const view = viewFor(url);
  return (
    <section
      ref={stage}
      className="stage relative isolate flex items-end overflow-hidden bg-ink text-paper"
      {...swipe}
      aria-label={t({ sk: 'Výber z portfólia', en: 'Selected work' })}
    >
      <h1 className="sr-only">ARHOS — {t({ sk: 'Architektonický ateliér', en: 'Architecture studio' })}</h1>
      {slides.map(({ project: p, url: src }, i) => {
        if (Math.min(Math.abs(index - i), count - Math.abs(index - i)) > 1) return null;
        const drawing = viewFor(src);
        const description = caption(src, p);
        return (
          <img
            key={p.id + src}
            {...photo(src, '(orientation: portrait) 155vh, 100vw')}
            alt={description ? t(description) : withPlace(p)}
            aria-hidden={i !== index}
            fetchPriority={i === index ? 'high' : 'low'}
            className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${index === i ? 'opacity-100' : 'opacity-0'}`}
            style={{ objectPosition: drawing?.position || 'center' }}
          />
        );
      })}
      <Container className="stage-caption flex w-full flex-col justify-between gap-10 md:flex-row md:items-end">
        <div className="min-w-0" aria-live="polite" aria-atomic="true">
          <div key={index} className="enter-soft">
            <p className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[.17em] md:text-xs">
              <span className="h-px w-9 shrink-0 bg-current" aria-hidden />
              {[project.location, project.year].filter(Boolean).join('   /   ')}
            </p>
            <h2
              className={`mt-5 -ml-[.045em] font-disp leading-none tracking-[-.045em] text-balance [overflow-wrap:anywhere] ${project.title.length > 28 ? 'text-[clamp(2rem,4vw,4.75rem)]' : 'text-[clamp(2.6rem,6.1vw,7.8rem)]'}`}
            >
              {project.title}
            </h2>
          </div>
          <Link to={`/projekt/${project.id}`} className="text-link mt-5 md:mt-6">
            {t(labels.detail)} <Arrow className="-rotate-45" />
          </Link>
        </div>
        <div className="stage-controls flex shrink-0 flex-col gap-5">
          {view && (
            <div key={url} className="drawing enter-soft">
              <Elevation view={view.drawing} />
            </div>
          )}
          <Pager kind="project" index={index} total={count} step={step} />
        </div>
      </Container>
      <Link
        to="/#projekty"
        aria-label={t(labels.all)}
        className="down-link absolute bottom-4 left-1/2 hidden size-12 -translate-x-1/2 items-center justify-center text-[24px] lg:flex"
      >
        <Arrow className="rotate-90" />
      </Link>
    </section>
  );
}
