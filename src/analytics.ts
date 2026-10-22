// Google Analytics až po súhlase. index.html definuje gtag a window.loadAnalytics,
// ktoré skript GA vloží až keď je súhlas uložený (alebo ho návštevník práve dal).

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    loadAnalytics?: () => void;
    __gaLoaded?: boolean;
  }
}

const CONSENT_KEY = 'arhos-consent';
export type Consent = 'granted' | 'denied';

/** Udalosť ide do GA len vtedy, keď je GA načítaná — teda so súhlasom. */
export function track(event: string, params?: Record<string, string>) {
  if (window.__gaLoaded) window.gtag?.('event', event, params);
}

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // súkromné okno a pod. — rozhodnutie platí aspoň do zatvorenia stránky
  }
  if (consent === 'granted') {
    window.loadAnalytics?.();
    return;
  }
  // odvolaný súhlas: GA v tejto relácii zastaviť a zmazať jej cookies
  window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  const domain = window.location.hostname.replace(/^www\./, '');
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim();
    if (!name.startsWith('_ga')) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
  }
}

/** Lišta so súhlasom sa dá kedykoľvek znova otvoriť (odkaz v pätičke). */
export const CONSENT_OPEN_EVENT = 'arhos:consent-open';

/**
 * Kliky na telefón, e-mail a WhatsApp — jeden listener pre celý web.
 * `placement` povie, ktoré miesto kontakt prinieslo (hlavička, mobilná lišta, sekcia Kontakt…).
 */
export function installContactTracking() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    const method = href.startsWith('tel:')
      ? 'phone'
      : href.startsWith('mailto:')
        ? 'email'
        : href.includes('wa.me/')
          ? 'whatsapp'
          : null;
    if (!method) return;
    const placement =
      a.closest('[data-placement]')?.getAttribute('data-placement') ??
      a.closest('section[id]')?.id ??
      a.closest('header, footer')?.tagName.toLowerCase() ??
      'page';
    track('contact_click', { method, placement });
  });
}
