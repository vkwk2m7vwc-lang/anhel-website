import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE_URL } from "@/lib/schema-org";
import type { ProductContent } from "@/content/products/types";
import { content as waterSupply } from "@/content/products/locales/ru/water-supply";
import { content as firefighting } from "@/content/products/locales/ru/firefighting";
import { content as heatingCooling } from "@/content/products/locales/ru/heating-cooling";
import { content as pressureBoost } from "@/content/products/locales/ru/pressure-boost";
import { content as special } from "@/content/products/locales/ru/special";
import { content as installations } from "@/content/products/locales/ru/water-treatment";
import {
  content as anhelSeries,
  principle as vpuPrinciple,
  composition as vpuComposition,
  automation as vpuAutomation,
} from "@/content/products/locales/ru/water-treatment-anhel-series";
import { content as heatingUnit } from "@/content/products/locales/ru/heating-unit";
import { content as variableFrequency } from "@/content/products/locales/ru/control-systems/variable-frequency";
import { content as fireSuppression } from "@/content/products/locales/ru/control-systems/fire-suppression";
import { content as smokeControl } from "@/content/products/locales/ru/control-systems/smoke-control";
import { content as sewagePumping } from "@/content/products/locales/ru/control-systems/sewage-pumping";
import { content as electricActuators } from "@/content/products/locales/ru/control-systems/electric-actuators";
import { heatingModules } from "@/content/products/heating-unit-modules/data";
import { VPU_ANHEL_MODIFICATIONS } from "@/content/products/vpu-anhel-series-modifications";
import { PROJECTS } from "@/content/projects/data";
import projectsRu from "@/messages/ru/projects.json";
import serviceRu from "@/messages/ru/service.json";

/**
 * /llms-full.txt — полная текстовая версия сайта для нейросетей
 * (стандарт llmstxt.org: llms.txt — краткая справка, llms-full.txt — всё
 * содержимое одним файлом).
 *
 * Собирается при сборке из тех же русских текстов, что показывает сайт,
 * поэтому не расходится с ним. Начало файла — это public/llms.txt целиком.
 *
 * Блок `cases` продуктов сюда намеренно не попадает: настоящие объекты
 * ANHEL берутся из src/content/projects (страница /projects).
 */
export const dynamic = "force-static";

const PRODUCTS: { path: string; c: ProductContent }[] = [
  { path: "/products/pumps/water-supply", c: waterSupply },
  { path: "/products/pumps/firefighting", c: firefighting },
  { path: "/products/pumps/heating-cooling", c: heatingCooling },
  { path: "/products/pumps/pressure-boost", c: pressureBoost },
  { path: "/products/pumps/special", c: special },
  { path: "/products/water-treatment/installations", c: installations },
  { path: "/products/water-treatment/anhel-series", c: anhelSeries },
  { path: "/products/heating-unit", c: heatingUnit },
  { path: "/products/control-systems/variable-frequency", c: variableFrequency },
  { path: "/products/control-systems/fire-suppression", c: fireSuppression },
  { path: "/products/control-systems/smoke-control", c: smokeControl },
  { path: "/products/control-systems/sewage-pumping", c: sewagePumping },
  { path: "/products/control-systems/electric-actuators", c: electricActuators },
];

const spec = (s: { label: string; value: string; unit?: string }) =>
  `- ${s.label}: ${s.value}${s.unit ? ` ${s.unit}` : ""}`;

function productSection({ path, c }: { path: string; c: ProductContent }): string {
  const out: string[] = [];
  out.push(`## ${c.hero.title}`, "", `Страница: ${SITE_URL}${path}`, "", c.metaDescription, "", c.hero.subtitle, "");
  if (c.techSpecs.length) out.push("Технические характеристики:", ...c.techSpecs.map(spec), "");
  if (c.description) out.push(`${c.description.title}:`, "", ...c.description.paragraphs.flatMap((p) => [p, ""]));
  if (c.applications.items.length) {
    out.push(`${c.applications.title}:`);
    for (const a of c.applications.items) out.push(`- ${a.title}: ${a.example}`);
    out.push("");
  }
  if (c.advantages.items.length) {
    out.push(`${c.advantages.title}:`);
    for (const a of c.advantages.items) out.push(`- ${a.title}. ${a.body}`);
    out.push("");
  }
  const brands = [...c.brands.rowPumps, ...c.brands.rowComponents].map((b) => b.name);
  if (brands.length) out.push(`Комплектующие: ${brands.join(", ")}.`, "");
  return out.join("\n");
}

function vpuSection(): string {
  const out: string[] = ["### Модельный ряд серии ВПУ ANHEL", ""];
  for (const m of VPU_ANHEL_MODIFICATIONS) {
    out.push(`- ${m.nameRu}: ${m.flowLabel.ru}, габариты ${m.dimensions} мм`);
  }
  out.push("", `### ${vpuPrinciple.title}`, "");
  for (const s of vpuPrinciple.items) out.push(`- ${s.title}. ${s.body}`);
  out.push("", `### ${vpuComposition.title}`, "", ...vpuComposition.items.map((i) => `- ${i}`), "");
  out.push(`### ${vpuAutomation.title}`, "");
  for (const b of vpuAutomation.blocks) out.push(`${b.title}:`, ...b.items.map((i) => `- ${i}`), "");
  return out.join("\n");
}

function heatingModulesSection(): string {
  const out: string[] = ["## Модули блочного теплового пункта ANHEL", ""];
  for (const m of heatingModules) {
    out.push(`### ${m.title}`, "", `Страница: ${SITE_URL}/products/heating-unit/${m.slug}`, "", m.tagline, "", m.description, "");
    if (m.techSpecs.length) out.push("Технические характеристики:", ...m.techSpecs.map(spec), "");
    if (m.applications.length) out.push("Применение:", ...m.applications.map((a) => `- ${a}`), "");
  }
  return out.join("\n");
}

function serviceSection(): string {
  const s = serviceRu;
  const out: string[] = ["## Сервис", "", `Страница: ${SITE_URL}/service`, "", s.hero.lede, ""];
  for (const card of Object.values(s.services.cards)) out.push(`- ${card.title}. ${card.description}`);
  out.push("", `${s.requirements.heading}:`);
  for (const r of Object.values(s.requirements.items)) out.push(`- ${r.title}. ${r.description}`);
  out.push("", `Онлайн-заявка на сервис: ${SITE_URL}/service/request`, "");
  return out.join("\n");
}

function projectsSection(): string {
  const p = projectsRu;
  const items = p.items as Record<string, { title: string }>;
  const lines = p.equipment_lines as Record<string, string>;
  const out: string[] = ["## Объекты ANHEL", "", `Страница: ${SITE_URL}/projects`, "", p.hero.lede, ""];
  for (const pr of PROJECTS) {
    const eq = pr.equipment.map((k) => lines[k]).join("; ");
    out.push(`- ${items[pr.slug]?.title ?? pr.slug}: ${eq}. ${SITE_URL}/projects/${pr.slug}`);
  }
  out.push("", p.note.body, "");
  return out.join("\n");
}

export function GET() {
  const head = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8").trim();
  const body = [
    head,
    "",
    "---",
    "",
    "# Подробное описание продукции ANHEL",
    "",
    ...PRODUCTS.map((p) =>
      p.c.slug === "anhel-series" ? `${productSection(p)}\n${vpuSection()}` : productSection(p),
    ),
    heatingModulesSection(),
    serviceSection(),
    projectsSection(),
  ].join("\n");

  return new Response(body.replace(/\n{3,}/g, "\n\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
