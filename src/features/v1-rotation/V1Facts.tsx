import { authorsText } from '@/lib/authors'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1Detail } from '@/lib/unmigrated'
import { CharacterThumb, Facts, VideoBlock, type Fact } from '@/ui'

const whole = (value: number | null | undefined): string =>
  value === null || value === undefined ? '—' : Math.round(value).toLocaleString('en-US')

const day = (stamp: string): string => new Date(stamp).toLocaleDateString()

const FPS = 60

const seconds = (frames: number | null | undefined): string =>
  frames === null || frames === undefined ? '—' : `${(frames / FPS).toFixed(1)}s`

function factsOf(rotation: V1Detail): Fact[] {
  const { numbers, sharedWith } = rotation
  return [
    { label: 'DPS', value: whole(numbers?.dps) },
    { label: 'High DPS', value: whole(numbers?.highDps) },
    { label: 'Damage', value: whole(numbers?.totalDamage) },
    { label: 'Length', value: seconds(numbers?.durationFrames) },
    { label: 'Authors', value: authorsText(rotation.authors) || '—' },
    { label: 'Created', value: day(rotation.createdAt) },
    { label: 'Edited', value: day(rotation.updatedAt) },
    { label: 'Published', value: day(rotation.publishedAt) },
    { label: 'Imported', value: day(rotation.importedAt) },
    ...(sharedWith.length === 0
      ? []
      : [{ label: 'Shared with', value: sharedWith.map((one) => one.displayName).join(', ') }]),
    ...(rotation.withheld ? [{ label: 'Boards', value: 'Withheld on v1' }] : []),
  ]
}

type Props = { rotation: V1Detail; byId: Map<number, SiteCharacter> }

function Team({ rotation, byId }: Props) {
  return (
    <div className="v1-team">
      {rotation.team.map(({ characterId, sequence, weapon }) => {
        const member = byId.get(characterId)
        return (
          <div key={characterId} className="v1-member">
            {member !== undefined && <CharacterThumb character={member} className="v1-thumb" />}
            <span style={{ color: member?.color }}>{member?.railName ?? `#${characterId}`}</span>
            <span className="wl-mono">S{sequence}</span>
            <span className="wl-dim">
              {weapon === null ? 'No weapon' : `${weapon.name} R${weapon.refinement}`}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** What v1 knows of the rotation: its team, figures, people and dates, and its video. */
export function V1Facts({ rotation, byId }: Props) {
  return (
    <aside className="v1-side">
      <Team rotation={rotation} byId={byId} />
      <div className="v1-facts">
        <Facts facts={factsOf(rotation)} />
      </div>
      <VideoBlock url={rotation.videoUrl} />
    </aside>
  )
}
