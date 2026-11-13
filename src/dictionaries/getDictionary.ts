import type { Locale } from '@/i18n';

const dictionaries = {
  en: () => import('./en.json').then((module) => module.default),
  th: () => import('./th.json').then((module) => module.default),
  zh: () => import('./zh.json').then((module) => module.default),
  ko: () => import('./ko.json').then((module) => module.default),
};

export const getDictionary = async (locale?: string | null) => {
  const safeLocale = (locale && locale in dictionaries) ? (locale as keyof typeof dictionaries) : 'en';
  return dictionaries[safeLocale]();
};
