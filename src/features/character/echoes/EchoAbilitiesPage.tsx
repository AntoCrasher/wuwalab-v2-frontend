import type { CSSProperties } from 'react'
import type { RosterEcho } from '@/lib/echoRosterTypes'
import { sendJson } from '@/lib/api'
import { withOffHits } from '@/lib/frameHits'
import type { AbilityFrames, CharacterFrames, FrameHit } from '@/lib/frameTypes'
import { ECHO_KIND_LABELS, type EchoKind, type SimEcho } from '@/lib/sim/simEchoes'
import {
  AdminBack,
  AdminPage,
  Badge,
  CharacterIcon,
  EditorCard,
  EditorList,
  EditorSlot,
  EmptyPanel,
  LoadGate,
  PageHeader,
  Tab,
  TabList,
  TextInput,
  useJson,
  useUrlParam,
} from '@/ui'
import { FrameTable } from '../frames/FrameTable'
import { useKeptJson } from '../useKeptJson'
import { EchoFrameEntries } from './EchoFrameEntries'
import { EchoSkillText } from './EchoSkillText'
import { ResimulateEchoes } from './ResimulateEchoes'
import '../character.css'
import './echoAbilities.css'

/** an echo has no forte gauge of its own: the table has no forte column */
const NO_GAUGES = { forteSlots: [], specialEnergyMax: [] }
/** an echo with no color set */
const ECHO_COLOR = '#8c8f99'
/** the tabs: every kind, then each one, as the Echo Editor has them; the first is the bare link */
const KINDS = ['all', 'transform', 'summon', 'own_skill'] as const
type KindTab = (typeof KINDS)[number]
const kindLabel = (kind: KindTab) => (kind === 'all' ? 'All' : ECHO_KIND_LABELS[kind as EchoKind])

/**
 * An open echo: its skill text beside what the hits give, its frame entries to set up and simulate, then its frame
 * data as its page shows it.
 */
function EchoAbilities({ echo, texts }: { echo: SimEcho; texts: string[] }) {
  const { loaded, data, refetch } = useKeptJson<CharacterFrames>(`/api/admin/echoes/${echo.id}/frames`)
  const frames = data === null ? null : withOffHits(data)
  // an echo row's hit is keyed by the skill the row plays
  const hitSwitch = (ability: AbilityFrames, hit: FrameHit, lands: boolean) =>
    sendJson('PUT', `/api/admin/echoes/${echo.id}/${ability.skillId}/hits`, {
      bullet: hit.bullet,
      touch: hit.touch,
      lands,
    }).then(refetch)
  return (
    <div style={{ '--cc': echo.color ?? ECHO_COLOR } as CSSProperties}>
      <EchoSkillText texts={texts} frames={frames} />
      <EchoFrameEntries echo={echo} onChanged={refetch} />
      {frames === null ? (
        <LoadGate loaded={loaded}>{() => null}</LoadGate>
      ) : (
        <FrameTable
          frames={frames}
          character={NO_GAUGES}
          emptyNote="Not simulated yet: Simulate an entry above."
          hitSwitch={hitSwitch}
        />
      )}
    </div>
  )
}

type RowProps = { echo: SimEcho; texts: string[]; open: boolean; onToggle: () => void }

function EchoRow({ echo, texts, open, onToggle }: RowProps) {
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
      <EchoAbilities echo={echo} texts={texts} />
    </EditorCard>
  )
}

/** The filter and Resimulate all, above the list. */
function Bar({ query, onQuery }: { query: string; onQuery: (query: string) => void }) {
  return (
    <div className="echo-abilities-bar">
      <span className="echo-abilities-filter">
        <TextInput
          label="Filter echoes"
          isLabelHidden
          placeholder="Filter echoes..."
          value={query}
          hasClear
          onChange={onQuery}
        />
      </span>
      <ResimulateEchoes />
    </div>
  )
}

/** The echoes by what their Q press casts, as the Echo Editor's tabs. */
function KindTabs({ kind, onKind }: { kind: KindTab; onKind: (kind: KindTab) => void }) {
  return (
    <TabList value={kind} onChange={(next) => onKind(KINDS.find((one) => one === next) ?? 'all')} size="sm">
      {KINDS.map((one) => (
        <Tab key={one} value={one} label={kindLabel(one)} />
      ))}
    </TabList>
  )
}

/** Each echo's skill texts by its id, from the roster; none until it is loaded. */
function useEchoTexts(): Map<number, string[]> {
  const roster = useJson<RosterEcho[]>('/api/echoes')
  return new Map((roster.state === 'ready' ? roster.data : []).map((one) => [one.id, one.texts] as const))
}

/**
 * The echo pages' frame data as the admin sets it up (apart from the Echo Editor's names and elements): each echo's
 * skill text, its frame entries, what each starts from, and simulating them. The open echo (`?e=`), the filter
 * (`?find=`) and the kind tab (`?kind=`) are in the link.
 */
export function EchoAbilitiesPage() {
  const loaded = useJson<SimEcho[]>('/api/engine/echoes')
  const texts = useEchoTexts()
  const [open, setOpen] = useUrlParam<string>('e', '')
  const [query, setQuery] = useUrlParam<string>('find', '')
  const [kind, setKind] = useUrlParam<KindTab>('kind', 'all', KINDS)
  const needle = query.trim().toLowerCase()
  return (
    <AdminPage>
      <AdminBack to="/admin" label="Admin" />
      <PageHeader kicker="Admin" title="Echo Abilities">
        How each echo page lists and measures its skills. Open one to add an entry for a skill, set what it
        starts from and what is played before it, and simulate it.
      </PageHeader>
      <Bar query={query} onQuery={setQuery} />
      <KindTabs kind={kind} onKind={setKind} />
      <LoadGate loaded={loaded}>
        {(echoes) => {
          const shown = echoes.filter(
            (echo) =>
              (kind === 'all' || echo.kind === kind) &&
              (needle === '' || echo.name.toLowerCase().includes(needle)),
          )
          return shown.length === 0 ? (
            <EmptyPanel title="No echoes found" detail="Try another name or another tab." />
          ) : (
            <div className="echo-abilities">
              <EditorList>
                {shown.map((echo) => (
                  <EchoRow
                    key={echo.id}
                    echo={echo}
                    texts={texts.get(echo.id) ?? []}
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
