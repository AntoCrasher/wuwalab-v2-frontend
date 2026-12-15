/** v1's tiers in four colored bands, pairs of tiers of eight (one each of four) */
export function band(tier: number, tiers: number): number {
  return Math.min(4, Math.floor((tier * 4) / Math.max(1, tiers)) + 1)
}
