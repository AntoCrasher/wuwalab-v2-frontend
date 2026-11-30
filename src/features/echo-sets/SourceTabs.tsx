import { Tab, TabList } from '@/ui'

/**
 * v1's source tabs and their hint, over the grid and over a character's sets alike: only the system sets exist until
 * there are users. The count is of what the page under it lists.
 */
export function SourceTabs({ count }: { count: number }) {
  return (
    <>
      <div className="eset-tabs-row">
        <TabList value="system" onChange={() => undefined} size="sm">
          <Tab value="system" label="System" endContent={<span className="wl-chip-n">{count}</span>} />
        </TabList>
      </div>
      <p className="eset-hint">Shared reference builds: everyone can use these.</p>
    </>
  )
}
