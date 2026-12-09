import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/schema-org";

/**
 * robots.txt generator (Next 14 convention).
 *
 * Сайт открыт для всех поисковиков и ИИ-ассистентов, закрыт только /api/.
 *
 * /_next/ больше НЕ закрываем: там лежат CSS и JS, без которых Google и
 * Яндекс не могут отрисовать страницу и оценить её так, как её видит
 * человек.
 *
 * ИИ-роботы перечислены явно. Для них действует та же политика, что для
 * «*», но явное разрешение — сигнал, что сайт хочет попадать в ответы
 * ChatGPT, Claude, Perplexity, Алисы / Нейро, Gemini и Copilot.
 * Важно: робот, для которого есть своя группа, правила «*» не читает,
 * поэтому disallow /api/ повторён в обеих группах.
 */

const AI_CRAWLERS = [
  // OpenAI — ChatGPT search и переходы по ссылкам из ответов
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  // Anthropic — Claude
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google — Gemini и AI Overviews
  "Google-Extended",
  // Яндекс — Алиса, Нейро, YandexGPT
  "YandexAdditional",
  "YandexAdditionalBot",
  // Microsoft — Copilot и Bing (ChatGPT search тоже опирается на Bing)
  "bingbot",
  // Apple Intelligence
  "Applebot-Extended",
  // DeepSeek и прочие LLM-краулеры, уважающие robots.txt
  "DeepSeekBot",
  "Amazonbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: AI_CRAWLERS,
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
