/**
 * Cloudflare Pages middleware — edge-side подмена hero по utm_offer.
 *
 * Логика:
 *   1. Только GET /
 *   2. Читаем ?utm_offer=<key>; если не задан или не известен — пропускаем
 *      (отдаётся дефолтный hero из SSG).
 *   3. context.next() возвращает SSG-HTML.
 *   4. HTMLRewriter (встроен в Workers/Pages) заменяет текст в элементах
 *      [data-offer-slot="*"] на значения из OFFERS.
 *   5. Cache-Control: private — варианты не должны кешироваться как общий ресурс.
 */
import { OFFERS, isOfferKey } from '../src/data/offers'

export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url)

  if (url.pathname !== '/' && url.pathname !== '/index.html') {
    return context.next()
  }
  if (context.request.method !== 'GET') {
    return context.next()
  }

  const utmOffer = url.searchParams.get('utm_offer')
  if (!isOfferKey(utmOffer)) {
    return context.next()
  }

  const offer = OFFERS[utmOffer]
  const response = await context.next()

  const contentType = response.headers.get('Content-Type') ?? ''
  if (!contentType.includes('text/html')) {
    return response
  }

  const rewriter = new HTMLRewriter()
    .on('[data-offer-slot="eyebrow"]', textReplacer(offer.eyebrow))
    .on('[data-offer-slot="h1"]', textReplacer(offer.h1))
    .on('[data-offer-slot="h1-sub"]', textReplacer(offer.h1Sub))
    .on('[data-offer-slot="lede"]', textReplacer(offer.lede))
    .on('[data-offer-slot="cta"]', textReplacer(offer.ctaText))

  const rewritten = rewriter.transform(response)

  const newHeaders = new Headers(rewritten.headers)
  newHeaders.set('Cache-Control', 'private, no-store')
  newHeaders.set('Vary', 'Accept-Encoding')
  newHeaders.set('X-Offer-Variant', utmOffer)

  return new Response(rewritten.body, {
    status: rewritten.status,
    statusText: rewritten.statusText,
    headers: newHeaders,
  })
}

function textReplacer(text: string) {
  return {
    element(el: Element) {
      el.setInnerContent(text, { html: false })
    },
  }
}
