import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { sections } from '../data/translations';
import { SITE } from '../data/site';
import { Arrow, Container, LogoLink } from './ui';

function Languages() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="flex items-center text-[13px] font-bold">
      {(['sk', 'en'] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          lang={lang}
          aria-pressed={lang === language}
          aria-label={lang === 'sk' ? 'Slovenčina' : 'English'}
          className="flex h-11 min-w-9 pointer-coarse:min-w-11 cursor-pointer items-center justify-center uppercase transition-opacity aria-pressed:opacity-100 aria-[pressed=false]:opacity-60 hover:opacity-100"
          onClick={() => setLanguage(lang)}
        >
          {lang}
        </button>
      ))}
    </div>
  );
}

export default function Nav() {
  const { t, projects } = useLanguage();
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const home = pathname === '/' && projects.length > 0;
  const links = sections.filter((item) => item.id !== 'projekty' || projects.length);
  const openMenu = () => {
    const dialog = menu.current;
    if (!dialog) return;
    // Keep initial focus on the menu itself. Tab still reaches the logo first.
    dialog.autofocus = true;
    dialog.showModal();
    if (document.activeElement !== dialog) dialog.focus({ preventScroll: true });
  };
  const close = () => menu.current?.close();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 26);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const desktop = window.matchMedia('(min-width: 900px)');
    desktop.addEventListener('change', close);
    return () => {
      window.removeEventListener('scroll', onScroll);
      desktop.removeEventListener('change', close);
    };
  }, []);
  useEffect(close, [pathname, hash]);

  return (
    <header
      className={`masthead fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] ${home && !scrolled ? 'over-image text-paper' : 'border-b border-line bg-paper text-ink'}`}
    >
      <Container className="flex items-center justify-between">
        <LogoLink />
        <div className="flex items-center gap-1 sm:gap-3 min-[900px]:gap-[4vw]">
          <nav
            className="hidden items-center gap-[clamp(2rem,3vw,4rem)] min-[900px]:flex"
            aria-label={t({ sk: 'Hlavná navigácia', en: 'Main navigation' })}
          >
            {links.map(({ id, ...title }) => (
              <Link className="nav-item flex items-center gap-1.5 py-3" key={id} to={'/#' + id}>
                {t(title)}
                {id === 'kontakt' && <Arrow className="-rotate-45" />}
              </Link>
            ))}
          </nav>
          <Languages />
          <button
            type="button"
            aria-label={t({ sk: 'Otvoriť menu', en: 'Open menu' })}
            aria-haspopup="dialog"
            onClick={openMenu}
            className="-mr-2 flex size-11 flex-col items-center justify-center gap-[7px] min-[900px]:hidden"
          >
            <span className="h-px w-7 bg-current" />
            <span className="h-px w-7 bg-current" />
          </button>
        </div>
      </Container>
      <dialog
        ref={menu}
        className="mobile-menu m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-paper"
        aria-label="Menu"
      >
        <Container className="flex min-h-full flex-col pt-[env(safe-area-inset-top)] pb-12">
          <div className="flex h-20 items-center justify-between">
            <LogoLink onClick={close} />
            <button
              type="button"
              aria-label={t({ sk: 'Zavrieť menu', en: 'Close menu' })}
              className="-mr-2 size-11 text-4xl font-light"
              onClick={close}
            >
              ×
            </button>
          </div>
          <nav className="my-auto py-12">
            {links.map(({ id, ...title }) => (
              <Link
                key={id}
                onClick={close}
                to={'/#' + id}
                className="flex items-center justify-between border-t border-paper/25 py-4 font-disp text-4xl tracking-tight"
              >
                {t(title)} <Arrow className="-rotate-45 text-2xl" />
              </Link>
            ))}
          </nav>
          <a href={SITE.phoneHref} className="py-2.5">
            {SITE.phoneDisplay}
          </a>
          <a href={'mailto:' + SITE.email} className="py-2.5">
            {SITE.email}
          </a>
        </Container>
      </dialog>
    </header>
  );
}
