const measurement = 'G-MYGCWPP5NJ';
let enabled = false;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: IArguments[];
    'ga-disable-G-MYGCWPP5NJ'?: boolean;
  }
}

function enableAnalytics() {
  if (location.hostname !== 'www.arhos.sk' || location.pathname.toLowerCase().startsWith('/admin')) return;
  window['ga-disable-G-MYGCWPP5NJ'] = false;
  enabled = true;
  if (window.gtag) {
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer?.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_personalization: 'denied',
    ad_user_data: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', measurement);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
  document.head.appendChild(script);
}

const CONSENT_KEY = 'arhos-consent';
export type Consent = 'granted' | 'denied';

/** Udalosť ide do GA len vtedy, keď je GA načítaná — teda so súhlasom. */
export function track(event: string, params?: Record<string, string>) {
  if (enabled) window.gtag?.('event', event, params);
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
    enableAnalytics();
    return;
  }
  // odvolaný súhlas: GA v tejto relácii zastaviť a zmazať jej cookies
  enabled = false;
  window['ga-disable-G-MYGCWPP5NJ'] = true;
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
  if (location.pathname.toLowerCase().startsWith('/admin')) return;
  if (readConsent() === 'granted') enableAnalytics();
  window.addEventListener('storage', (event) => {
    if (event.key !== CONSENT_KEY) return;
    if (event.newValue === 'granted') enableAnalytics();
    else {
      enabled = false;
      window['ga-disable-G-MYGCWPP5NJ'] = true;
    }
  });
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
