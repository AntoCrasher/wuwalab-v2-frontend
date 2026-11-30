import type { CSSProperties } from 'react'
import type { CharacterFrames } from '@/lib/frameTypes'
import { ECHO_KIND_LABELS, type SimEcho } from '@/lib/sim/simEchoes'
import {
  AdminBack,
  AdminPage,
  Badge,
  CharacterIcon,
  EditorCard,
  EditorList,
  EditorSlot,
  EmptyNote,
  LoadGate,
  PageHeader,
  TextInput,
  useJson,
  useUrlParam,
} from '@/ui'
import { FrameTable } from '../frames/FrameTable'
import { useKeptJson } from '../useKeptJson'
import { EchoFrameEntries } from './EchoFrameEntries'
import { ResimulateEchoes } from './ResimulateEchoes'
import '../character.css'
import './echoAbilities.css'

/** an echo has no forte gauge of its own: the table has no forte column */
const NO_GAUGES = { forteSlots: [], specialEnergyMax: [] }
/** an echo with no color set */
const ECHO_COLOR = '#8c8f99'

/** An open echo: its frame entries to set up and simulate, then its frame data as its page shows it. */
function EchoAbilities({ echo }: { echo: SimEcho }) {
  const { loaded, data, refetch } = useKeptJson<CharacterFrames>(`/api/echoes/${echo.id}/frames`)
  return (
    <div style={{ '--cc': echo.color ?? ECHO_COLOR } as CSSProperties}>
      <EchoFrameEntries echo={echo} onChanged={refetch} />
      {data === null ? (
        <LoadGate loaded={loaded}>{() => null}</LoadGate>
      ) : (
        <FrameTable
          frames={data}
          character={NO_GAUGES}
          emptyNote="Not simulated yet: Simulate an entry above."
        />
      )}
    </div>
  )
}

type RowProps = { echo: SimEcho; open: boolean; onToggle: () => void }

function EchoRow({ echo, open, onToggle }: RowProps) {
  return (
    <EditorCard
      color={echo.color ?? ECHO_COLOR}
      name={echo.name}
      icon={<CharacterIcon icon={echo.headIcon ?? null} name={echo.name} size={22} bare />}
      tags={
        <EditorSlot kind="weapon">
          <Badge variant="neutral" label={ECHO_KIND_LABELS[echo.kind]} />
        </EditorSlot>
      }
      count={echo.id}
      open={open}
      onToggle={onToggle}
    >
      <EchoAbilities echo={echo} />
    </EditorCard>
  )
}

/**
 * The echo pages' frame data as the admin sets it up (apart from the Echo Editor's names and elements): each echo's
 * frame entries, what each starts from, and simulating them. The open echo (`?e=`) and the filter (`?find=`) are in the
 * link.
 */
export function EchoAbilitiesPage() {
  const loaded = useJson<SimEcho[]>('/api/engine/echoes')
  const [open, setOpen] = useUrlParam<string>('e', '')
  const [query, setQuery] = useUrlParam<string>('find', '')
  const needle = query.trim().toLowerCase()
  return (
    <AdminPage>
      <AdminBack to="/admin" label="Admin" />
      <PageHeader kicker="Admin" title="Echo Abilities">
        How each echo page lists and measures its skills. Open one to add an entry for a skill, set what it
        starts from and what is played before it, and simulate it.
      </PageHeader>
      <div className="echo-abilities-bar">
        <span className="echo-abilities-filter">
          <TextInput
            label="Filter echoes"
            isLabelHidden
            placeholder="Filter echoes..."
            value={query}
            hasClear
            onChange={setQuery}
          />
        </span>
        <ResimulateEchoes />
      </div>
      <LoadGate loaded={loaded}>
        {(echoes) => {
          const shown = echoes.filter((echo) => needle === '' || echo.name.toLowerCase().includes(needle))
          return shown.length === 0 ? (
            <EmptyNote>No echo matches that.</EmptyNote>
          ) : (
            <div className="echo-abilities">
              <EditorList>
                {shown.map((echo) => (
                  <EchoRow
                    key={echo.id}
                    echo={echo}
                    open={open === String(echo.id)}
                    onToggle={() => setOpen(open === String(echo.id) ? '' : String(echo.id))}
                  />
                ))}
              </EditorList>
            </div>
          )
        }}
      </LoadGate>
    </AdminPage>
  )
}
