import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ECHO_KIND_LABELS, type EchoKind, type SimEcho } from '@/lib/sim/simEchoes'
import {
  AdminBack,
  AdminPage,
  Badge,
  CharacterIcon,
  EditorCard,
  EditorList,
  EditorSlot,
  EditorStat,
  EmptyNote,
  LoadGate,
  type Loaded,
  PageHeader,
  Tab,
  TabList,
  useJson,
} from '@/ui'
import { EchoElements } from './EchoElements'
import { EchoFrameEntries } from './EchoFrameEntries'
import { EchoSkills } from './EchoSkills'
import { ResimulateEchoes } from './ResimulateEchoes'
import './echoAdmin.css'

const KINDS: EchoKind[] = ['transform', 'summon', 'own_skill']
/** the tab that lists every kind (/admin/echoes) */
const ALL = 'all'
/** the tab that lists every echo of the game with its element (/admin/echoes/elements) */
const ELEMENTS = 'elements'
/** an echo with no color set */
const ECHO_COLOR = '#8c8f99'

/** The tab the link names (/admin/echoes/summon); none or an unknown one: All. */
function useKindTab(): [string, (kind: string) => void] {
  const { kind } = useParams()
  const navigate = useNavigate()
  const shown = kind === ELEMENTS ? ELEMENTS : (KINDS.find((one) => one === kind) ?? ALL)
  return [shown, (next) => navigate(next === ALL ? '/admin/echoes' : `/admin/echoes/${next}`)]
}

/** One echo: its facts, then its skills and their names (a saved name comes back with the echo). */
function EchoCard({ echo: loaded }: { echo: SimEcho }) {
  const [echo, setEcho] = useState(loaded)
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
      count={echo.gameName}
    >
      <div className="ce-summary">
        <EditorStat label="Echo id">{echo.id}</EditorStat>
        <EditorStat label="Q casts">{echo.skill}</EditorStat>
        <EditorStat label="Body skill">{echo.bodySkill ?? 'none'}</EditorStat>
        <EditorStat label="Cooldown">{`${echo.cooldown} s`}</EditorStat>
        <EditorStat label="In the air">{echo.airCast ? 'yes' : 'no'}</EditorStat>
        <EditorStat label="Snapshot">{echo.snapshot}</EditorStat>
      </div>
      <EchoSkills echo={echo} onSaved={setEcho} />
      <EchoFrameEntries echo={echo} />
    </EditorCard>
  )
}

/** Every imported echo by what its Q press casts, as the game has it; only its skills' names are set here. */
export function EchoAdminPage() {
  const loaded = useJson<SimEcho[]>('/api/engine/echoes')
  const [kind, setKind] = useKindTab()
  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin · Game data" title="Echoes">
        Each imported echo as the game has it: what its Q press casts, its body's first skill, its cooldown
        and whether it can be cast in the air. Open one to name its skills as the sim lists them.
      </PageHeader>
      <ResimulateEchoes />
      <TabList value={kind} onChange={setKind} size="sm">
        <Tab value={ALL} label="All" />
        {KINDS.map((one) => (
          <Tab key={one} value={one} label={ECHO_KIND_LABELS[one]} />
        ))}
        <Tab value={ELEMENTS} label="Elements" />
      </TabList>
      {kind === ELEMENTS && <EchoElements />}
      {kind !== ELEMENTS && <Imported loaded={loaded} kind={kind} />}
    </AdminPage>
  )
}

/** The imported echoes of a kind, one card each. */
function Imported({ loaded, kind }: { loaded: Loaded<SimEcho[]>; kind: string }) {
  return (
    <LoadGate loaded={loaded}>
      {(echoes) => {
        const shown = echoes.filter((echo) => kind === ALL || echo.kind === kind)
        return shown.length === 0 ? (
          <EmptyNote>No echoes of this kind.</EmptyNote>
        ) : (
          <div className="echo-admin">
            <EditorList>
              {shown.map((echo) => (
                <EchoCard key={echo.id} echo={echo} />
              ))}
            </EditorList>
          </div>
        )
      }}
    </LoadGate>
  )
}
