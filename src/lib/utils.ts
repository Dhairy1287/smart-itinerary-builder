/**
 * Convert a decimal budget string (e.g. "1234.56") to integer cents (123456).
 * Returns undefined if the input is empty/undefined.
 */
export function budgetToCents(amount: string | undefined): number | undefined {
  if (!amount || amount.trim() === '') return undefined
  const parsed = parseFloat(amount)
  if (isNaN(parsed) || parsed < 0) return undefined
  return Math.round(parsed * 100)
}

/**
 * Convert cents back to a formatted decimal string for display (e.g. 123456 → "1234.56").
 */
export function centsToAmount(cents: number | null | undefined): string {
  if (cents == null) return ''
  return (cents / 100).toFixed(2)
}
