// Najhoršie realistické dáta pre dev prepínač (?data=worst | one | empty) — do produkcie sa nedostanú.
// Všetko, čo tu je, vie vzniknúť cez /admin: polia nemajú limit, projekt sa dá uložiť bez fotiek,
// projekty sa dajú mazať a nové sa pridávajú na koniec.
import type { Project } from './site';
import raw from './projects.json';

// funkcie, nie konštanty — v produkcii ich nikto nevolá, takže ich build celé vynechá
const real = () => (raw as { sk: Project[] }).sk;

export const worstProjects = (): Project[] => {
  const hy = real()[0].images;
  const jr = real()[1]?.images ?? hy;
  return [
  {
    // prvý projekt = hero: dlhý názov, dlhá lokalita, len jedna fotka, plocha napísaná ako „m2“
    id: 7,
    title: 'Rekonštrukcia a nadstavba rodinného domu s administratívnou prevádzkou',
    category: 'Komerčné',
    location: 'Bratislava – Karlova Ves, Dlhé diely',
    year: '2024–2026',
    area: 'cca 340 m2',
    images: [hy[3]],
    cover: 0,
    description:
      'Pôvodný dom z 80. rokov sme otvorili do záhrady a doplnili o ľahkú drevenú nadstavbu.\n\nPrízemie slúži ako kancelária s vlastným vstupom, poschodie je obytné. ' +
      'Fasáda kombinuje pôvodnú tehlu s novým obkladom zo smrekovca, ktorý časom zošedne a zjednotí sa so strechou. '.repeat(4),
  },
  {
    // krátky názov, chýbajúca plocha, kategória bez fotky na titulke (cover mimo rozsahu po ručnej úprave JSON)
    id: 8,
    title: 'Byt JO',
    category: 'Interiéry',
    location: 'Šaca',
    year: '2026',
    area: '',
    images: [jr[0], jr[1]],
    cover: 5,
    description: 'Malý byt pre jedného.',
  },
  {
    // nový projekt uložený bez fotiek
    id: 9,
    title: 'Interiér',
    category: 'Iné',
    location: '',
    year: '2026',
    area: '58',
    images: [],
    cover: 0,
    description: '',
  },
  {
    // tretí a ďalší projekt — na domovskej stránke sa musí objaviť tiež
    id: 10,
    title: 'Polyfunkčný objekt Hlavná 12',
    category: 'Komerčné',
    location: 'Košice',
    year: '2025',
    area: '1 284 m²',
    images: hy.slice(4, 16),
    cover: 0,
    description: 'Polyfunkčný objekt v pamiatkovej zóne.',
  },
  ];
};

export const oneProject = (): Project[] => real().slice(0, 1);
