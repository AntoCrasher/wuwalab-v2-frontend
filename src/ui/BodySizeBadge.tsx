import { Badge } from '@astryxdesign/core/Badge'
import { tone } from '@/lib/terms'

const SIZES = ['S', 'MS', 'M', 'XL'] as const
type Size = (typeof SIZES)[number]

/** One slate ramp: the bigger the body, the brighter (theme.css --size-*). */
const COLORS: Record<Size, string> = {
  S: 'var(--size-s)',
  MS: 'var(--size-ms)',
  M: 'var(--size-m)',
  XL: 'var(--size-xl)',
}

/** The size half of the imported body type (`FemaleMS` -> MS), every size the same width. */
export function BodySizeBadge({ bodyType }: { bodyType: string }) {
  const rest = bodyType.replace(/^(Female|Male)/, '')
  const size = SIZES.find((one) => one === rest)
  if (size === undefined) {
    throw new Error(`body type ${bodyType} has no known size`)
  }
  return <Badge label={size} className="wl-body-size" style={tone(COLORS[size])} />
}
