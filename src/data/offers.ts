export type OfferKey = 'ai-employees' | 'ai-agents' | 'strat-session' | 'analytics'

export type Offer = {
  eyebrow: string
  h1: string
  h1Sub: string
  lede: string
  ctaText: string
}

export const DEFAULT_OFFER: Offer = {
  eyebrow: 'Для собственников',
  h1: 'Главный заголовок по умолчанию.',
  h1Sub: 'Подзаголовок второго уровня.',
  lede: 'Параграф под заголовком — для широкого SEO-запроса.',
  ctaText: 'Записаться (бесплатно)',
}

export const OFFERS: Record<OfferKey, Offer> = {
  'ai-employees': {
    eyebrow: 'Для собственников',
    h1: 'Внедрим цифровых сотрудников в ваш бизнес.',
    h1Sub: 'Маркетолог, аналитик, юрист, продавец — с измеримым KPI.',
    lede: 'Спроектируем и подключим AI-сотрудников к вашим процессам.',
    ctaText: 'AI-диагностика (бесплатно)',
  },
  'ai-agents': {
    eyebrow: 'Для собственников',
    h1: 'Разработаем AI-агентов под задачи бизнеса.',
    h1Sub: 'От бота-обработчика до автономного аналитика.',
    lede: 'Разбираем процессы, выбираем где AI-агент даст 10x, запускаем за 6 недель.',
    ctaText: 'AI-диагностика (бесплатно)',
  },
  'strat-session': {
    eyebrow: 'Для собственников',
    h1: 'Проведём стратегическую сессию для бизнеса.',
    h1Sub: '90 минут — карта AI-возможностей и план в порядке окупаемости.',
    lede: 'Соберём срез бизнеса, найдём 3-5 точек где AI даст результат уже в этом квартале.',
    ctaText: 'Записаться на стратсессию',
  },
  analytics: {
    eyebrow: 'Для собственников',
    h1: 'Внедрим управленческую отчётность с AI.',
    h1Sub: 'Цифры компании в одном дашборде.',
    lede: 'BI + AI-агенты. Ежедневный snapshot, прогноз 30/60/90 дней.',
    ctaText: 'AI-диагностика (бесплатно)',
  },
}

export function isOfferKey(value: unknown): value is OfferKey {
  return typeof value === 'string' && value in OFFERS
}

export function resolveOffer(utmOffer: string | null | undefined): Offer {
  if (utmOffer && isOfferKey(utmOffer)) {
    return OFFERS[utmOffer]
  }
  return DEFAULT_OFFER
}
