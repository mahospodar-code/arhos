import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Arrow, Container } from '../components/ui';
import { number, Pager, useSwipe } from '../components/Pager';
import { caption, photo } from '../data/photos';
import { areaLabel, cover, withPlace, type Project } from '../data/site';
import { labels } from '../data/translations';
import { useLanguage } from '../hooks/useLanguage';
import { useMeta } from '../hooks/useMeta';

export function ProjectArticle({
  project,
  next,
  preview = false,
}: {
  project: Project;
  next?: Project;
  preview?: boolean;
}) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const images = [cover(project), ...project.images.filter((src) => src !== cover(project))];
  const total = images.length;
  const step = (dir: number) => setIndex((i) => (i + dir + total) % total);
  const swipe = useSwipe(step);
  const alt = (i: number) => {
    const view = caption(images[i], project);
    return view
      ? t(view)
      : [project.title, t({ sk: 'vizualizácia', en: 'visualisation' }), number(i + 1)].join(' ');
  };
  const zoom = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const meta = [
    [t({ sk: 'Lokalita', en: 'Location' }), project.location],
    [t({ sk: 'Rok', en: 'Year' }), project.year],
    [t({ sk: 'Plocha', en: 'Area' }), areaLabel(project)],
    [t({ sk: 'Kategória', en: 'Category' }), project.category],
  ].filter(([, value]) => value);

  return (
    <article className={preview ? 'pt-5 pb-12' : 'pt-28 md:pt-36'}>
      <Container>
        {!preview && (
          <Link
            to="/#projekty"
            className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold hover:text-accdeep"
          >
            <Arrow className="rotate-180 text-xl" /> {t(labels.all)}
          </Link>
        )}
        <div className="mt-5 mb-9 flex flex-wrap items-end justify-between gap-7 md:mb-14">
          <h1 className="headline max-w-[25ch] text-balance [overflow-wrap:anywhere]">{project.title}</h1>
          <dl className="flex flex-wrap gap-x-[3vw] gap-y-4 pb-1 max-sm:grid max-sm:w-full max-sm:grid-cols-2">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-mut">{k}</dt>
                <dd className="mt-1 font-disp text-lg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <button
          type="button"
          aria-haspopup="dialog"
          className="group relative block w-full cursor-zoom-in"
          onClick={() => zoom(0)}
        >
          <img
            {...photo(images[0])}
            alt={alt(0)}
            fetchPriority="high"
            style={{ viewTransitionName: 'project-image' }}
            className="aspect-[4/5] max-h-[82svh] w-full bg-paper2 object-cover sm:aspect-video"
          />
          <span className="absolute right-4 bottom-4 inline-flex items-center gap-4 bg-paper px-5 py-3.5 text-sm font-semibold md:right-7 md:bottom-7">
            {t(labels.gallery)} ({number(total)})
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              className="size-4"
              aria-hidden
            >
              <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6" />
            </svg>
          </span>
        </button>
        {project.description && (
          <div className="grid gap-7 py-16 md:grid-cols-12 md:py-24">
            <h2 className="eyebrow self-start md:col-span-3">
              {t({ sk: 'O projekte', en: 'The project' })}
            </h2>
            <div className="max-w-[61ch] space-y-6 text-lg leading-relaxed md:col-span-8 md:text-xl">
              {project.description.split(/\n+/).map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
          </div>
        )}
        <div className="columns-1 gap-[2vw] sm:columns-2">
          {images.slice(1).map((src, i) => (
            <button
              type="button"
              key={src + i}
              aria-haspopup="dialog"
              onClick={() => zoom(i + 1)}
              className="group mb-5 block w-full cursor-zoom-in break-inside-avoid overflow-hidden bg-paper2 sm:mb-[2vw]"
            >
              <img
                {...photo(src, '(min-width: 640px) 46vw, 100vw')}
                alt={alt(i + 1)}
                loading="lazy"
                className="w-full transition-transform duration-500 motion-safe:group-hover:scale-[1.025]"
              />
            </button>
          ))}
        </div>
        {!preview && (
          <div className="flex flex-wrap items-center justify-between gap-7 py-16">
            <Link to="/#kontakt" className="text-link">
              {t(labels.consult)} <Arrow className="-rotate-45" />
            </Link>
            {next && (
              <Link to={'/projekt/' + next.id} className="group">
                <span className="text-sm text-mut">{t({ sk: 'Ďalší projekt', en: 'Next project' })}</span>
                <span className="mt-2 flex items-center gap-6 font-disp text-3xl tracking-tight md:text-5xl">
                  {next.title} <Arrow className="shrink-0 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            )}
          </div>
        )}
      </Container>
      <dialog
        ref={dialog}
        aria-label={t(labels.gallery) + ' — ' + project.title}
        className="viewer m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-paper open:flex open:flex-col"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        }}
      >
        <div className="gutter flex min-h-16 items-center justify-between gap-5 pt-[env(safe-area-inset-top)]">
          <p className="text-sm" aria-live="polite">
            <span className="mr-3 hidden border-r border-paper/40 pr-3 md:inline">{project.title}</span>
            {alt(index)}
          </p>
          <button
            type="button"
            className="size-11 shrink-0 cursor-pointer text-4xl font-light"
            aria-label={t(labels.close)}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1" {...swipe}>
          <img {...photo(images[index])} alt={alt(index)} className="size-full object-contain" />
        </div>
        <div className="mx-auto w-[min(90%,320px)] pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Pager index={index} total={total} step={step} />
        </div>
      </dialog>
    </article>
  );
}

export default function ProjectPage() {
  const { id } = useParams();
  const { projects, t } = useLanguage();
  const idx = projects.findIndex((p) => String(p.id) === id);
  const project = projects[idx];
  const missing = t({ sk: 'Projekt sa nenašiel', en: 'Project not found' });
  useMeta({
    title: (project ? withPlace(project) : missing) + ' | ARHOS',
    description: project?.description?.split('\n')[0] || project?.title || missing,
    path: project ? '/projekt/' + project.id : '/',
    image: project && new URL(photo(cover(project)).src, 'https://www.arhos.sk').href,
  });
  if (!project) {
    return (
      <Container className="py-40">
        <h1 className="headline">{missing}</h1>
        <Link to="/#projekty" className="text-link mt-7">
          {t(labels.all)} <Arrow />
        </Link>
      </Container>
    );
  }
  return (
    <ProjectArticle
      key={id}
      project={project}
      next={projects.length > 1 ? projects[(idx + 1) % projects.length] : undefined}
    />
  );
}
