import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { RosterEcho } from '@/lib/echoRosterTypes'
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
  EmptyPanel,
  LoadGate,
  PageHeader,
  Tab,
  TabList,
  useJson,
} from '@/ui'
import { EchoElement } from './EchoElement'
import { EchoEnabled } from './EchoEnabled'
import { EchoSkills } from './EchoSkills'
import { useEchoRoster } from './useEchoRoster'
import './echoAdmin.css'

const KINDS: EchoKind[] = ['transform', 'summon', 'own_skill']
/** the tab that lists every kind (/admin/echoes) */
const ALL = 'all'
/** an echo with no color set */
const ECHO_COLOR = '#8c8f99'

/** The tab the link names (/admin/echoes/summon); none or an unknown one: All. */
function useKindTab(): [string, (kind: string) => void] {
  const { kind } = useParams()
  const navigate = useNavigate()
  const shown = KINDS.find((one) => one === kind) ?? ALL
  return [shown, (next) => navigate(next === ALL ? '/admin/echoes' : `/admin/echoes/${next}`)]
}

type CardProps = { echo: SimEcho; roster: RosterEcho | undefined; onElement: () => void }

/** One echo: its facts and its element, then its skills and their names (a saved name comes back with the echo). */
function EchoCard({ echo: loaded, roster, onElement }: CardProps) {
  const [echo, setEcho] = useState(loaded)
  return (
    <EditorCard
      color={echo.color ?? ECHO_COLOR}
      name={echo.name}
      icon={<CharacterIcon icon={echo.headIcon ?? null} name={echo.name} size={22} bare />}
      tags={
        <>
          <EditorSlot kind="weapon">
            <Badge variant="neutral" label={ECHO_KIND_LABELS[echo.kind]} />
          </EditorSlot>
          {!echo.enabled && <Badge variant="neutral" label="Disabled" />}
        </>
      }
      count={echo.gameName}
    >
      <div className="ce-summary">
        <EditorStat label="Enabled">
          <EchoEnabled echo={echo} onSaved={setEcho} />
        </EditorStat>
        <EditorStat label="Echo id">{echo.id}</EditorStat>
        <EditorStat label="Q casts">{echo.skill}</EditorStat>
        <EditorStat label="Body skill">{echo.bodySkill ?? 'none'}</EditorStat>
        <EditorStat label="Cooldown">{`${echo.cooldown} s`}</EditorStat>
        <EditorStat label="In the air">{echo.airCast ? 'yes' : 'no'}</EditorStat>
        <EditorStat label="Snapshot">{echo.snapshot}</EditorStat>
        {roster !== undefined && (
          <EditorStat label="Element">
            <EchoElement echo={roster} onSaved={onElement} />
          </EditorStat>
        )}
      </div>
      <EchoSkills echo={echo} onSaved={setEcho} />
    </EditorCard>
  )
}

/** Every imported echo by what its Q press casts, as the game has it: its element and skill names are set here. */
export function EchoAdminPage() {
  const loaded = useJson<SimEcho[]>('/api/engine/echoes')
  const { byId, reload } = useEchoRoster()
  const [kind, setKind] = useKindTab()
  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin · Game data" title="Echo Editor">
        Each imported echo as the game has it: what its Q press casts, its body&apos;s first skill, its
        cooldown and whether it can be cast in the air. Open one to set its element and name its skills as the
        sim lists them.
      </PageHeader>
      <TabList value={kind} onChange={setKind} size="sm">
        <Tab value={ALL} label="All" />
        {KINDS.map((one) => (
          <Tab key={one} value={one} label={ECHO_KIND_LABELS[one]} />
        ))}
      </TabList>
      <LoadGate loaded={loaded}>
        {(echoes) => {
          const shown = echoes.filter((echo) => kind === ALL || echo.kind === kind)
          return shown.length === 0 ? (
            <EmptyPanel title="No echoes of this kind" />
          ) : (
            <div className="echo-admin">
              <EditorList>
                {shown.map((echo) => (
                  <EchoCard key={echo.id} echo={echo} roster={byId.get(echo.id)} onElement={reload} />
                ))}
              </EditorList>
            </div>
          )
        }}
      </LoadGate>
    </AdminPage>
  )
}
