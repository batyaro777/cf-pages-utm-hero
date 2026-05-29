# Edge-side UTM hero swap — Cloudflare Pages + HTMLRewriter

Минимальный пример из статьи на Хабре: **[Подмена hero на edge по UTM: Cloudflare Pages Functions + HTMLRewriter для React SSG за 200 строк](https://habr.com)** *(ссылка появится после публикации)*.

Production-implementation: [dnai.engineering](https://dnai.engineering) — открой с `?utm_offer=ai-agents`, `?utm_offer=strat-session` и т.д., чтобы увидеть подмену вживую.

## Что это решает

У вас один SSG-лендинг, на который льётся платный трафик из N разных рекламных кампаний под разные боли ЦА. Все ведут на дефолтный hero — конверсия проседает на 30–50%. Делать N отдельных лендингов дорого и убивает SEO, подменять hero на клиенте — FOUC и дефолт для поисковых ботов.

Edge-функция Cloudflare Pages переписывает HTML на лету через `HTMLRewriter` (потоковый парсер), SSG остаётся источником истины, client-side React дублирует логику при гидратации. 200 строк кода, латенси без изменений, Lighthouse не страдает.

## Структура репозитория

```
.
├── functions/_middleware.ts   # Cloudflare Pages middleware с HTMLRewriter
├── src/
│   ├── data/offers.ts         # Источник истины: мапа UTM → варианты hero
│   └── components/Hero.tsx    # React-компонент с data-offer-slot якорями
├── public/index.html          # Минимальный пример без React (статика)
└── LICENSE                    # MIT
```

## Как это работает

**1. Якоря в HTML.** На элементы, которые могут подменяться, ставится атрибут `data-offer-slot`:

```tsx
<h1>
  <span data-offer-slot="h1">{offer.h1}</span>
  <br />
  <span data-offer-slot="h1-sub">{offer.h1Sub}</span>
</h1>
```

**2. Edge-функция** читает `?utm_offer=<key>`, прокидывает запрос в SSG через `context.next()`, и `HTMLRewriter` заменяет текст внутри каждого `[data-offer-slot="*"]` на значение из `OFFERS`. Поток не буферизуется — TTFB остаётся прежним.

```ts
const rewriter = new HTMLRewriter()
  .on('[data-offer-slot="h1"]', textReplacer(offer.h1))
  // ... остальные слоты
const rewritten = rewriter.transform(response)
```

**3. Source of truth — один файл.** `src/data/offers.ts` импортируется и из React (типизированный resolver), и из edge-функции (Cloudflare Pages бандлит TS из соседних каталогов). Один источник, нет рассинхрона.

**4. Защита от FOUC и фолбэк.** При гидратации client-side React тоже читает `utm_offer` через `useSearchParams` и подставляет правильный hero — если edge-функция не сработала (preview-deploy, локальная разработка), всё равно работает. Idempotent: если edge уже переписал HTML, виртуальный DOM совпадёт, патча не будет.

## Использование

1. Скопируйте `functions/_middleware.ts` и `src/data/offers.ts` в свой проект Cloudflare Pages.
2. Адаптируйте `OFFERS` под свои варианты (UTM-ключ → eyebrow/h1/h1Sub/lede/cta).
3. Расставьте `data-offer-slot="*"` атрибуты в Hero вашего лендинга.
4. Деплой через CF Pages — middleware подхватится автоматически.

## Нюансы (из прода)

- **`setInnerContent(text, { html: false })`** — escape'ит спецсимволы, безопасно для XSS. Данные приходят из URL — `isOfferKey` фильтрует, но defence-in-depth не лишний.
- **`Cache-Control: private, no-store`** для подменённых вариантов. Без этого CF-edge закеширует первый вариант с `?utm_offer=X` и начнёт отдавать его всем посетителям того же edge-узла.
- **Слот должен оборачивать только текстовый узел** — без сиблингов. Иначе `setInnerContent` затрёт decorative-элементы.
- **vite-react-ssg использует data-router** — он перехватывает `<a href="/...">` внутри `<RouterProvider>`. Для статичных путей вне SPA-routes (`public/<path>/index.html`) нужен `e.preventDefault() + window.location.assign(href)`.

## Лицензия

MIT — берите, форкайте, адаптируйте под себя.

## Контекст

Реализовано в [DNAI Engineering](https://dnai.engineering) — инженерная команда по внедрению AI в средний бизнес. Открыто к обсуждению, PR/issues приветствуются.
