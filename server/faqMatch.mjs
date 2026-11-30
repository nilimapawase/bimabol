function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim()
}

function score(query, faq) {
  const q = normalize(query)
  let best = 0
  const phrases = [
    ...(faq.intents_mr ?? []),
    ...(faq.intents_hi ?? []),
    ...(faq.intents_en ?? []),
    ...(faq.confidence_keywords ?? []),
  ]
  for (const phrase of phrases) {
    const p = normalize(phrase)
    if (!p) continue
    if (q.includes(p) || p.includes(q)) best = Math.max(best, 0.85)
    const tokens = p.split(' ').filter((t) => t.length > 2)
    const hit = tokens.filter((t) => q.includes(t)).length
    if (tokens.length) best = Math.max(best, hit / tokens.length)
  }
  return best
}

export function matchFaq(query, faqs) {
  let winner = null
  let top = 0
  for (const faq of faqs) {
    const s = score(query, faq)
    if (s > top) {
      top = s
      winner = faq
    }
  }
  if (!winner || top < 0.35) return null
  return { faq: winner, confidence: top }
}