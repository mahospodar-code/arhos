import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PhoneIcon } from './ui';
import { SITE } from '../data/site';

/** Mobilná lišta s CTA — skryje sa, keď je na obrazovke kontaktná sekcia. */
export default function MobileCTA() {
  const [hidden, setHidden] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setHidden(false);
    const el = document.getElementById('kontakt');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), {
      threshold: 0.12,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  return (
    <div
      data-placement="mobile-bar"
      inert={hidden}
      className={`fixed inset-x-0 bottom-0 z-40 transition-[translate,opacity] ease-drawer md:hidden ${
        hidden
          ? 'translate-y-full duration-200 motion-reduce:translate-y-0 motion-reduce:opacity-0'
          : 'duration-300'
      }`}
    >
      <div className="grid grid-cols-2 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]">
        <a
          href={SITE.phoneHref}
          className="press flex items-center justify-center gap-2.5 py-4 font-disp text-[12px] uppercase tracking-[0.15em] text-ink active:bg-paper2"
        >
          <PhoneIcon /> Zavolať
        </a>
        <Link
          to="/#kontakt"
          className="press flex items-center justify-center gap-2.5 bg-ink py-4 font-disp text-[12px] uppercase tracking-[0.15em] text-paper active:bg-ink2"
        >
          Konzultácia
        </Link>
      </div>
    </div>
  );
}
