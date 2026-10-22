import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CONSENT_OPEN_EVENT, readConsent, saveConsent, type Consent } from '../analytics';

/**
 * Súhlas s analytikou. Bez súhlasu sa GA vôbec nenačíta. „Nie, ďakujem“ je rovnako
 * ľahké ako „Súhlasím“ a rozhodnutie sa dá zmeniť odkazom v pätičke.
 * Prerender (puppeteer, navigator.webdriver) lištu nevykreslí — nemá byť v statickom HTML.
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(() => !navigator.webdriver && readConsent() === null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reopen = () => {
      setLeaving(false);
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const decide = (consent: Consent) => {
    saveConsent(consent);
    setLeaving(true); // odchod 150 ms (rýchlejší než príchod), potom odmontovať
    window.setTimeout(() => setOpen(false), 200);
  };

  return (
    <div
      role="region"
      aria-label="Súhlas s analytikou"
      data-placement="consent"
      className={`enter-soft fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] left-[max(1rem,env(safe-area-inset-left,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] z-[45] bg-ink p-5 text-paper shadow-[0_8px_30px_rgb(20_19_16/0.25)] md:right-auto md:bottom-6 md:max-w-[400px] ${
        leaving ? 'is-leaving pointer-events-none' : ''
      }`}
    >
      <p className="text-[14px] leading-relaxed text-paper/85">
        Radi by sme merali návštevnosť cez Google Analytics, aby sme vedeli, čo na webe
        funguje. Bez vášho súhlasu nemeriame nič.{' '}
        <Link to="/ochrana-sukromia" className="hit underline underline-offset-2 hover:text-acc">
          Viac
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => decide('granted')}
          className="press cursor-pointer bg-paper px-4 py-3 font-disp text-[12px] uppercase tracking-[0.14em] text-ink hover:bg-acc hover:text-paper"
        >
          Súhlasím
        </button>
        <button
          type="button"
          onClick={() => decide('denied')}
          className="press cursor-pointer border border-paper/30 px-4 py-3 font-disp text-[12px] uppercase tracking-[0.14em] hover:border-acc hover:text-acc"
        >
          Nie, ďakujem
        </button>
      </div>
    </div>
  );
}
