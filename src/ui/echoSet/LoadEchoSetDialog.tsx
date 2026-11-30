import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Tab } from '@astryxdesign/core/TabList'
import { VStack } from '@astryxdesign/core/VStack'
import { costTag, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import { TabList } from '../TabList'
import './echoSetDialogs.css'

const GENERATE_TIP = 'Generated builds are not built yet'

type Props = {
  /** the character's stored sets */
  sets: StoredEchoSet[]
  /** the set its echoes are tied to */
  loadedId: number | null
  onApply: (set: StoredEchoSet) => void
  onClose: () => void
}

type ListProps = {
  list: StoredEchoSet[]
  selected: number | null
  loadedId: number | null
  onSelect: (id: number) => void
}

/** The sets to pick from, one row each: its name, the loaded one marked, its cost layout, its notes at the right. */
function SetList({ list, selected, loadedId, onSelect }: ListProps) {
  if (list.length === 0) {
    return <p className="modal-empty">No echo sets here for this character.</p>
  }
  return (
    <div className="eset-list" role="listbox" aria-label="Echo sets">
      {list.map((set) => (
        <div
          key={set.id}
          role="option"
          tabIndex={0}
          aria-selected={set.id === selected}
          className={[
            'eset-item',
            set.id === selected ? 'is-selected' : '',
            set.id === loadedId ? 'is-loaded' : '',
          ].join(' ')}
          onClick={() => onSelect(set.id)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              onSelect(set.id)
            }
          }}
        >
          <span className="eset-item-name">{set.name}</span>
          {set.id === loadedId && <span className="eset-loaded-badge">loaded</span>}
          <span className="eset-item-cost">{costTag(set.slots)}</span>
          {set.notes !== null && <span className="eset-item-notes">{set.notes}</span>}
        </div>
      ))}
    </div>
  )
}

/**
 * v1's Load Echo Set (components/sim/echoSets/LoadEchoSetDialog): the character's sets under System and My Sets (no
 * users yet: My Sets has none), one picked and applied. Generate Avg / High are v1's generated builds, not built yet.
 */
export function LoadEchoSetDialog({ sets, loadedId, onApply, onClose }: Props) {
  const [source, setSource] = useState('system')
  const [selected, setSelected] = useState<number | null>(null)
  const list = source === 'system' ? sets : []
  const picked = sets.find((one) => one.id === selected)
  const apply = () => {
    if (picked !== undefined) {
      onApply(picked)
      onClose()
    }
  }
  return (
    <Dialog isOpen onOpenChange={(open) => (open ? undefined : onClose())} width={560} padding={5}>
      <VStack gap={3}>
        <HStack gap={2} justify="between">
          <Heading level={3}>Load Echo Set</Heading>
          <HStack gap={2}>
            <Button size="sm" label="Generate Avg" isDisabled tooltip={GENERATE_TIP} />
            <Button size="sm" label="Generate High" isDisabled tooltip={GENERATE_TIP} />
          </HStack>
        </HStack>
        <TabList
          value={source}
          onChange={(value: string) => {
            setSource(value)
            setSelected(null)
          }}
          size="sm"
        >
          <Tab value="system" label="System" endContent={<span className="wl-chip-n">{sets.length}</span>} />
          <Tab value="mine" label="My Sets" endContent={<span className="wl-chip-n">0</span>} />
        </TabList>
        <SetList list={list} selected={selected} loadedId={loadedId} onSelect={setSelected} />
        <HStack gap={2} justify="end">
          <Button variant="ghost" size="sm" label="Cancel" onClick={onClose} />
          <Button
            variant="primary"
            size="sm"
            label="Apply"
            isDisabled={picked === undefined || picked.id === loadedId}
            onClick={apply}
          />
        </HStack>
      </VStack>
    </Dialog>
  )
}
