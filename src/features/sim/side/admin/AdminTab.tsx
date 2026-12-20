import type { ComponentProps } from 'react'
import { Tab, TabList, useUrlParam } from '@/ui'
import { RowPresets } from './PresetsTab'
import { UnnamedBuffs } from './UnnamedBuffs'

type Part = 'presets' | 'buffs'

/** in order: the first is the default */
const PARTS: readonly Part[] = ['presets', 'buffs']

type Props = { presets: ComponentProps<typeof RowPresets>; buffs: ComponentProps<typeof UnnamedBuffs> }

/** The side panel's Admin tab: Presets (saved rows to paste) and Buffs (the unnamed ones), the open one in the link (`?admin=`). */
export function AdminTab({ presets, buffs }: Props) {
  const [part, setPart] = useUrlParam<Part>('admin', 'presets', PARTS)
  return (
    <>
      <TabList value={part} onChange={(next) => setPart(next as Part)} size="sm" hasDivider={false}>
        <Tab value="presets" label="Presets" />
        <Tab value="buffs" label="Buffs" />
      </TabList>
      {part === 'presets' && <RowPresets {...presets} />}
      {part === 'buffs' && <UnnamedBuffs {...buffs} />}
    </>
  )
}
