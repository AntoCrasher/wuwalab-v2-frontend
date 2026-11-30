import { tone } from '@/lib/terms'
import { Badge } from '@/ui'

/** The site's version beside its name, in the nav and the footer: the kit's badge, toned in the accent. */
export function VersionTag() {
  return <Badge label="v2" className="site-version" style={tone('var(--accent)')} />
}
