import { useMeta } from '../hooks/useMeta';
import Hero from '../components/Hero';
import { useLanguage } from '../hooks/useLanguage';
import { selection, photo } from '../data/photos';
import Services from '../components/Services';
import Projects from '../components/Projects';
import Process from '../components/Process';
import Atelier from '../components/Atelier';
import Contact from '../components/Contact';

export default function Home() {
  const { t, projects } = useLanguage();
  const first = selection(projects)[0];
  useMeta({
    title: t({
      sk: 'ARHOS — Architektonický ateliér | Michalovce, Košice, Bratislava',
      en: 'ARHOS — Architecture studio | Michalovce, Košice, Bratislava',
    }),
    description: t({
      sk: 'Rodinné domy, rekonštrukcie a interiéry. Architektonický ateliér ARHOS v Michalovciach, Košiciach a Bratislave. Pozrite si návrhy a dohodnite si konzultáciu.',
      en: 'ARHOS designs houses, renovations and interiors in Michalovce, Košice and Bratislava, Slovakia. Explore our projects and get in touch.',
    }),
    image: first ? new URL(photo(first.url).src, 'https://www.arhos.sk').href : undefined,
    path: '/',
  });

  return (
    <>
      <Hero />
      <Projects />
      <Atelier />
      <Services />
      <Process />
      <Contact />
    </>
  );
}
