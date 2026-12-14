# ARHOS · Správa portfólia

## Pridanie fotografií

1. Na [www.arhos.sk/admin](https://www.arhos.sk/admin) sa prihláste heslom správcu. Na mobile otvorí zoznam tlačidlo **Projekty**.
2. Vyberte projekt alebo **Pridať projekt**. Pri novom projekte vyplňte názov a prípadne lokalitu priamo nad plochou na nahrávanie. Potrebujete aspoň jeden záber. V **Údajoch projektu** môžete doplniť lokalitu, plochu, rok, kategóriu, opis aj anglickú verziu.
3. Na karte **Fotografie** kliknite na **Vybrať súbory** alebo ich presuňte do vyznačenej plochy. Môžete vybrať naraz viac obrázkov JPG, PNG a WebP, každý najviac 30 MB a 80 megapixelov. V jednom projekte môže byť do 100 rôznych záberov.
4. Poradie upravíte presunutím alebo šípkami. Kliknutím na fotku pridáte popis v slovenčine a angličtine. **Titulná fotografia** je v zozname projektov a prvá v detaile. **Použiť na úvode** vyberie jeden záber tohto projektu do úvodnej prezentácie. Automatický výber sa dá obnoviť v detaile zvolenej fotografie. **Hlavný projekt** v údajoch projektu sa zobrazí na úvode ako prvý.
5. Cez **Náhľad** skontrolujte celý projekt aj zväčšené fotky. Prepínač SK / EN mení jazyk iba v náhľade. Ak anglický text chýba, použije sa slovenský.
6. V **Publikovať** si pozrite počet projektov, fotografií a prípadné odstránené projekty. **Potvrdiť publikovanie** odošle všetky zmeny v portfóliu naraz. Počkajte na dokončenie, potom sa odhláste.

### Koncept a originály

- Kým publikovanie nepotvrdíte, rozpracované úpravy a nové fotografie sú v úložisku tohto prehliadača (IndexedDB). Počkajte na hlásenie **Koncept v prehliadači**. V podporovaných prehliadačoch sa dá naraz upravovať len v jednej karte. Koncept sa neprenáša medzi zariadeniami, rôznymi adresami ani profilmi.
- **Späť** vráti posledné odstránenie pred ďalšou úpravou. **Zahodiť** zmaže celý lokálny koncept. Odhlásenie koncept zachová. Na prácu používajte vlastný chránený profil. Na zdieľanom zariadení pred odhlásením koncept po úspešnom publikovaní skontrolujte alebo nepotrebný koncept zahoďte.
- Originály si odložte osobitne. Editor pripraví kópie bez pôvodných EXIF údajov, s dlhšou stranou najviac 2 560 px a veľkosťou do 4 MB. Priehľadné miesta budú biele. Nahrávajte iba zábery určené na zverejnenie.
- Server skontroluje každú snímku, pripraví dve veľkosti WebP a uloží ich do verejného úložiska Vercel Blob. Potom aplikácia zapíše súbor `src/data/projects.json` do verejného repozitára na GitHube. Po úspešnom nasadení Vercel aktualizuje web. Odstránenie z galérie nevymaže pôvodný súbor z úložiska ani odkaz z histórie. Pri prerušení môžu byť už nahrané snímky dostupné komukoľvek s ich adresou. Pri opakovaní používa rovnaká snímka rovnakú adresu.

### Keď sa niečo nepodarí

- Pri vypršaní prihlásenia sa prihláste v rovnakom prehliadači. Ak prehliadač neuložil koncept, nechajte okno otvorené a skontrolujte voľný priestor.
- Ak na serveri vznikla novšia verzia, editor zastaví publikovanie. Skopírujte si potrebné texty, uchovajte pôvodné fotky a až potom zahoďte starý koncept. Načítajú sa aktuálne dáta, v ktorých môžete zmeny zopakovať.
- Pri výpadku počas publikovania skontrolujte poslednú zmenu na GitHube a stav nasadenia na Verceli. Po potvrdenom zápise už netreba rovnaké dáta posielať znova. Pri potrebe návratu obnovte predchádzajúci obsah súboru v novom commite, aby zostala zachovaná história.
- Pri chybe prihlásenia po viacerých pokusoch počkajte aspoň päť minút. Ak chýba konfigurácia, skontrolujte časť nižšie.

## Jednorazové nastavenie pre správcu webu

Lokálny náhľad na [127.0.0.1:4217/admin](http://127.0.0.1:4217/admin) funguje bez hesla. Nedá sa z neho publikovať na živý web. Na Verceli sú zápisy povolené iba v prostredí Production na doméne `www.arhos.sk`. Overte, že sú zapnuté systémové premenné vrátane `VERCEL_ENV`.

V projekte **arhos** na Verceli nastavte tieto serverové premenné iba pre Production. Tajné hodnoty nevpisujte do zdrojových súborov ani do komunikácie.

| Premenná | Hodnota |
| --- | --- |
| `ARHOS_ADMIN_PASSWORD` | Nové, jedinečné, náhodné heslo zo správcu hesiel. Odporúčaných 32 alebo viac znakov, aplikácia vyžaduje 24 až 512. |
| `GITHUB_TOKEN` | Samostatný fine-grained token pre `mahospodar-code/arhos` s právom Contents na čítanie a zápis. Musí mať povolený zápis do vetvy `main`. |
| `BLOB_STORE_ID` | Nastavuje Vercel pripojením verejného Blob úložiska `arhos-portfolio` k projektu `arhos`. Server používa krátkodobé prihlásenie OIDC. |

Úložisko je určené výlučne na zábery do verejného portfólia. Pri presune do iného úložiska treba aktualizovať aj povolenú doménu v `vercel.json`, `server/portfolio.js` a `src/data/photos.ts`. Na bežné pridávanie projektov netreba prístup do Cloudinary.

Predvolené hodnoty `GITHUB_REPO_OWNER` a `GITHUB_REPO_NAME` sú v [.env.example](.env.example). Obe sú voliteľné. Bez GitHub tokenu alebo platného nastavenia hesla zostane správa zamknutá. Bez pripojenia úložiska sa dajú upravovať existujúce texty a poradie, nahrávanie nových obrázkov zostane zamknuté.

### Kontrolný zoznam pred spustením

1. Skontrolujte poslednú verziu portfólia vo vetve `main` a zachovajte aj prípadné novšie úpravy. Pred nasadením spustite `npm ci`, `npm test`, `npm audit` a `npm run build`.
2. Vytvorte nové heslo. Staré heslo považujte za potenciálne zverejnené, ak sa použilo s predponou `VITE_`. [Vite sprístupňuje tieto hodnoty klientovi](https://vite.dev/guide/env-and-mode). Odstráňte prípadné staré `VITE_ADMIN_PASSWORD` a `ADMIN_PASSWORD`, obmedzte prístup k starým nasadeniam a zrušte predošlé nepotrebné tokeny. Zapnite dvojfaktorové overenie na GitHube, Verceli aj Cloudinary.
3. Na Verceli nastavte zdieľané obmedzenie počtu požiadaviek podľa IP pre `POST /api/login`, napríklad 6 požiadaviek za 5 minút. Vstavaná ochrana aplikácie počíta pokusy len v pamäti jednotlivej inštancie. Na `/api/publish` neposielajte rovnaký nízky limit, touto cestou idú aj jednotlivé snímky.
4. Nasaďte aktuálny kód s novými premennými. Pri prechode v Cloudinary vypnite starú nepodpísanú predvoľbu `arhos_web` a odstráňte prípadné `VITE_CLOUDINARY_UPLOAD_PRESET` a `VITE_CLOUDINARY_CLOUD_NAME`. Skontrolujte aj iné nepotrebné verejné predvoľby. Nové zábery spracúva server a odosiela ich do [Vercel Blob](https://vercel.com/docs/vercel-blob/public-storage).
5. Na produkčnej doméne overte prihlásenie a odhlásenie. Pri prvej schválenej úprave skontrolujte nahratie, zmenu na GitHube, dokončenie nasadenia, obe jazykové verzie a mobilné zobrazenie. Po zmene serverových premenných treba vytvoriť nové nasadenie.

Prihlásenie je určené jednému správcovi. Podpísaná cookie `__Host-arhos` platí dve hodiny a používa HttpOnly, Secure a SameSite=Strict. Odhlásenie ju zmaže v danom prehliadači. Pri podozrení na únik zmeňte heslo a nasaďte novú verziu, čím zneplatníte aj ostatné relácie na tejto verzii. Samostatné odvolanie jednej skopírovanej relácie server neuchováva.
