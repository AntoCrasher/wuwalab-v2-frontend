import { Badge } from '@/ui'
import { cancelColor, cancelLabel } from '@/lib/sim/cancelNames'
import { tone as termTone } from '@/lib/terms'

/** The variant an entry was played as, named and colored as in the sim, in the stop chips' styling. */
export function VariantChip({ variant }: { variant: string }) {
  return <Badge label={cancelLabel(variant)} style={termTone(cancelColor(variant))} />
}
