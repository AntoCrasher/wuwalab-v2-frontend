import { Select, TextInput, Tooltip } from '@/ui'
import type { RotationInfo } from '../save/rotationInfo'
import { AuthorsField } from './AuthorsField'
import './simInfo.css'

const EXTRA_INFO_MAX = 120
/** v1's lib/rotationTypes: Solo and Duo are a team's size, not a pick. */
const TEAM_SIZE_TYPES = ['Solo', 'Duo']

export type InfoDetails = {
  info: RotationInfo
  setInfo: (changed: Partial<RotationInfo>) => void
  /** the team's members: one is Solo, two are Duo, and the difficulty is locked */
  teamSize: number
}

type DifficultyProps = {
  type: string
  setType: (type: string) => void
  teamSize: number
  types: string[]
}

function Difficulty({ type, setType, teamSize, types }: DifficultyProps) {
  const locked = teamSize === 1 || teamSize === 2
  const offered = types.filter((name) => !TEAM_SIZE_TYPES.includes(name) || name === type)
  const field = (
    <div className="info-field">
      <span className="field-label">Difficulty</span>
      <Select
        label="Difficulty"
        isLabelHidden
        size="sm"
        width="100%"
        options={[
          { value: '', label: 'Rotation type' },
          ...offered.map((name) => ({ value: name, label: name })),
        ]}
        value={type}
        isDisabled={locked}
        onChange={setType}
      />
    </div>
  )
  return locked ? (
    <Tooltip content="Set by the team: one member is Solo, two are Duo">{field}</Tooltip>
  ) : (
    field
  )
}

/**
 * v1's Info page details (shell/InfoFields): extra info, difficulty, video and authors. A team of one or
 * two locks the difficulty to Solo or Duo.
 * `types`: the rotation types, loaded once with the page (`SimEditor`), so opening the tab never waits.
 */
export function InfoFields({ info, setInfo, teamSize, types }: InfoDetails & { types: string[] }) {
  return (
    <section className="info-details">
      <div className="info-field info-field--wide">
        <span className="field-label">Extra info</span>
        <TextInput
          label="Extra info"
          isLabelHidden
          size="sm"
          placeholder="e.g. 5 Lib 3 Forte"
          value={info.extraInfo}
          onChange={(next) => setInfo({ extraInfo: next.slice(0, EXTRA_INFO_MAX) })}
        />
      </div>
      <Difficulty type={info.type} setType={(type) => setInfo({ type })} teamSize={teamSize} types={types} />
      <div className="info-field">
        <span className="field-label">Video</span>
        <TextInput
          label="Video"
          isLabelHidden
          size="sm"
          type="url"
          placeholder="Video link (YouTube, Bilibili)"
          value={info.videoUrl}
          onChange={(videoUrl) => setInfo({ videoUrl })}
        />
      </div>
      <AuthorsField authors={info.authors} onChange={(authors) => setInfo({ authors })} />
    </section>
  )
}
