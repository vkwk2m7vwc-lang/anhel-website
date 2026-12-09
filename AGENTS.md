# AGENTS.md — сайт ANHEL (www.anhelspb.com)

Технические правила для ИИ-помощников, которые работают с этим кодом. Полный контекст проекта (владелец, доступы, решения,
очередь задач) лежит **на уровень выше, в `../AGENTS.md`**: этой папки нет в репозитории. Если файл доступен, прочитай его
первым.

Репозиторий **публичный**: не коммить секреты, `.env*`, личные данные и доступы.

## Общение

- Владелец не программист. Отвечать по-русски, просто и по шагам, без жаргона.
- Правки сначала показывать локально (`npx next start -p 3000` после сборки) и публиковать только после явного «ок».
- Ничего не удалять без спроса. Лишнее переносить в `../99 Архив/`.
- Тексты для сайта писать только из фактов сайта, документов в `../02 Документы/` и ответов владельца. Ничего не
  выдумывать: сроки, нормативы, объекты, цифры.

## Стек и структура

- Next.js 14.2 App Router, `output: "standalone"`, TypeScript, Tailwind, Framer Motion, GSAP, Lenis.
- i18n: next-intl, локали `ru` (по умолчанию, без префикса), `en`, `tr`; `localePrefix: "as-needed"`; middleware
  `src/middleware.ts`.
- Страницы: `src/app/[locale]/…`. API: `src/app/api/{contacts,questionnaire,quiz/control-systems,service-request,vpu-quote-quick,health}`.
- Контент: `src/content/products/*.ts`, `src/content/projects/data.ts`, тексты `src/messages/{ru,en,tr}/*.json`,
  каталог `src/lib/products.ts`, контакты `src/lib/contacts.ts`.
- SEO: `src/lib/seo.ts`, `pageAlternates(locale, path)`. **Каждая новая страница обязана** возвращать
  `alternates: pageAlternates(locale, "/путь")` из `generateMetadata` (canonical и hreflang на www). В layout `alternates`
  не задавать. JSON-LD: `src/lib/schema-org.ts` (SITE_URL, Organization, Product, BreadcrumbList). Новую страницу
  добавляй в `src/app/sitemap.ts` и, если это продукт или услуга, в `public/llms.txt`.
- `src/app/robots.ts`: ИИ-боты разрешены явно, закрыт только `/api/`.
- Картинки: `prebuild` → `scripts/pregen-images.mjs` (WebP в `/_img`), loader `src/lib/image-loader.ts`, раздача через
  `cdn.anhelspb.com`. `/_next/static` в боевой сборке тоже с CDN (`assetPrefix` в `next.config.mjs`).
- Формы: письма через Resend, PDF через pdf-lib (шрифты в `src/lib/pdf/fonts`). Переменные окружения: `RESEND_API_KEY`,
  `QUIZ_RECIPIENT_EMAIL`, `QUIZ_BCC_EMAIL`, `NEXT_PUBLIC_SITE_URL` (= `https://www.anhelspb.com`), `GIT_SHA`.
- Кастомного курсора больше нет (удалён по просьбе владельца). Не возвращать.

## Проверки перед публикацией

```bash
npm run typecheck          # ошибки из ".next/types/app 2/" — мусор iCloud, игнорировать
npm run lint
NEXT_PUBLIC_SITE_URL=https://www.anhelspb.com npm run build
npx next start -p 3000     # и проверить страницы, canonical, sitemap
```

## Выкладка

- push в `main` → `.github/workflows/deploy-yandex.yml`: buildx → Yandex Container Registry → Serverless Container →
  smoke-test `https://www.anhelspb.com/api/health` (ждёт свой `commit`) → IndexNow. 3–5 минут.
- Push в `main` только с согласия владельца.
- Yandex CR принимает только манифест Docker v2.2: флаги `--provenance=false --sbom=false --output
  type=registry,oci-mediatypes=false` не убирать.
- Основной домен — www. Редирект apex→www в `next.config.mjs` не добавлять (в мае 2026 был откат из-за проблем).
- Что сейчас на сайте: `curl -s https://www.anhelspb.com/api/health`. Откат: `yc serverless container rollback` на прошлую
  ревизию или `git revert` + push.

## Подводные камни

- Не обрезать вывод git через `| tail`/`| head`: теряются ошибки (однажды молча мешал `.git/HEAD.lock`).
- iCloud создаёт дубли «* 2». `rm -rf` не использовать.
- В zsh не называть переменную `path` (это `PATH`).
- Пути с пробелами и кириллицей брать в кавычки.
- Docker локально не установлен (Intel Mac). Образ собирается только в GitHub Actions.

## Коммиты

Префиксы `feat:` / `fix:` / `docs:` / `style:`. Код и имена — по-английски, тексты сайта и сообщения коммитов можно
по-русски.
