import { useSearchParams } from 'react-router-dom'
import { resolveOffer } from '../data/offers'

/**
 * Hero с поддержкой подмены по utm_offer.
 *
 * data-offer-slot — якоря для edge HTMLRewriter (functions/_middleware.ts).
 * Имена слотов должны совпадать с тем, что подменяет middleware.
 *
 * При гидратации client-side React тоже читает utm_offer через
 * useSearchParams — фолбэк на случай если edge-функция не сработала
 * (deep links, локальная разработка, preview-deploy без functions).
 * Idempotent: если edge уже переписал HTML — React видит совпадение
 * с виртуальным DOM и не патчит.
 */
export function Hero() {
  const [searchParams] = useSearchParams()
  const offer = resolveOffer(searchParams.get('utm_offer'))

  return (
    <section className="hero">
      <div className="hero-eyebrow">
        <span data-offer-slot="eyebrow">{offer.eyebrow}</span>
      </div>

      <h1>
        <span data-offer-slot="h1">{offer.h1}</span>
        <br />
        <span data-offer-slot="h1-sub">{offer.h1Sub}</span>
      </h1>

      <p data-offer-slot="lede">{offer.lede}</p>

      <a href="#cta" className="btn-primary">
        <span data-offer-slot="cta">{offer.ctaText}</span>
      </a>
    </section>
  )
}
