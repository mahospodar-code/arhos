# ARHOS ateliér

Portfólio architektonického ateliéru ARHOS v slovenčine a angličtine. React 19, Vite 7, Tailwind CSS 4 a TypeScript. Serverové funkcie sú určené pre Vercel.

## Lokálny vývoj

Použite Node.js 22.14 alebo novší kompatibilný runtime a npm.

```bash
npm ci
npm test
npm run dev -- --host 127.0.0.1
```

[Verejný web](http://127.0.0.1:5199/) a [správa portfólia](http://127.0.0.1:5199/admin) fungujú lokálne bez kľúčov. Editor v lokálnom režime ukladá koncepty iba do úložiska prehliadača. Každý port má samostatný koncept.

```bash
npm audit
npm run build
npm run preview -- --host 127.0.0.1 --port 4217 --strictPort
```

Produkčný náhľad je na [127.0.0.1:4217](http://127.0.0.1:4217/). Testy používajú izolované odpovede GitHubu a úložiska fotografií. Zostavenie generuje aj statické verejné HTML a mapu stránok. V jeho výstupe skontrolujte výsledok pre každú adresu, pretože generovanie HTML je doplnkový krok.

## Štruktúra

- `src/data/projects.json` obsahuje poradie, obrázky, úvodný záber, titulku, popisy a preklady projektov.
- `src/data/photos.ts`, `src/data/portfolio.json` a `public/images/portfolio/` zabezpečujú výber záberov a dve veľkosti WebP pre 39 pôvodných vizualizácií. Nové fotografie sa po kontrole a zmenšení na serveri načítavajú z vyhradeného úložiska Vercel Blob.
- `src/components/Elevation.tsx` obsahuje štyri ilustračné kresby podľa vizualizácií ateliéru.
- `src/data/site.ts` obsahuje kontakty, sociálne siete a adresu Formspree.
- `src/pages/` a `src/components/` tvoria verejnú časť. Editor je v `src/pages/Admin.tsx` a `src/admin/`.
- `api/login.js`, `api/publish.js` a `server/` zabezpečujú prihlásenie, kontrolu verzie, validáciu obsahu, autorizované nahrávanie do Vercel Blob aj zápis do GitHubu. Testy sú v `tests/`.
- `scripts/prerender.mjs` pripraví verejné HTML, samostatnú vstupnú stránku editora a `sitemap.xml`. Súbor `vercel.json` nastavuje smerovanie a bezpečnostné hlavičky.

## Nasadenie

Pred prvým nasadením nastavte produkčné premenné a ochranu prihlásenia podľa [návodu na správu webu](ADMIN_GUIDE.md). Pri aktívnej integrácii Vercelu zápis na `main` spustí nové nasadenie. To platí aj pre publikovanie cez administráciu.
