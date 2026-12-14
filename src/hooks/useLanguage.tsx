import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { projects, type Project } from '../data/site';
import raw from '../data/projects.json';

type Language = 'sk' | 'en';
type Translation = { sk: string; en: string };

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
}>({ language: 'sk', setLanguage: () => {} });

const categories: Record<string, string> = {
  Rezidenčné: 'Residential',
  Interiéry: 'Interiors',
  Komerčné: 'Commercial',
  Iné: 'Other',
};

// SK is the source of truth for published images, order, cover and site data.
export function englishProject(project: Project): Project {
  const en = raw.en.find(
    (p) => p.id === project.id && p.images.some((src) => project.images.includes(src)),
  );
  return {
    ...project,
    title: (project.titleEn ?? en?.title) || project.title,
    description: (project.descriptionEn ?? en?.description) || project.description,
    category: categories[project.category] || project.category,
    area: project.area?.replace(',', '.'),
  };
}

const englishProjects = projects.map(englishProject);

export function LanguageProvider({
  children,
  preview = false,
}: {
  children: ReactNode;
  preview?: boolean;
}) {
  const [language, setLanguage] = useState<Language>(() => {
    if (preview) return 'sk';
    try {
      return localStorage.getItem('arhos-lang') === 'en' ? 'en' : 'sk';
    } catch {
      return 'sk';
    }
  });
  useEffect(() => {
    if (preview) return;
    document.documentElement.lang = language;
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute('content', language === 'sk' ? 'sk_SK' : 'en_GB');
    try {
      localStorage.setItem('arhos-lang', language);
    } catch {
      /* private browsing */
    }
  }, [language, preview]);
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  const t = (text: Translation) => text[ctx.language];
  return { ...ctx, t, projects: ctx.language === 'en' ? englishProjects : projects };
}
