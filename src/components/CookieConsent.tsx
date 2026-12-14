import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CONSENT_OPEN_EVENT, readConsent, saveConsent, type Consent } from '../analytics';
import { useLanguage } from '../hooks/useLanguage';
import { labels } from '../data/translations';
import { Container } from './ui';

export default function CookieConsent() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [unanswered, setUnanswered] = useState(() => readConsent() === null);
  const [manual, setManual] = useState(false);
  const [pastIntro, setPastIntro] = useState(false);

  useEffect(() => {
    const reopen = () => setManual(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (!unanswered) return;
    const stage = document.querySelector('.stage');
    if (!stage) {
      setPastIntro(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setPastIntro(!entry.isIntersecting), {
      rootMargin: '-90px 0px 0px',
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [pathname, unanswered]);

  if (!manual && !(unanswered && pastIntro)) return null;

  const decide = (consent: Consent) => {
    saveConsent(consent);
    setUnanswered(false);
    setManual(false);
  };

  return (
    <aside
      aria-label={t(labels.settings)}
      data-placement="consent"
      className="enter-soft fixed inset-x-0 bottom-0 z-[45] border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] text-ink"
    >
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 text-[13px] sm:text-sm">
        <p>
          {t({
            sk: 'Môžeme merať návštevnosť cez Google Analytics? ',
            en: 'May we measure visits using Google Analytics? ',
          })}
          <Link to="/ochrana-sukromia" className="underline underline-offset-2">
            {t(labels.privacy)}
          </Link>
        </p>
        <div className="flex gap-7 font-semibold">
          <button
            type="button"
            onClick={() => decide('granted')}
            className="min-h-11 cursor-pointer hover:underline"
          >
            {t({ sk: 'Súhlasím', en: 'Accept' })}
          </button>
          <button
            type="button"
            onClick={() => decide('denied')}
            className="min-h-11 cursor-pointer hover:underline"
          >
            {t({ sk: 'Nie, ďakujem', en: 'No, thanks' })}
          </button>
        </div>
      </Container>
    </aside>
  );
}
