import { LoadGate, Select, TextInput, Tooltip, useJson } from '@/ui'
import './simInfo.css'

const EXTRA_INFO_MAX = 120
/** v1's lib/rotationTypes: Solo and Duo are a team's size, not a pick. */
const TEAM_SIZE_TYPES = ['Solo', 'Duo']

export type InfoDetails = {
  /** '' for none */
  type: string
  extraInfo: string
  setType: (type: string) => void
  setExtraInfo: (extraInfo: string) => void
  /** the team's members: one is Solo, two are Duo, and the difficulty is locked */
  teamSize: number
}

type DifficultyProps = Pick<InfoDetails, 'type' | 'setType' | 'teamSize'> & { types: string[] }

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

/** v1's Info page details (shell/InfoFields): extra info and difficulty; a team of one or two locks it to Solo or Duo. */
export function InfoFields({ type, extraInfo, setType, setExtraInfo, teamSize }: InfoDetails) {
  const types = useJson<string[]>('/api/rotations/types')
  return (
    <LoadGate loaded={types}>
      {(list) => (
        <section className="info-details">
          <div className="info-field info-field--wide">
            <span className="field-label">Extra info</span>
            <TextInput
              label="Extra info"
              isLabelHidden
              size="sm"
              placeholder="e.g. 5L 3F"
              value={extraInfo}
              onChange={(next) => setExtraInfo(next.slice(0, EXTRA_INFO_MAX))}
            />
          </div>
          <Difficulty type={type} setType={setType} teamSize={teamSize} types={list} />
        </section>
      )}
    </LoadGate>
  )
}
