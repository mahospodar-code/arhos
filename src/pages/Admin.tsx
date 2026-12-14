import { useEffect, useRef, useState } from 'react';
import { Icon, Details, Modal, Thumbnail } from '../admin/Controls';
import { Photos } from '../admin/Photos';
import { fingerprint, Media, prepare, readDraft, writeDraft } from '../admin/draft';
import {
  api,
  ApiError,
  changeImages,
  localMode,
  localPortfolio,
  message,
  newProject,
  renameImages,
  validate,
  type Portfolio,
} from '../admin/model';
import { Logo } from '../components/ui';
import { englishProject, LanguageProvider, useLanguage } from '../hooks/useLanguage';
import { photo } from '../data/photos';
import type { Project } from '../data/site';
import { ProjectArticle } from './Project';
import '../admin/admin.css';

type Panel = 'preview' | 'publish' | 'remove' | 'discard' | 'logout' | null;

function Preview({ project, close }: { project: Project; close: () => void }) {
  const { language, setLanguage } = useLanguage();
  return (
    <Modal
      wide
      title="Náhľad projektu"
      close={close}
      actions={
        <div role="group" aria-label="Jazyk náhľadu" className="flex">
          {(['sk', 'en'] as const).map((lang) => (
            <button
              key={lang}
              aria-pressed={lang === language}
              onClick={() => setLanguage(lang)}
              className="icon-btn text-sm uppercase aria-pressed:underline underline-offset-4"
            >
              {lang}
            </button>
          ))}
        </div>
      }
    >
      <div lang={language}>
        <ProjectArticle project={language === 'sk' ? project : englishProject(project)} preview />
      </div>
    </Modal>
  );
}

function Studio({ initial, leave }: { initial: Portfolio; leave: (reason?: string) => void }) {
  const [base, setBase] = useState(initial);
  const [projects, setProjects] = useState(initial.projects);
  const [selected, setSelected] = useState(initial.projects[0]?.id ?? 0);
  const [tab, setTab] = useState<'photos' | 'details'>('photos');
  const [panel, setPanel] = useState<Panel>(null);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [progress, setProgress] = useState('');
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const [saved, setSaved] = useState<'saving' | 'saved' | 'failed'>('saved');
  const [stale, setStale] = useState(false);
  const [undo, setUndo] = useState<{ projects: Project[]; selected: number } | null>(null);
  const [media] = useState(() => new Media());
  const nextId = useRef(Math.max(0, ...initial.projects.map((p) => p.id)) + 1);
  const current = projects.find((p) => p.id === selected) ?? projects[0];
  const dirty = projects !== base.projects;
  const pending = Object.keys(media.used(projects)).length;
  const problem = validate(projects);
  const saveSequence = useRef(0);

  useEffect(() => {
    let active = true;
    let release: (() => void) | undefined;
    const load = () =>
      readDraft()
        .then((draft) => {
          if (!active || !draft) return;
          const restored = media.restore(draft);
          nextId.current = Math.max(nextId.current, ...restored.map((p) => p.id + 1));
          setProjects(restored);
          setSelected(draft.selected);
          setStale(draft.version !== initial.version);
          setNotice('Obnovili sme rozpracovaný koncept z tohto prehliadača.');
        })
        .catch(() => {
          if (active) setSaved('failed');
        })
        .finally(() => {
          if (active) setReady(true);
        });
    // One editor per browser profile, so two open tabs cannot trample a shared draft.
    if (navigator.locks) {
      navigator.locks
        .request('arhos-portfolio', { ifAvailable: true }, (lock) => {
          if (!active) return;
          if (!lock) {
            setLocked(true);
            return;
          }
          void load();
          return new Promise<void>((resolve) => {
            release = resolve;
          });
        })
        .catch(() => {
          if (active) void load();
        });
    } else void load();
    return () => {
      active = false;
      release?.();
      media.release();
    };
  }, [initial, media]);

  useEffect(() => {
    if (!ready || stale || busy) return;
    const seq = ++saveSequence.current;
    if (!dirty) return;
    setSaved('saving');
    const draft = { version: base.version, projects, selected, files: media.used(projects) };
    writeDraft(draft)
      .then(() => {
        if (seq === saveSequence.current) setSaved('saved');
      })
      .catch(() => {
        if (seq === saveSequence.current) setSaved('failed');
      });
  }, [ready, dirty, projects, selected, stale, base, media, busy]);

  useEffect(() => {
    if (!busy && !saving && (!dirty || saved === 'saved')) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, busy, saving, saved]);

  function edit(list: Project[]) {
    setUndo(null);
    media.release(list);
    setNotice('');
    setError('');
    setProjects(list);
  }

  function change(patch: Partial<Project>) {
    edit(
      projects.map((p) =>
        p.id === current.id ? { ...p, ...patch } : patch.featured ? { ...p, featured: false } : p,
      ),
    );
  }

  function choose(id: number, details = false) {
    setSelected(id);
    setMenu(false);
    setTab(details ? 'details' : 'photos');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function create() {
    const p = newProject(nextId.current++);
    edit([...projects, p]);
    choose(p.id);
  }
  function removePhoto(url: string) {
    const next = changeImages(
      current,
      current.images.filter((src) => src !== url),
    );
    setUndo({ projects, selected });
    setProjects(projects.map((p) => (p === current ? next : p)));
    setNotice('Fotografia bola odstránená z galérie.');
  }
  function removeProject() {
    const list = projects.filter((p) => p !== current);
    setUndo({ projects, selected });
    setProjects(list);
    choose(list[0]?.id ?? 0);
    setPanel(null);
    setNotice('Projekt bol odstránený z konceptu.');
  }

  async function add(files: File[]) {
    if (!files.length || busy || saving || stale) return;
    if (files.length + current.images.length > 100) {
      setError('Do projektu sa zmestí ešte ' + (100 - current.images.length) + ' fotografií.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    setUndo(null);
    const failures: string[] = [];
    const added: string[] = [];
    const hashes = new Set<string>();
    try {
      for (const blob of Object.values(media.used([current]))) hashes.add(await fingerprint(blob));
      for (const [i, file] of files.entries()) {
        setProgress('Spracúvam ' + (i + 1) + ' z ' + files.length);
        try {
          const blob = await prepare(file);
          const hash = await fingerprint(blob);
          if (hashes.has(hash) || current.images.some((url) => url.includes('/' + hash + '.')))
            throw new Error('Rovnaká fotografia už bola pridaná.');
          hashes.add(hash);
          const url = media.add(blob);
          added.push(url);
          setProjects((prev) =>
            prev.map((p) => (p.id === current.id ? { ...p, images: [...p.images, url] } : p)),
          );
        } catch (err) {
          failures.push(file.name + ' – ' + (err instanceof Error ? err.message : 'Spracovanie zlyhalo.'));
        }
      }
    } catch {
      failures.push('Kontrola fotografií zlyhala. Skúste znova.');
    } finally {
      if (added.length)
        setNotice(
          'Počet pridaných fotografií je ' +
            added.length +
            '. Na server sa odošlú až po potvrdení publikovania.',
        );
      setError(failures.join('\n'));
      setBusy(false);
      setProgress('');
    }
  }

  async function discard() {
    try {
      setSaving(true);
      const latest = localMode ? localPortfolio() : await api<Portfolio>('load');
      await writeDraft();
      ++saveSequence.current;
      setSaved('saved');
      media.release();
      setBase(latest);
      setProjects(latest.projects);
      choose(latest.projects[0]?.id ?? 0);
      setStale(false);
      setUndo(null);
      setNotice('Koncept bol zahodený.');
      setError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) leave(e.message);
      else setError(message(e));
    } finally {
      setPanel(null);
      setSaving(false);
    }
  }

  async function publish() {
    if (localMode || !dirty || problem || saving || stale) return;
    setSaving(true);
    setError('');
    setNotice('');
    setUndo(null);
    let list = projects;
    try {
      const latest = await api<Portfolio>('load');
      if (latest.version !== base.version) throw new ApiError(409, 'Portfólio sa medzičasom zmenilo.');
      const files = Object.entries(media.used(list));
      for (const [i, [url, blob]] of files.entries()) {
        setProgress('Nahrávam fotografiu ' + (i + 1) + ' z ' + files.length);
        const result = await api<{ url: string }>('upload', blob);
        list = renameImages(list, new Map([[url, result.url]]));
        setProjects(list);
      }
      const issue = validate(list);
      if (issue) throw new ApiError(422, issue);
      setProgress('Ukladám portfólio…');
      const result = await api<{ version: string }>('publish', { version: base.version, projects: list });
      setBase({ ...latest, projects: list, version: result.version });
      media.release();
      ++saveSequence.current;
      try {
        await writeDraft();
        setSaved('saved');
      } catch {
        setError('Zmeny sú na GitHube, ale prehliadač neodstránil starý koncept.');
      }
      setNotice('Zmeny sú uložené. Web sa aktualizuje, zvyčajne do dvoch minút.');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        leave(e.message);
        return;
      }
      if (e instanceof ApiError && e.status === 409) setStale(true);
      setError(message(e));
    } finally {
      setProgress('');
      setPanel(null);
      setSaving(false);
    }
  }

  async function logout() {
    try {
      await api('logout');
      leave();
    } catch (e) {
      setError(message(e));
      setPanel(null);
    }
  }

  if (locked)
    return (
      <main className="studio grid place-items-center p-8">
        <div className="grid max-w-lg gap-6">
          <Logo />
          <h1 className="font-disp text-3xl">Portfólio už máte otvorené</h1>
          <p>Pokračujte v pôvodnej karte alebo ju zatvorte a znovu otvorte editor tu.</p>
          <button className="admin-btn solid" onClick={() => location.reload()}>
            Otvoriť editor
          </button>
        </div>
      </main>
    );
  if (!ready) return <p className="p-12">Otváram portfólio…</p>;
  const projectList = (
    <>
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 className="font-disp text-2xl tracking-tight">
          Projekty <span className="align-top text-sm text-mut">({projects.length})</span>
        </h2>
        <button
          className="icon-btn border border-line"
          aria-label="Nový projekt"
          title="Nový projekt"
          disabled={stale || busy || saving}
          onClick={create}
        >
          <Icon name="plus" />
        </button>
      </div>
      <div className="grid gap-1">
        {projects.map((p) => (
          <button
            key={p.id}
            className="project-choice"
            aria-pressed={p.id === current?.id}
            onClick={() => choose(p.id)}
          >
            <span className="grid h-12 w-14 shrink-0 place-items-center overflow-hidden bg-paper2">
              <Thumbnail project={p} />
            </span>
            <span className="min-w-0">
              <strong className="block truncate text-[14px] font-bold">{p.title || 'Nový projekt'}</strong>
              <span className="mt-1 block truncate text-xs text-mut">
                {p.featured ? 'Hlavný · ' : ''}
                {p.images.length}{' '}
                {p.images.length === 1
                  ? 'snímka'
                  : p.images.length >= 2 && p.images.length <= 4
                    ? 'snímky'
                    : 'snímok'}
              </span>
            </span>
          </button>
        ))}
      </div>
      <button className="admin-btn mt-5 w-full" disabled={stale || busy || saving} onClick={create}>
        <Icon name="plus" />
        Pridať projekt
      </button>
    </>
  );

  return (
    <div className="studio">
      <header className="studio-header">
        <a href="/" aria-label="ARHOS – domov">
          <Logo />
        </a>
        <div className="flex items-center gap-3 md:gap-6">
          <a
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Otvoriť web <Icon name="external" size={16} />
          </a>
          {!localMode && (
            <button
              className="icon-btn"
              disabled={busy || saving}
              aria-label="Odhlásiť"
              title="Odhlásiť"
              onClick={() => setPanel('logout')}
            >
              <Icon name="exit" />
            </button>
          )}
        </div>
      </header>
      <div className="workspace">
        <fieldset className="studio-aside min-w-0" disabled={busy || saving}>
          {projectList}
        </fieldset>
        <main className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-mut">
            <button className="mobile-projects" disabled={busy || saving} onClick={() => setMenu(true)}>
              Projekty ({projects.length}) <Icon name="down" size={15} />
            </button>
            <span className="hidden lg:block">Správa portfólia</span>
            <div className="flex flex-wrap items-center gap-x-4">
              <span className="inline-flex items-center gap-1.5" role="status">
                {dirty ? (
                  saved === 'failed' ? (
                    'Koncept neuložený'
                  ) : saved === 'saving' ? (
                    'Ukladám…'
                  ) : stale ? (
                    'Staršia verzia'
                  ) : (
                    <>
                      <Icon name="check" size={15} />
                      Koncept v prehliadači
                    </>
                  )
                ) : localMode ? (
                  'Lokálny náhľad · bez publikovania'
                ) : (
                  'Bez zmien'
                )}
              </span>
              {dirty && (
                <button
                  className="min-h-11 underline underline-offset-4"
                  disabled={busy || saving}
                  onClick={() => setPanel('discard')}
                >
                  Zahodiť
                </button>
              )}
            </div>
          </div>
          {saved === 'failed' && (
            <p role="alert" className="studio-alert">
              Prehliadač neuložil koncept. Pred zatvorením okna skontrolujte voľný priestor a nastavenia
              úložiska.
            </p>
          )}
          {stale && (
            <p role="alert" className="studio-alert">
              Na serveri už je novšia verzia. Tento koncept ostal na zariadení. Pred jeho zahodením si
              skopírujte potrebné zmeny.
            </p>
          )}
          {notice && (
            <div className="studio-note" role="status">
              {notice}
              {undo && (
                <button
                  className="ml-3 inline-flex items-center gap-2 font-semibold underline"
                  disabled={busy || stale}
                  onClick={() => {
                    setProjects(undo.projects);
                    choose(undo.selected);
                    setUndo(null);
                    setNotice('');
                  }}
                >
                  <Icon name="undo" size={15} />
                  Späť
                </button>
              )}
            </div>
          )}
          {error && (
            <p role="alert" className="studio-alert whitespace-pre-line">
              {error}
            </p>
          )}
          {current ? (
            <>
              <div className="studio-title">
                <h1 className="min-w-0 font-disp text-[clamp(2rem,3.55vw,4.4rem)] leading-[1.05] tracking-[-.045em] [overflow-wrap:anywhere]">
                  {current.title || 'Nový projekt'}
                </h1>
                <div className="studio-actions">
                  <button
                    className="admin-btn"
                    disabled={!current.images.length || busy}
                    onClick={() => setPanel('preview')}
                  >
                    <Icon name="eye" />
                    Náhľad
                  </button>
                  <button
                    className="admin-btn solid"
                    disabled={busy || saving || stale || (!dirty && !localMode)}
                    onClick={() => setPanel('publish')}
                  >
                    Publikovať <Icon name="forward" />
                  </button>
                </div>
              </div>
              <div className="studio-tabs">
                <button aria-pressed={tab === 'photos'} disabled={busy} onClick={() => setTab('photos')}>
                  Fotografie ({current.images.length})
                </button>
                <button aria-pressed={tab === 'details'} disabled={busy} onClick={() => setTab('details')}>
                  Údaje projektu
                </button>
              </div>
              <fieldset disabled={busy || stale || saving} className="min-w-0">
                {tab === 'photos' && !base.projects.some((p) => p.id === current.id) && (
                  <div className="admin-fields mb-6 grid gap-4 sm:grid-cols-2" key={current.id}>
                    <label>
                      Názov projektu *
                      <input
                        autoFocus={!current.title}
                        placeholder="Napr. Dom pod lesom"
                        maxLength={80}
                        required
                        value={current.title}
                        onChange={(e) => change({ title: e.target.value })}
                      />
                    </label>
                    <label>
                      Lokalita
                      <input
                        placeholder="Mesto alebo obec"
                        maxLength={100}
                        value={current.location}
                        onChange={(e) => change({ location: e.target.value })}
                      />
                    </label>
                  </div>
                )}
                {tab === 'photos' ? (
                  <Photos
                    key={current.id}
                    project={current}
                    change={change}
                    remove={removePhoto}
                    busy={busy || stale || saving}
                    progress={progress}
                    add={add}
                  />
                ) : (
                  <Details
                    project={current}
                    change={change}
                    remove={() => setPanel('remove')}
                    projects={projects}
                    reorder={edit}
                  />
                )}
              </fieldset>
            </>
          ) : (
            <button className="admin-btn solid mt-10" disabled={stale || busy || saving} onClick={create}>
              Pridať prvý projekt
            </button>
          )}
        </main>
      </div>
      {menu && (
        <Modal title="Portfólio" close={() => setMenu(false)}>
          <div className="p-5">{projectList}</div>
        </Modal>
      )}
      {panel === 'preview' && current && <Preview project={current} close={() => setPanel(null)} />}
      {panel === 'publish' && (
        <Modal title="Publikovanie portfólia" locked={saving} close={() => setPanel(null)}>
          <div className="grid gap-5 p-6 md:p-8">
            <p>
              Počet projektov na webe po úprave bude {projects.length}. Nové fotografie na nahratie:{' '}
              {pending}.
            </p>
            {base.projects
              .filter((p) => !projects.some((x) => x.id === p.id))
              .map((p) => (
                <p key={p.id} className="text-accdeep">
                  Odstráni sa projekt „{p.title}“.
                </p>
              ))}
            {problem && (
              <p role="alert" className="studio-alert">
                {problem}
              </p>
            )}
            {localMode ? (
              <p className="text-mut">
                Lokálny náhľad ukladá koncepty iba do tohto prehliadača. Živé portfólio sa tu nedá zmeniť.
              </p>
            ) : pending > 0 && !base.uploadsReady ? (
              <p role="alert">Úložisko nie je pripojené. Fotografie zostanú v koncepte.</p>
            ) : (
              <p className="text-mut">
                {pending > 0 && 'Nové fotografie sa uložia do verejného úložiska portfólia. '}Potvrdením
                zverejníte všetky úpravy. Aktualizácia webu chvíľu potrvá.
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <button className="admin-btn" disabled={saving} onClick={() => setPanel(null)}>
                {localMode ? 'Späť do editora' : 'Zrušiť'}
              </button>
              {!localMode && (
                <button
                  className="admin-btn solid"
                  disabled={saving || !!problem || (pending > 0 && !base.uploadsReady)}
                  onClick={publish}
                >
                  {saving ? progress || 'Kontrolujem verziu…' : 'Potvrdiť publikovanie'}
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
      {(panel === 'remove' || panel === 'discard' || panel === 'logout') && (
        <Modal
          title={
            panel === 'remove'
              ? 'Odstrániť projekt?'
              : panel === 'logout'
                ? 'Odhlásiť sa?'
                : 'Zahodiť celý koncept?'
          }
          close={() => setPanel(null)}
          locked={saving}
        >
          <div className="grid gap-6 p-6 md:p-8">
            <p>
              {panel === 'remove'
                ? 'Projekt „' +
                  (current?.title || 'Nový projekt') +
                  '“ sa z webu odstráni až po publikovaní.'
                : panel === 'logout'
                  ? dirty
                    ? 'Koncept zostane v tomto prehliadači aj po odhlásení.'
                    : 'Ukončíte prihlásenie v tomto prehliadači.'
                  : 'Všetky nepublikované úpravy aj nové fotografie v tomto prehliadači sa odstránia.'}
            </p>
            <div className="flex flex-wrap justify-end gap-3">
              <button className="admin-btn" disabled={saving} onClick={() => setPanel(null)}>
                Zrušiť
              </button>
              <button
                className="admin-btn solid"
                disabled={saving}
                onClick={panel === 'remove' ? removeProject : panel === 'logout' ? logout : discard}
              >
                {panel === 'remove' ? 'Odstrániť' : panel === 'logout' ? 'Odhlásiť' : 'Zahodiť koncept'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function Admin() {
  const [initial, setInitial] = useState<Portfolio | null>(() => (localMode ? localPortfolio() : null));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!localMode);
  const production = location.origin === 'https://www.arhos.sk';
  useEffect(() => {
    document.title = 'Správa portfólia | ARHOS';
    if (!production) return;
    let active = true;
    api<Portfolio>('load')
      .then((data) => {
        if (active) setInitial(data);
      })
      .catch((e) => {
        if (active && (!(e instanceof ApiError) || e.status !== 401)) setError(message(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const password = new FormData(form).get('password');
    form.reset();
    setLoading(true);
    setError('');
    try {
      await api('login', { password });
      setInitial(await api<Portfolio>('load'));
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }
  if (!production && !localMode)
    return (
      <div className="studio grid place-items-center p-8">
        <div className="grid gap-6">
          <Logo />
          <p>Správa portfólia je dostupná iba na oficiálnej stránke.</p>
          <a className="admin-btn solid" href="https://www.arhos.sk/admin" rel="noreferrer">
            Otvoriť www.arhos.sk/admin
          </a>
        </div>
      </div>
    );
  if (initial)
    return (
      <LanguageProvider preview>
        <Studio
          initial={initial}
          leave={(reason) => {
            setInitial(null);
            setError(reason || '');
          }}
        />
      </LanguageProvider>
    );
  return (
    <div className="studio grid min-h-dvh md:grid-cols-2">
      <div className="relative hidden bg-paper2 md:block">
        <img
          {...photo(localPortfolio().projects[0]?.images[2] || '/images/hero_architecture.jpg', '50vw')}
          className="absolute inset-0 size-full object-cover"
          alt=""
        />
      </div>
      <div className="grid place-items-center p-6">
        <form
          method="post"
          action="/api/login"
          className="admin-fields grid w-full max-w-[390px] gap-7"
          onSubmit={login}
        >
          <a href="/">
            <Logo />
          </a>
          <h1 className="mt-7 font-disp text-[2.8rem] leading-none tracking-[-.045em]">Správa portfólia</h1>
          <label>
            Heslo
            <input
              name="password"
              autoComplete="current-password"
              type="password"
              required
              maxLength={512}
              disabled={loading}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-accdeep">
              {error}
            </p>
          )}
          <button className="admin-btn solid" disabled={loading}>
            {loading ? 'Overujem…' : 'Prihlásiť sa'} <Icon name="forward" />
          </button>
          <a href="/" className="text-sm text-mut underline underline-offset-4">
            Späť na web
          </a>
        </form>
      </div>
    </div>
  );
}
