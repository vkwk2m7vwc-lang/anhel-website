import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { ProductHero } from "@/components/product-page/ProductHero";
import { ProductPageShell } from "@/components/product-page/ProductPageShell";
import { TechSpecsGrid } from "@/components/product-page/TechSpecsGrid";
import { ApplicationsGrid } from "@/components/product-page/ApplicationsGrid";
import { BrandsStrip } from "@/components/product-page/BrandsStrip";
import { AdvantagesGrid } from "@/components/product-page/AdvantagesGrid";
import { GalleryRail } from "@/components/product-page/GalleryRail";
import { DescriptionSection } from "@/components/product-page/DescriptionSection";
import { RelatedProjectsSection } from "@/components/product-page/RelatedProjectsSection";
import { DocumentsGrid } from "@/components/product-page/DocumentsGrid";
import { ProductCtaFooter } from "@/components/product-page/ProductCtaFooter";
import { getFirefightingContent } from "@/content/products/firefighting";
import {
  breadcrumbLd,
  ldScriptProps,
  productLd,
} from "@/lib/schema-org";

/**
 * /products/pumps/firefighting
 *
 * Reference product page for the site — everything we build here
 * becomes the template for water-supply, heating-unit, and
 * water-treatment. Content lives in
 * `src/content/products/firefighting.ts`; this file is only the
 * assembly.
 *
 * Section map (renumbered in audit round-1 to remove the 04 gap
 * left behind by merging the old «Как работает» into section 3):
 *   01 Hero                           ✓  ProductHero
 *   02 Тех. характеристики             ✓  TechSpecsGrid
 *   03 Как срабатывает (+ 4 системы)   ✓  HowItWorksSection
 *   04 Применение                      ✓  ApplicationsGrid
 *   05 Бренды насосов + комплектующие  ✓  BrandsStrip
 *   06 Преимущества (9 пунктов)        ✓  AdvantagesGrid
 *   07 Галерея                         ✓  GalleryRail (skeletons)
 *   08 Кейсы                           ✓  CasesCarousel (skeletons)
 *   09 Опросный лист (квиз)            ✓  QuizSection (UI only)
 *   10 Документация                    ✓  DocumentsGrid
 *   11 Финальный CTA + соседние        ✓  ProductCtaFooter
 *
 * The `#quiz` anchor referenced by the hero CTAs lands with section 09.
 */
export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const content = getFirefightingContent(locale);
  return {
    alternates: pageAlternates(locale, "/products/pumps/firefighting"),
    title: content.metaTitle,
    description: content.metaDescription,
    openGraph: {
      type: "website",
      title: `${content.metaTitle} · ANHEL®`,
      description: content.metaDescription,
      url: `/products/pumps/firefighting`,
      images: [{ url: content.hero.image.src, alt: content.hero.image.alt }],
    },
  };
}

export default function FirefightingProductPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const content = getFirefightingContent(locale);
  const tProj = useTranslations("products.related_projects");
  const {
    slug,
    hero,
    techSpecs,
    description,
    accent,
    applications,
    brands,
    advantages,
    gallery,
    documents,
    footerCta,
  } = content;

  // Schema.org Product + Breadcrumb. Model `HVS-NU` — working draft
  // (см. _docs/water_supply_report.md, замена одной строкой когда
  // заказчик финализирует серийное обозначение).
  const productJsonLd = productLd({
    slug,
    name: content.metaTitle,
    description: content.metaDescription,
    image: content.hero.image.src,
    category: "Pump / Fire suppression",
    model: "HVS-NU",
  });
  const breadcrumbJsonLd = breadcrumbLd(
    content.hero.breadcrumbs.map((b, i, arr) => ({
      name: b.label,
      url: b.href ?? (i === arr.length - 1 ? `/products/pumps/${slug}` : "/products"),
    })),
  );

  return (
    <ProductPageShell accent={accent}>
      <script {...ldScriptProps(productJsonLd)} />
      <script {...ldScriptProps(breadcrumbJsonLd)} />

      <ProductHero content={hero} accent={accent} />
      <TechSpecsGrid specs={techSpecs} />
      {description ? <DescriptionSection content={description} /> : null}
      <ApplicationsGrid content={applications} />
      <BrandsStrip content={brands} />
      <AdvantagesGrid content={advantages} />
      <GalleryRail content={gallery} />
      <RelatedProjectsSection productSlug={slug} tag={tProj("projects_tag")} />
      <DocumentsGrid content={documents} />
      <ProductCtaFooter content={footerCta} currentSlug={slug} />
      {/*
        Deferred: quiz email / Telegram / Turnstile backend.
      */}
    </ProductPageShell>
  );
}
