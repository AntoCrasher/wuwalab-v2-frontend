import { useUrlParam } from '@/ui'
import type { AbilityDetail } from '@/lib/adminTypes'
import { KINDS, KIND_LABELS, LoadGate, Tab, TabList, useJson, type Kind } from '@/ui'
import { AirTab } from '../air/AirTab'
import { HitsTab } from '../steps/HitsTab'
import { NotifyList } from '../steps/NotifyList'
import { PathTab } from '../steps/PathTab'

type PanelTab = 'path' | 'air' | Kind

function PanelBody({ ability }: { ability: AbilityDetail }) {
  const [tab, setTab] = useUrlParam<PanelTab>('panel', 'path', ['path', 'air', ...KINDS])
  const notifies = ability.path.flatMap((step) => step.notifies)
  const count = (kind: Kind) => notifies.filter((notify) => notify.kind === kind).length

  return (
    <>
      <TabList value={tab} onChange={(next) => setTab(next as PanelTab)} size="sm">
        <Tab
          value="path"
          label="Path"
          endContent={<span className="wl-chip-n">{ability.path.length}</span>}
        />
        <Tab
          value="air"
          label="Air"
          endContent={<span className="wl-chip-n">{ability.airSpans.length}</span>}
        />
        {KINDS.map((kind) => (
          <Tab
            key={kind}
            value={kind}
            label={KIND_LABELS[kind]}
            endContent={<span className="wl-chip-n">{count(kind)}</span>}
          />
        ))}
      </TabList>
      {tab === 'path' && <PathTab ability={ability} />}
      {tab === 'hit' && <HitsTab notifies={notifies.filter((notify) => notify.kind === 'hit')} />}
      {tab === 'air' && <AirTab spans={ability.airSpans} />}
      {tab !== 'path' && tab !== 'hit' && tab !== 'air' && (
        <NotifyList notifies={notifies.filter((notify) => notify.kind === tab)} />
      )}
    </>
  )
}

export function AbilityPanel({ abilityId, revision }: { abilityId: number; revision: number }) {
  const loaded = useJson<AbilityDetail>(`/api/admin/abilities/${abilityId}?v=${revision}`)

  return (
    <div className="ability-panel">
      <LoadGate inline loaded={loaded}>
        {(ability) => <PanelBody ability={ability} />}
      </LoadGate>
    </div>
  )
}
