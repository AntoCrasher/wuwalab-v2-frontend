import { authorsText } from '@/lib/authors'
import type { V1Detail, V1Numbers } from '@/lib/unmigrated'
import { Facts, VideoBlock, type Fact } from '@/ui'
import { bigText, damageText } from '../result/resultFormat'
import '../result/simResult.css'

const FPS = 60

const day = (stamp: string): string => new Date(stamp).toLocaleDateString('en-US')

function factsOf(rotation: V1Detail): Fact[] {
  const { numbers, sharedWith } = rotation
  const frames = numbers?.durationFrames ?? null
  return [
    ...(frames === null ? [] : [{ label: 'Length', value: `${(frames / FPS).toFixed(1)}s` }]),
    { label: 'Created', value: day(rotation.createdAt) },
    { label: 'Edited', value: day(rotation.updatedAt) },
    { label: 'Published', value: day(rotation.publishedAt) },
    { label: 'Imported', value: day(rotation.importedAt) },
    ...(rotation.withheld ? [{ label: 'Boards', value: 'Withheld on v1' }] : []),
    ...(sharedWith.length === 0
      ? []
      : [{ label: 'Shared with', value: sharedWith.map((one) => one.displayName).join(', ') }]),
  ]
}

function Figures({ numbers }: { numbers: V1Numbers }) {
  const { dps, totalDamage, highDps } = numbers
  const figures: [string, string | null][] = [
    ['2-Min DPS', dps === null ? null : damageText(dps)],
    ['2-Min DPR', totalDamage === null ? null : bigText(totalDamage)],
    ['High DPS', highDps === null ? null : damageText(highDps)],
  ]
  return figures.map(([label, text], at) =>
    text === null ? null : (
      <div key={label} className="sim-bstat">
        <span className="sim-bstat-label">{label}</span>
        <span className={at < 2 ? 'sim-bstat-val is-accent' : 'sim-bstat-val'}>{text}</span>
      </div>
    ),
  )
}

/** What v1 knows of the rotation, in the results block's look: its figures, its dates and people, its video. */
export function V1Side({ rotation }: { rotation: V1Detail }) {
  const { numbers, type, extraInfo, authors, videoUrl } = rotation
  const author = authorsText(authors)
  const meta = [extraInfo, author === '' ? null : `by ${author}`, type].filter((part) => part !== null)
  return (
    <aside className="sim-side">
      <div className="sim-block">
        <div className="sim-block-stats">
          <div className="sim-block-meta">{['On v1', ...meta].join(' · ')}</div>
          <div className="sim-block-nums">
            {numbers === null ? (
              <span className="wl-dim">v1 has no saved result for it</span>
            ) : (
              <Figures numbers={numbers} />
            )}
          </div>
        </div>
        <div className="v1-facts">
          <Facts facts={factsOf(rotation)} />
        </div>
      </div>
      <VideoBlock url={videoUrl} />
    </aside>
  )
}
