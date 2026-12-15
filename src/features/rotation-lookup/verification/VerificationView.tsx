import { useState } from 'react'
import { getVerification } from '@/lib/verification'
import type { RosterCharacter } from '@/lib/rosterTypes'
import {
  Button,
  CharacterThumb,
  EmptyNote,
  PageHeader,
  toastError,
  useVerdicts,
  VerdictButtons,
  VideoBlock,
} from '@/ui'
import { teamOf, type Cast } from '../shared/cast'
import { useCast } from '../shared/useCast'
import { VerificationFacts } from './VerificationFacts'
import { judgedOf, type VerificationDetail } from './verificationTypes'

function Head({ rotation, cast }: { rotation: VerificationDetail; cast: Cast }) {
  const team = teamOf(rotation, cast)
  return (
    <div className="verification-head">
      <span className="lookup-team">
        {team.map((one) => (
          <CharacterThumb key={one.id} character={one} className="verification-thumb" />
        ))}
      </span>
      <PageHeader kicker="Verification" title={team.map((one) => one.railName).join(' · ')}>
        {[`#${rotation.id}`, rotation.type, rotation.extraInfo].filter(Boolean).join(' · ')}
      </PageHeader>
    </div>
  )
}

function Video({ url }: { url: string | null }) {
  if (url === null) {
    return <EmptyNote>This rotation has no video.</EmptyNote>
  }
  return (
    <div className="verification-video">
      <VideoBlock key={url} url={url} />
      <a className="verification-video-link" href={url} target="_blank" rel="noopener noreferrer">
        {url} ↗
      </a>
    </div>
  )
}

/** v1's VerificationDetail: what the rotation claims beside its video, and the verdicts. */
export function VerificationView({
  initial,
  roster,
}: {
  initial: VerificationDetail
  roster: RosterCharacter[]
}) {
  const [rotation, setRotation] = useState(initial)
  const cast = useCast(roster)
  // a refusal means it changed under the page: read again either way
  const verdicts = useVerdicts((id) => {
    getVerification<VerificationDetail>(id).then(setRotation, (failed: unknown) =>
      toastError('Could not load the rotation again', failed),
    )
  })
  return (
    <>
      <Head rotation={rotation} cast={cast} />
      <div className="verification-body">
        <div className="verification-side">
          <VerificationFacts rotation={rotation} cast={cast} />
          <div className="verification-buttons">
            {rotation.state !== 'draft' && (
              <Button size="sm" label="Rotation page ↗" href={`/rotation/${rotation.id}`} target="_blank" />
            )}
            <Button size="sm" label="Simulator ↗" href={`/sim/${rotation.id}`} target="_blank" />
          </div>
          <div className="verification-buttons">
            <VerdictButtons
              rotation={judgedOf(rotation)}
              verification={rotation.verification.state}
              published={rotation.state}
              verdicts={verdicts}
            />
          </div>
        </div>
        <Video url={rotation.videoUrl} />
      </div>
      {verdicts.dialog}
    </>
  )
}
