import { Button } from '@astryxdesign/core/Button'
import type { PublishState } from '@/lib/publishing'
import { VERDICT_LABEL, verdictsFor, type Verdict, type VerificationState } from '@/lib/verification'
import type { Judged, Verdicts } from './useVerdicts'

const VARIANT = {
  verify: 'accent',
  decline: 'destructive',
  unverify: 'secondary',
  undecline: 'secondary',
} as const satisfies Record<Verdict, string>

type Props = {
  rotation: Judged
  verification: VerificationState
  published: PublishState
  verdicts: Verdicts
}

/** The verdicts a moderator can give a rotation now. */
export function VerdictButtons({ rotation, verification, published, verdicts }: Props) {
  const noVideo = rotation.seen.videoUrl === null
  return verdictsFor(verification, published !== 'draft').map((verdict) => (
    <Button
      key={verdict}
      size="sm"
      variant={VARIANT[verdict]}
      label={VERDICT_LABEL[verdict]}
      {...(verdict === 'verify' && noVideo ? { tooltip: 'It has no video to check' } : {})}
      isDisabled={verdicts.busyId !== null || (verdict === 'verify' && noVideo)}
      onClick={() => void verdicts.give(rotation, verdict)}
    />
  ))
}
