// Dev-only prepínač testovacích dát (break-ui). Nikdy sa nerenderuje v produkcii.
const STATES = [
  ['demo', 'Demo data'],
  ['worst', 'Worst case'],
  ['one', 'One'],
  ['empty', 'Empty'],
] as const;

export default function DevDataToggle() {
  const current = new URLSearchParams(window.location.search).get('data') ?? 'demo';
  return (
    <div
      style={{ font: '12px system-ui, sans-serif' }}
      className="fixed top-[88px] left-1/2 z-[90] flex -translate-x-1/2 gap-0.5 rounded-full bg-neutral-300 p-0.5 shadow"
    >
      {STATES.map(([key, label]) => (
        <a
          key={key}
          href={key === 'demo' ? window.location.pathname : `${window.location.pathname}?data=${key}`}
          className={`rounded-full px-3 py-1 text-neutral-800 ${current === key ? 'bg-white' : ''}`}
        >
          {label}
        </a>
      ))}
    </div>
  );
}
