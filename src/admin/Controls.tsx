import { useEffect, useRef, type ReactNode } from 'react';
import { photo } from '../data/photos';
import { areaLabel, cover, type Project } from '../data/site';
import { categories, move } from './model';

const icons = {
  upload: 'M4 15v5h16v-5M12 16V3m-6 6 6-6 6 6',
  plus: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14m0-14L5 19',
  back: 'M20 12H4m7-7-7 7 7 7',
  forward: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M5 19 19 5M6 5h13v13',
  edit: 'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z',
  check: 'M4 12l5 5L20 6',
  down: 'M5 8l7 7 7-7',
  up: 'M5 16l7-7 7 7',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  trash: 'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
  photo: 'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M17 8h-1v1h1z',
  exit: 'M11 4H4v16h7m-1-8h11m-5-5 5 5-5 5',
  undo: 'M3 10h11a6 6 0 0 1 0 12h-2M9 4l-6 6 6 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
};
export function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Modal({
  title,
  children,
  close,
  wide = false,
  locked = false,
  actions,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  locked?: boolean;
  actions?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={'admin-modal ' + (wide ? 'wide' : '')}
      onCancel={(event) => {
        event.preventDefault();
        if (!locked) close();
      }}
    >
      <div className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-4 border-b border-line bg-paper px-5 md:px-8">
        <h2 className="font-disp text-xl tracking-tight">{title}</h2>
        {actions && <div className="ml-auto">{actions}</div>}
        <button type="button" className="icon-btn" disabled={locked} onClick={close} aria-label="Zavrieť">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function Thumbnail({ project }: { project: Project }) {
  return project.images.length ? (
    <img {...photo(cover(project), '100px')} className="size-full object-cover" alt="" />
  ) : (
    <Icon name="photo" size={22} />
  );
}

export function Details({
  project,
  change,
  remove,
  projects,
  reorder,
}: {
  project: Project;
  change: (patch: Partial<Project>) => void;
  remove: () => void;
  projects: Project[];
  reorder: (projects: Project[]) => void;
}) {
  const index = projects.indexOf(project);
  const [prev, next] = [index > 0, index < projects.length - 1];
  const field = (
    name: 'title' | 'titleEn' | 'location' | 'year' | 'area',
    label: string,
    length: number,
    placeholder = '',
  ) => (
    <label>
      {label}
      <input
        type="text"
        maxLength={length}
        placeholder={placeholder}
        value={project[name] ?? ''}
        onChange={(e) => change({ [name]: e.target.value })}
      />
    </label>
  );
  const description = (en = false) => {
    const key = en ? 'descriptionEn' : 'description';
    return (
      <label>
        {en ? 'Popis v angličtine' : 'Popis projektu'}
        <textarea
          maxLength={6000}
          rows={5}
          value={project[key] ?? ''}
          onChange={(e) => change({ [key]: e.target.value })}
        />
      </label>
    );
  };
  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <div className="admin-fields grid gap-5">
        {field('title', 'Názov projektu *', 80, 'Napr. Rodinný dom HY')}
        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            Kategória
            <select value={project.category} onChange={(e) => change({ category: e.target.value })}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {field('location', 'Lokalita', 100, 'Mesto alebo obec')}
          {field('year', 'Rok', 15)}
          {field('area', 'Plocha v m²', 32, 'Napr. 190')}
        </div>
        {description()}
        <details className="border-y border-line py-4">
          <summary className="cursor-pointer font-semibold">Anglická verzia</summary>
          <div className="mt-4 grid gap-4">
            {field('titleEn', 'Názov v angličtine', 80)}
            {description(true)}
          </div>
        </details>
      </div>
      <div className="grid gap-6">
        <div>
          <div className="grid aspect-[1.65] place-items-center overflow-hidden bg-paper2 text-mut">
            {project.images.length ? (
              <img
                {...photo(cover(project), '560px')}
                className="size-full object-cover"
                alt="Titulná fotografia"
              />
            ) : (
              <Icon name="photo" size={36} />
            )}
          </div>
          <h3 className="mt-3 font-disp text-[22px] tracking-tight break-words">
            {project.title || 'Nový projekt'}
          </h3>
          <p className="text-sm text-mut">
            {[project.location, areaLabel(project), project.year].filter(Boolean).join(' / ')}
          </p>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input
            className="mt-0.5 size-5 shrink-0 accent-ink"
            type="checkbox"
            checked={!!project.featured}
            onChange={(e) => change({ featured: e.target.checked })}
          />
          <span>
            <strong className="block">Hlavný projekt</strong>Zobrazí sa ako prvý na úvode webu.
          </span>
        </label>
        <div className="flex items-center justify-between border-y border-line py-2 text-sm">
          Poradie v portfóliu
          <div className="flex">
            <button
              className="icon-btn"
              aria-label="Projekt vyššie"
              disabled={!prev}
              onClick={() => reorder(move(projects, index, index - 1))}
            >
              <Icon name="up" />
            </button>
            <button
              className="icon-btn"
              aria-label="Projekt nižšie"
              disabled={!next}
              onClick={() => reorder(move(projects, index, index + 1))}
            >
              <Icon name="down" />
            </button>
          </div>
        </div>
        <button
          className="inline-flex min-h-11 items-center gap-2 justify-self-start text-sm text-accdeep"
          onClick={remove}
        >
          <Icon name="trash" /> Odstrániť projekt
        </button>
      </div>
    </div>
  );
}
