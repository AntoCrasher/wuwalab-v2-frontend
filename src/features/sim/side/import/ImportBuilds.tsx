import { Button } from '@/ui'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { ImportedMember } from '@/lib/sim/runImport'
import { importedBuild } from '../../useRunImport'

type Props = {
  members: ImportedMember[]
  builds: Map<number, CharacterBuild>
  onBuild: (id: number, build: CharacterBuild) => void
  onBuilds: (builds: Map<number, CharacterBuild>) => void
}

/** the stat totals worth a line on the card */
const STATS = ['ATK', 'Crit. Rate', 'Crit. DMG', 'Energy Regen']

function BuildCard({ member, onLoad }: { member: ImportedMember; onLoad: (() => void) | null }) {
  const recorded = member.recordedBuild ?? null
  const weapon = recorded?.weapon ?? null
  const stats = recorded?.stats.filter((one) => STATS.includes(one.name)) ?? []
  return (
    <div className="import-build">
      <div className="import-build-head">
        <span className="import-build-name">{member.name}</span>
        {recorded !== null && <span className="import-build-meta">S{recorded.sequence}</span>}
        <Button
          size="sm"
          label="Load build"
          tooltip={
            onLoad === null
              ? 'The run file has no build for this character'
              : 'Replace this character’s build'
          }
          isDisabled={onLoad === null}
          onClick={() => onLoad?.()}
        />
      </div>
      {recorded === null && <p className="import-note">The run file has no build for this character.</p>}
      {weapon !== null && (
        <p className="import-build-line">
          <strong>{weapon.name}</strong> Lv {weapon.level} · R{weapon.rank}
        </p>
      )}
      {recorded !== null && (
        <p className="import-build-line">
          {recorded.sets.map((set) => `${set.name} ${set.pieces}pc`).join(', ')}
          {recorded.echoes.length > 0 && ` · ${recorded.echoes.map((echo) => echo.name).join(', ')}`}
        </p>
      )}
      {stats.length > 0 && (
        <p className="import-build-line import-build-stats">
          {stats.map((one) => `${one.name} ${one.text}`).join(' · ')}
        </p>
      )}
      {(member.buildNotes ?? []).map((note) => (
        <p className="import-note" key={note}>
          {note}
        </p>
      ))}
    </div>
  )
}

/** The builds the characters had in the recorded run: what they used, and a button to load each (or all). */
export function ImportBuilds({ members, builds, onBuild, onBuilds }: Props) {
  const ready = members.filter((member) => member.build !== null && member.build !== undefined)
  const loadAll = () => {
    const next = new Map(builds)
    ready.forEach((member) => {
      next.set(member.character, importedBuild(member.build as CharacterBuild, builds.get(member.character)))
    })
    onBuilds(next)
  }
  return (
    <>
      <div className="import-builds-all">
        <Button
          size="sm"
          variant="primary"
          label="Load all builds"
          isDisabled={ready.length === 0}
          onClick={loadAll}
        />
      </div>
      {members.map((member) => {
        const build = member.build ?? null
        const load =
          build === null
            ? null
            : () => onBuild(member.character, importedBuild(build, builds.get(member.character)))
        return <BuildCard key={member.character} member={member} onLoad={load} />
      })}
    </>
  )
}
