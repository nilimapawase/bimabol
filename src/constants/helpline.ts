/** Krishi Rakshak / PMFBY farmer helpline. Short code, dialled as tel:14447. */
export const HELPLINE_NUMBER = '14447'
export const HELPLINE_TEL = `tel:${HELPLINE_NUMBER}`

/** Always a real telephone link. Android opens the dialer. Windows asks which app handles tel:. */
export function helplineHref(): string {
  return HELPLINE_TEL
}

/** Must run in the same tap as the user. A location change is blocked for tel: links. */
export function dialHelpline(): void {
  const a = document.createElement('a')
  a.href = HELPLINE_TEL
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}
