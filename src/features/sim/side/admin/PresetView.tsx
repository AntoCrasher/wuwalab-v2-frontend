import { useState, type CSSProperties } from 'react'
import { cancelLabel } from '@/lib/sim/cancelNames'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { hasRow, rowFull, rowLabel, variantOf } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import { Button, CancelTag, CharacterIcon, Dialog, Heading, useJson, VStack } from '@/ui'
import type { Member } from '../../simTeam'
import type { RowPreset } from './presetStore'
import '../../view/view.css'
import './presetView.css'

/** what a row holds that no column shows, as the row editor names them */
const MORE: [keyof SimRow, string][] = [
  ['afterSwap', 'Frames after swap'],
  ['afterRelease', 'Frames after release'],
  ['dodgeAt', 'Dodge at'],
  ['moveFrame', 'Next cast frame of the Dash / Jump'],
  ['moveType', 'Cancel of the Dash'],
  ['recorded', 'Recorded frame'],
]

/** A row's settings no column shows: [name, value]. */
function moreOf(row: SimRow): [string, string][] {
  return MORE.flatMap(([key, name]): [string, string][] => {
    const value = row[key]
    if (value === null || value === undefined) {
      return []
    }
    return [[name, key === 'moveType' ? cancelLabel(String(value)) : String(value)]]
  })
}

/** How the row hands over, as stored: its swap frame, its next cast frame, its cancel type. */
function Exit({ row }: { row: SimRow }) {
  return (
    <>
      <div className="rot-td rot-col-frame rot-view-frame rot-col-swap">{row.swapFrame}</div>
      <div className="rot-td rot-col-frame rot-view-frame rot-col-cancel">{row.cancelFrame}</div>
      <div className="rot-td rot-cdrop-col rot-col-canceltype">
        {row.cancelType !== null && (
          <div className={`rot-cdrop rot-cancel-${row.cancelType}`}>
            <span className="rot-cdrop-trigger">{cancelLabel(row.cancelType)}</span>
          </div>
        )}
      </div>
    </>
  )
}

/** The row's name; an echo row its member's list does not have (another main echo, or off the team): the preset's echo. */
function labelOf(row: SimRow, names: Member['names'], echo: string | null): string {
  const known = typeof row.ability === 'string' || hasRow(names, row.ability)
  const fallback = typeof row.ability === 'string' ? row.ability : undefined
  return !known && echo !== null ? `Echo: ${echo}` : rowLabel(names, row.ability, fallback)
}

type RowProps = { row: SimRow; index: number; member: Member | undefined; echo: string | null }

/** One row; `echo`: its character's main echo in the preset, which names an echo row the member's own list does not have. */
function PresetRow({ row, index, member, echo }: RowProps) {
  const [open, setOpen] = useState(false)
  const more = moreOf(row)
  const names = member?.names ?? []
  const variant = variantOf(names, row)
  const label = labelOf(row, names, echo)
  const lib = rowFull(names, row.ability).startsWith('Liberation') ? ' rot-row--lib' : ''
  return (
    <>
      <div className={`rot-row${lib}`} style={{ '--char-color': member?.color } as CSSProperties}>
        <div className="rot-td rot-col-num">{index + 1}</div>
        <div className="rot-td rot-col-char">
          <span className="rot-char-name">{member?.label ?? row.character}</span>
        </div>
        <div className="rot-td rot-col-skill rot-view-skill">
          <span className="rot-view-name">{label}</span>
          {variant !== null && (
            <span className="rot-skill-version">
              <CancelTag type={variant} />
            </span>
          )}
        </div>
        <Exit row={row} />
        <div className="rot-td rot-col-edit">
          {more.length > 0 && (
            <Button
              variant={open ? 'secondary' : 'ghost'}
              size="sm"
              label="More of this row"
              tooltip="What else is set on this row"
              isIconOnly
              icon="✎"
              onClick={() => setOpen(!open)}
            />
          )}
        </div>
      </div>
      {open && (
        <div className="preset-view-more">
          {more.map(([name, value]) => (
            <span key={name}>
              {name}: <b>{value}</b>
            </span>
          ))}
        </div>
      )}
    </>
  )
}

type Worn = { member: Member; name: string; icon: string | null }

/** The main echoes the preset's echo rows are of: a chip for each member, its echo beside it. */
function WornEchoes({ worn }: { worn: Worn[] }) {
  if (worn.length === 0) {
    return null
  }
  return (
    <div className="preset-view-echoes">
      <span className="preset-view-echoes-head">Main echo</span>
      {worn.map(({ member, name, icon }) => (
        <span key={member.id} className="preset-view-echo">
          <CharacterIcon icon={member.icon} name={member.label} size={22} />
          <CharacterIcon icon={icon} name={name} size={22} bare />
          {name}
        </span>
      ))}
    </div>
  )
}

type Props = { preset: RowPreset; team: Member[]; onClose: () => void }

/** the sim table's first heads and their looks (`TableHead`) */
const HEADS = [
  ['#', 'rot-th rot-th--num'],
  ['Character', 'rot-th'],
  ['Skill', 'rot-th'],
  ['SwapF', 'rot-th rot-th--frame'],
  ['CancelF', 'rot-th rot-th--frame'],
  ['Cancel', 'rot-th'],
  ['Edit', 'rot-th'],
] as const

/** A preset's rows to read, drawn as the sim's table: its first columns, and each row's other settings behind its button. */
export function PresetView({ preset, team, onClose }: Props) {
  const options = useJson<EchoOptions>('/api/engine/echo-options')
  const optionOf = (character: number) => {
    const id = preset.echoes[String(character)]
    const found = options.state === 'ready' ? options.data.echoes.find((one) => one.id === id) : undefined
    return id === undefined ? null : { name: found?.name ?? `echo ${id}`, icon: found?.headIcon ?? null }
  }
  const echoOf = (character: number) => optionOf(character)?.name ?? null
  const worn = team.filter((member) => echoOf(member.id) !== null)
  return (
    <Dialog isOpen onOpenChange={(open) => (open ? undefined : onClose())} width={980} padding={5}>
      <VStack gap={3}>
        <Heading level={3}>{preset.name}</Heading>
        <WornEchoes
          worn={worn.map((member) => ({ member, ...(optionOf(member.id) ?? { name: '', icon: null }) }))}
        />
        <div className="rot-view preset-view">
          <div className="rot-header">
            {HEADS.map(([head, look]) => (
              <span key={head} className={look}>
                {head}
              </span>
            ))}
          </div>
          {preset.rows.map((row, index) => (
            // eslint-disable-next-line react/no-array-index-key -- a preset's rows never move while it is open
            <PresetRow
              key={index}
              row={row}
              index={index}
              member={team.find((one) => one.id === row.character)}
              echo={echoOf(row.character)}
            />
          ))}
        </div>
      </VStack>
    </Dialog>
  )
}
