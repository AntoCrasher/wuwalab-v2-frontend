import { Badge } from '@astryxdesign/core/Badge'
import { tone } from '@/lib/terms'

/** The imported body type (`FemaleM`, `MaleM`, ...) as a square F (pink) or M (blue), toned like the term badges. */
export function GenderBadge({ bodyType }: { bodyType: string }) {
  const female = bodyType.startsWith('Female')
  if (!female && !bodyType.startsWith('Male')) {
    throw new Error(`body type ${bodyType} is neither Female nor Male`)
  }
  return (
    <Badge
      label={female ? 'F' : 'M'}
      className="wl-gender"
      style={tone(female ? 'var(--pink)' : 'var(--blue)')}
    />
  )
}
