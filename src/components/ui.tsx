import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useLanguage } from '../hooks/useLanguage';
import { labels } from '../data/translations';

/* ---------- reveal pri skrolovaní ---------- */

export function Reveal({
  children,
  delay = 0,
  className = '',
  clip = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Fotka: odkrytie zdola nahor (clip-path) namiesto fade + posunu. */
  clip?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${clip ? 'reveal-clip' : ''} ${inView ? 'is-in' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------- ikony ---------- */

export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={`h-[1em] w-[1em] ${className}`} aria-hidden>
    <path d="M3 12h17m0 0-6.5-6.5M20 12l-6.5 6.5" stroke="currentColor" strokeWidth="1.35" />
  </svg>
);

/* ---------- prechod projekt → detail ---------- */

/**
 * Klik na projekt: fotka označená data-morph sa plynule premení na hlavnú fotku detailu
 * (View Transitions API, beží v CSS mimo hlavného vlákna). Bez podpory prehliadača,
 * pri Ctrl/⌘-kliku alebo strednom tlačidle ide obyčajná navigácia.
 */
export function useMorphNavigate() {
  const navigate = useNavigate();
  return (e: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const source = e.currentTarget.querySelector<HTMLElement>('[data-morph]');
    if (!source) return;
    e.preventDefault();
    source.style.viewTransitionName = 'project-image';
    document.startViewTransition(() => {
      source.style.viewTransitionName = '';
      flushSync(() => navigate(to));
    });
  };
}

/* ---------- logo ---------- */

export function Logo({ className = '' }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <span className={`inline-flex items-center gap-2.5 align-middle ${className}`}>
      <svg
        viewBox="0 0 151.44 183.76"
        className="h-[31px] w-auto shrink-0 md:h-[38px]"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="0.12" y="164.09" width="151.19" height="19.52" />
        <polygon points="151.19 144.93 122.95 144.89 75.79 54.42 75.72 54.29 28.49 144.89 0.25 144.93 75.72 0.32 151.19 144.93" />
      </svg>
      <span className="text-[26px] leading-none font-[730] tracking-[.02em] md:text-[32px]">ARHOS</span>
      <span className="ml-3 hidden border-l border-current/40 pl-5 text-[13px] leading-[1.14] font-medium whitespace-pre-line sm:block">
        {t({ sk: 'Architektonický\nateliér', en: 'Architecture\nstudio' })}
      </span>
    </span>
  );
}

/* ---------- logo ako odkaz na domov ---------- */

/**
 * Logo odkazuje na domovskú stránku. Keď na nej už sme, samotný <Link to="/">
 * neurobí nič — preto v tom prípade odrolujeme hore sami (a zhodíme #kotvu).
 */
export function LogoLink({ onClick, className = '' }: { onClick?: () => void; className?: string }) {
  const { t } = useLanguage();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  return (
    <Link
      to="/"
      aria-label={'ARHOS — ' + t(labels.home)}
      className={`hit ${className}`}
      onClick={(e) => {
        onClick?.();
        if (pathname !== '/') return;
        e.preventDefault();
        if (hash) navigate('/', { replace: true });
        else window.scrollTo(0, 0);
      }}
    >
      <Logo />
    </Link>
  );
}

/* ---------- CTA tlačidlá ---------- */

const btnBase =
  'press group inline-flex cursor-pointer items-center justify-center gap-3 px-7 py-4 text-[15px] font-semibold';

const btnVariants = {
  ink: 'bg-ink text-paper hover:bg-acc',
  paper: 'bg-paper text-ink hover:bg-paper2',
} as const;

export function CTAButton({
  children,
  variant = 'paper',
  disabled = false,
  onClick,
}: {
  children: ReactNode;
  variant?: keyof typeof btnVariants;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type={onClick ? 'button' : 'submit'}
      onClick={onClick}
      disabled={disabled}
      className={`${btnBase} ${btnVariants[variant]} disabled:cursor-wait disabled:opacity-60`}
    >
      {children}
      <Arrow className="transition-transform duration-200 ease-out group-hover:translate-x-1.5" />
    </button>
  );
}

/* ---------- kontajner ---------- */

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`gutter mx-auto max-w-[1920px] ${className}`}>{children}</div>;
}
