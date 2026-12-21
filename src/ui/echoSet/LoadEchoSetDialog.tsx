import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Tab } from '@astryxdesign/core/TabList'
import { VStack } from '@astryxdesign/core/VStack'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { costTag, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { GenRule } from '@/lib/sim/generateEchoes'
import { TabList } from '../TabList'
import { Tooltip } from '@astryxdesign/core/Tooltip'
import { SetMainEcho, SetSonatas } from './SetIcons'
import './echoSetDialogs.css'

const RULES: { rule: GenRule; label: string; tip: string }[] = [
  {
    rule: 'avg',
    label: 'Generate Avg',
    tip: 'The average build (ChemX32) for this rotation, on the echoes kept',
  },
  { rule: 'high', label: 'Generate High', tip: 'The high build (CN) for this rotation, on the echoes kept' },
]

type Props = {
  /** the character's stored sets */
  sets: StoredEchoSet[]
  /** the sonatas and echoes the rows' icons come from */
  options: EchoOptions
  /** the set its echoes are tied to */
  loadedId: number | null
  onApply: (set: StoredEchoSet) => void
  /** why Generate is off (null: on); generating applies this member's set (false: it failed, and said why) */
  generateOff: string | null
  onGenerate: (rule: GenRule) => Promise<boolean>
  onClose: () => void
}

type GenerateProps = {
  off: string | null
  onGenerate: (rule: GenRule) => Promise<boolean>
  onDone: () => void
}

/** v1's Generate Avg / High: the one generating is lit, the other waits (v1's `is-busy`). */
function GenerateButtons({ off, onGenerate, onDone }: GenerateProps) {
  const [busy, setBusy] = useState<GenRule | null>(null)
  const generate = async (rule: GenRule) => {
    setBusy(rule)
    const done = await onGenerate(rule)
    setBusy(null)
    if (done) {
      onDone()
    }
  }
  return (
    <HStack gap={2}>
      {RULES.map(({ rule, label, tip }) => (
        <Button
          key={rule}
          size="sm"
          variant={busy === rule ? 'primary' : 'secondary'}
          label={busy === rule ? 'Generating…' : label}
          isDisabled={off !== null || busy !== null}
          tooltip={off ?? tip}
          onClick={() => void generate(rule)}
        />
      ))}
    </HStack>
  )
}

/** A set's notes on one line; only one cut short names itself whole on hover. */
function Notes({ text }: { text: string }) {
  const [cut, setCut] = useState(false)
  const measure = (node: HTMLSpanElement | null) => {
    if (node !== null) {
      setCut(node.scrollWidth > node.clientWidth)
    }
  }
  const notes = (
    <span ref={measure} className="eset-item-notes">
      {text}
    </span>
  )
  return cut ? <Tooltip content={text}>{notes}</Tooltip> : notes
}

type ListProps = {
  list: StoredEchoSet[]
  options: EchoOptions
  selected: number | null
  loadedId: number | null
  onSelect: (id: number) => void
}

/** The sets to pick from, one row each: its name, the loaded one marked, its cost layout, its notes, its icons. */
function SetList({ list, options, selected, loadedId, onSelect }: ListProps) {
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
          <SetMainEcho set={set} options={options} />
          <span className="eset-item-name">{set.name}</span>
          {set.id === loadedId && <span className="eset-loaded-badge">loaded</span>}
          <span className="eset-item-cost">{costTag(set.slots)}</span>
          <SetSonatas set={set} options={options} />
          <Notes text={set.notes ?? ''} />
        </div>
      ))}
    </div>
  )
}

type FooterProps = { canApply: boolean; onApply: () => void; onClose: () => void }

function Footer({ canApply, onApply, onClose }: FooterProps) {
  return (
    <HStack gap={2} justify="end">
      <Button variant="ghost" size="sm" label="Cancel" onClick={onClose} />
      <Button variant="primary" size="sm" label="Apply" isDisabled={!canApply} onClick={onApply} />
    </HStack>
  )
}

/**
 * v1's Load Echo Set (components/sim/echoSets/LoadEchoSetDialog): the character's sets under System and My Sets (no
 * users yet: My Sets has none), one picked and applied; or Generate Avg / High (v1's generated builds), the member's
 * own echoes after, tied to no set.
 */
export function LoadEchoSetDialog({
  sets,
  options,
  loadedId,
  onApply,
  generateOff,
  onGenerate,
  onClose,
}: Props) {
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
    <Dialog isOpen onOpenChange={(open) => (open ? undefined : onClose())} width={640} padding={5}>
      <VStack gap={3}>
        <HStack gap={2} justify="between">
          <Heading level={3}>Load Echo Set</Heading>
          <GenerateButtons off={generateOff} onGenerate={onGenerate} onDone={onClose} />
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
        <SetList
          list={list}
          options={options}
          selected={selected}
          loadedId={loadedId}
          onSelect={setSelected}
        />
        <Footer canApply={picked !== undefined && picked.id !== loadedId} onApply={apply} onClose={onClose} />
      </VStack>
    </Dialog>
  )
}
