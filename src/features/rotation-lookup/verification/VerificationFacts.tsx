import type { ReactNode } from 'react'
import { authorsText } from '@/lib/authors'
import { Badge, VerificationBadge } from '@/ui'
import { day, whole } from '../rotations/rotationFigures'
import { characterOf, ownerText, type Cast } from '../shared/cast'
import type { VerificationDetail } from './verificationTypes'

type Props = { rotation: VerificationDetail; cast: Cast }

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </>
  )
}

/** What each member holds, and the echo set it wears. */
function Members({ rotation, cast }: Props) {
  return rotation.members.map(({ character, sequence, refinement }) => {
    const { railName, color } = characterOf(cast, character)
    const set = rotation.echoSets.find((one) => one.characterId === character)?.name ?? 'No echoes'
    return (
      <div key={character} className="verification-member">
        <span style={{ color }}>{railName}</span>
        <span className="wl-mono">
          S{sequence}R{refinement ?? 0}
        </span>
        <span className="wl-dim">{set}</span>
      </div>
    )
  })
}

/** When it was asked for, or who judged it when and why. */
function Verdict({ rotation }: { rotation: VerificationDetail }) {
  const { state, requestedAt, verifiedAt, declinedAt, by, note } = rotation.verification
  const judge = by === null ? '' : ` by ${by}`
  if (state === 'requested') {
    return <Fact label="Requested">{day(requestedAt)}</Fact>
  }
  if (state === 'verified') {
    return <Fact label="Verified">{`${day(verifiedAt)}${judge}`}</Fact>
  }
  return state === 'declined' ? (
    <>
      <Fact label="Declined">{`${day(declinedAt)}${judge}`}</Fact>
      <Fact label="Reason">{note ?? '—'}</Fact>
    </>
  ) : null
}

/** v1's VerificationFacts: what the rotation claims and where it stands. */
export function VerificationFacts({ rotation, cast }: Props) {
  return (
    <dl className="verification-facts">
      <Fact label="Status">
        <VerificationBadge state={rotation.verification.state} />
      </Fact>
      <Fact label="Authors">{authorsText(rotation.authors) || '—'}</Fact>
      <Fact label="Calced by">{ownerText(rotation)}</Fact>
      <Fact label="Team">
        <Members rotation={rotation} cast={cast} />
      </Fact>
      <Fact label="Published">
        {day(rotation.publishedAt)}{' '}
        {rotation.state === 'edited' && <Badge variant="warning" label="edited since" />}
      </Fact>
      <Verdict rotation={rotation} />
      <Fact label="DPS">
        <span className="lookup-mono">{whole(rotation.publishedResult?.dps)}</span>
      </Fact>
      <Fact label="Damage">
        <span className="lookup-mono">{whole(rotation.publishedResult?.totalDamage)}</span>
      </Fact>
    </dl>
  )
}
