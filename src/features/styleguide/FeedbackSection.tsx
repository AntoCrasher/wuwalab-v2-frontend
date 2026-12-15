import { useState } from 'react'
import { Badge, Button, DropdownMenu, EmptyNote, EmptyPanel, Tab, TabList, Tooltip } from '@/ui'
import { ActionSpecimens } from './ActionSpecimens'
import { Section } from './Section'
import { Specimen } from './Specimen'

const BADGES = ['neutral', 'info', 'success', 'warning', 'error', 'blue', 'green', 'red', 'yellow'] as const
const MENU = [
  { label: 'Open', onClick: () => undefined },
  { type: 'divider' as const },
  { label: 'Delete', onClick: () => undefined },
]

export function FeedbackSection() {
  const [tab, setTab] = useState('runs')
  return (
    <Section
      title="Badges, tabs, notes, dialogs"
      note="State markers and the pieces around a page's content. Tab strips draw a divider under them by default."
    >
      <Specimen label="Badges">
        {BADGES.map((variant) => (
          <Badge key={variant} variant={variant} label={variant} />
        ))}
      </Specimen>
      <Specimen label="Tabs">
        <TabList value={tab} onChange={setTab} size="sm">
          <Tab value="runs" label="Runs" />
          <Tab value="abilities" label="Abilities" />
          <Tab value="buffs" label="Buffs" />
        </TabList>
      </Specimen>
      <Specimen label="Empty line">
        <EmptyNote>No rotations.</EmptyNote>
      </Specimen>
      <Specimen label="Empty page">
        <EmptyPanel title="Nothing published yet" detail="Publish a rotation and it shows up here." />
      </Specimen>
      <Specimen label="Hint">
        <Tooltip content="Every hover hint is a Tooltip, never a native one.">
          <span className="wl-mono-dim">Hover me</span>
        </Tooltip>
      </Specimen>
      <Specimen label="Menu">
        <DropdownMenu
          items={MENU}
          placement="below"
          alignment="start"
          menuWidth={160}
          renderTrigger={(props) => <Button size="sm" label="Open menu" {...props} />}
        />
      </Specimen>
      <ActionSpecimens />
    </Section>
  )
}
