import { useRef, useState } from 'react';
import { caption, photo, selection } from '../data/photos';
import { cover, type Project } from '../data/site';
import { number } from '../components/Pager';
import { Icon, Modal } from './Controls';
import { changeImages, move } from './model';

type Props = {
  project: Project;
  change: (patch: Partial<Project>) => void;
  add: (files: File[]) => void;
  remove: (url: string) => void;
  busy: boolean;
  progress: string;
};
export function Photos({ project, change, add, remove, busy, progress }: Props) {
  const { images } = project;
  const [over, setOver] = useState(false);
  const [editing, setEditing] = useState<string>();
  const [target, setTarget] = useState<number>();
  const input = useRef<HTMLInputElement>(null);
  const dragging = useRef<number | null>(null);
  const chosen = selection([project])[0]?.url;
  const index = editing ? images.indexOf(editing) : -1;
  const reorder = (from: number, to: number) => change(changeImages(project, move(images, from, to)));
  const current = editing ? project.captions?.[editing] : undefined;
  const label = (lang: 'sk' | 'en', url: string) => (
    <label>
      {lang === 'sk' ? 'Popis fotografie' : 'Popis v angličtine'}
      <input
        type="text"
        maxLength={180}
        placeholder={
          caption(url)?.[lang] || (lang === 'sk' ? 'Napr. Pohľad zo záhrady' : 'View from the garden')
        }
        value={current?.[lang] ?? ''}
        onChange={(e) =>
          change({
            captions: {
              ...project.captions,
              [url]: { sk: '', en: '', ...current, [lang]: e.target.value },
            },
          })
        }
      />
    </label>
  );
  return (
    <>
      <input
        hidden
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={(e) => {
          add(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <button
        type="button"
        className={'drop-zone ' + (over ? 'active' : '')}
        disabled={busy}
        onDragOver={(e) => {
          e.preventDefault();
          if (e.dataTransfer.types.includes('Files')) setOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!busy) add(Array.from(e.dataTransfer.files));
        }}
        onClick={() => input.current?.click()}
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-paper">
          <Icon name="upload" size={22} />
        </span>
        <span className="grow">
          <strong className="block text-base font-bold">
            {progress || (
              <>
                <span className="hidden md:inline">Presuňte sem fotografie</span>
                <span className="md:hidden">Pridať fotografie</span>
              </>
            )}
          </strong>
          <span className="mt-1 block text-[13px] text-mut">JPG, PNG, WebP · do 30 MB za súbor</span>
        </span>
        <span className="admin-btn solid">
          <Icon name="plus" />
          Vybrať súbory
        </span>
      </button>
      {images.length > 0 && (
        <>
          <div className="my-5 flex flex-col flex-wrap items-baseline justify-between gap-1 sm:flex-row">
            <h3 className="font-disp text-[22px] tracking-tight">
              Galéria <span className="ml-1 text-sm text-mut">({images.length})</span>
            </h3>
            <p className="text-[13px] text-mut">Poradie zmeníte presunutím alebo šípkami.</p>
          </div>
          <div className="photo-grid">
            {images.map((url, i) => (
              <div
                key={url}
                draggable={!busy}
                className={'photo-tile ' + (target === i ? 'drop-target' : '')}
                onDragStart={(e) => {
                  dragging.current = i;
                  e.dataTransfer.setData('text/plain', String(i));
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  if (dragging.current !== null) {
                    e.preventDefault();
                    setTarget(i);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragging.current !== null) reorder(dragging.current, i);
                  setTarget(undefined);
                  dragging.current = null;
                }}
                onDragEnd={() => {
                  setTarget(undefined);
                  dragging.current = null;
                }}
              >
                <button
                  className="group relative block aspect-[1.43] w-full overflow-hidden bg-paper2"
                  aria-label={'Upraviť fotografiu ' + (i + 1)}
                  onClick={() => setEditing(url)}
                >
                  <img
                    {...photo(url, '(max-width: 700px) 48vw, 340px')}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 flex flex-wrap gap-1 text-[11px] font-bold">
                    {cover(project) === url && <span className="bg-paper px-2 py-1">Titulná</span>}
                    {url === chosen && <span className="bg-ink px-2 py-1 text-paper">Úvod</span>}
                  </span>
                </button>
                <div className="flex items-center text-xs tabular-nums">
                  <span className="mr-auto text-mut">{number(i + 1)}</span>
                  <button
                    className="icon-btn"
                    disabled={i === 0 || busy}
                    title="Posunúť doľava"
                    aria-label={'Posunúť fotografiu ' + (i + 1) + ' doľava'}
                    onClick={() => reorder(i, i - 1)}
                  >
                    <Icon name="back" size={16} />
                  </button>
                  <button
                    className="icon-btn"
                    disabled={i === images.length - 1 || busy}
                    title="Posunúť doprava"
                    aria-label={'Posunúť fotografiu ' + (i + 1) + ' doprava'}
                    onClick={() => reorder(i, i + 1)}
                  >
                    <Icon name="forward" size={16} />
                  </button>
                  <button
                    className="icon-btn"
                    title="Upraviť"
                    aria-label={'Možnosti fotografie ' + (i + 1)}
                    onClick={() => setEditing(url)}
                  >
                    <Icon name="edit" size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      {editing && index >= 0 && (
        <Modal
          title={'Fotografia ' + number(index + 1) + ' / ' + number(images.length)}
          close={() => setEditing(undefined)}
        >
          <div className="grid gap-5 p-5 md:p-8">
            <img
              {...photo(editing, '720px')}
              className="max-h-[34svh] w-full object-contain"
              alt={caption(editing, project)?.sk || project.title}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                className="admin-btn"
                aria-pressed={cover(project) === editing}
                onClick={() => change({ cover: index })}
              >
                {cover(project) === editing ? (
                  <>
                    <Icon name="check" />
                    Titulná fotografia
                  </>
                ) : (
                  'Nastaviť ako titulnú'
                )}
              </button>
              <button
                className="admin-btn"
                aria-pressed={chosen === editing}
                onClick={() => change({ intro: editing })}
              >
                {chosen === editing ? (
                  <>
                    <Icon name="check" />
                    Na úvode webu
                  </>
                ) : (
                  'Použiť na úvode'
                )}
              </button>
            </div>
            {project.intro === editing && (
              <button
                className="justify-self-start text-sm underline underline-offset-4"
                onClick={() => change({ intro: undefined })}
              >
                Obnoviť automatický výber záberov na úvode
              </button>
            )}
            <div className="admin-fields grid gap-4">
              {label('sk', editing)}
              {label('en', editing)}
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 text-sm text-accdeep"
                onClick={() => {
                  remove(editing);
                  setEditing(undefined);
                }}
              >
                <Icon name="trash" />
                Odstrániť
              </button>
              <button type="button" className="admin-btn solid" onClick={() => setEditing(undefined)}>
                Hotovo <Icon name="check" />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
