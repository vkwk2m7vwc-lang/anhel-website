import type { Metadata } from "next";
import { locales, defaultLocale } from "@/i18n";
import { SITE_URL } from "@/lib/schema-org";

/**
 * Канонический адрес и языковые версии страницы.
 *
 * Зачем: раньше общий layout ставил ВСЕМ страницам canonical = главная.
 * Поисковики (Яндекс, Google, Bing) и опирающиеся на них ИИ-ассистенты
 * считали страницы продуктов копиями главной и не показывали их отдельно
 * по запросам вроде «насосные станции пожаротушения».
 *
 * Теперь каждая страница вызывает `pageAlternates(locale, "/её/путь")`
 * в своём generateMetadata. Логика адресов та же, что в sitemap.ts:
 * RU без префикса, EN/TR с `/<code>`, x-default указывает на RU.
 */
export function localizedUrl(locale: string, path: string): string {
  if (locale === defaultLocale) return `${SITE_URL}${path}`;
  return path === "/"
    ? `${SITE_URL}/${locale}`
    : `${SITE_URL}/${locale}${path}`;
}

export function pageAlternates(
  locale: string,
  path: string,
): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = localizedUrl(l, path);
  languages["x-default"] = localizedUrl(defaultLocale, path);
  return {
    canonical: localizedUrl(locale, path),
    languages,
  };
}
