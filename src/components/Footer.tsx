import { Link } from 'react-router-dom';
import { CONSENT_OPEN_EVENT } from '../analytics';
import { SITE } from '../data/site';
import { useLanguage } from '../hooks/useLanguage';
import { labels, sections } from '../data/translations';
import { Arrow, Container, LogoLink } from './ui';

export default function Footer() {
  const { t, projects } = useLanguage();
  return (
    <footer className="bg-ink pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7 border-y border-paper/25 py-10 md:py-14">
          <LogoLink />
          <nav
            className="flex flex-wrap gap-x-6 text-[15px]"
            aria-label={t({ sk: 'Pätička', en: 'Footer' })}
          >
            {sections
              .filter((s) => projects.length || s.id !== 'projekty')
              .map((s) => (
                <Link key={s.id} className="py-3 hover:underline" to={'/#' + s.id}>
                  {t(s)}
                </Link>
              ))}
            <Link to="/#proces" className="py-3 hover:underline">
              {t(labels.process)}
            </Link>
          </nav>
          <div className="flex gap-7">
            {[
              ['Instagram', SITE.instagram],
              ['Facebook', SITE.facebook],
            ].map(([label, url]) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 py-3 text-sm hover:underline"
              >
                {label} <Arrow className="-rotate-45" />
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 pt-6 text-[13px] text-paper/75">
          <p>© {new Date().getFullYear()} ARHOS</p>
          <div className="flex flex-wrap gap-x-6">
            <Link to="/ochrana-sukromia" className="py-3 hover:underline">
              {t(labels.privacy)}
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
              className="cursor-pointer py-3 hover:underline"
            >
              {t(labels.settings)}
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
