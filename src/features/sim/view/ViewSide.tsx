import { useRef, type ComponentProps } from 'react'
import { authorsText } from '@/lib/authors'
import { Tab, TabList, useUrlParam } from '@/ui'
import { SimResults } from '../result/SimResults'
import { DescriptionPreview } from '../side/DescriptionPreview'
import { useSideFit } from '../side/useSideFit'
import type { Published } from './published'
import { VideoBlock } from './VideoBlock'

type Props = {
  published: Published
  results: Omit<ComponentProps<typeof SimResults>, 'meta' | 'children' | 'hasSelection'>
  /** a row link of the description pressed */
  onPick: (from: number, to?: number) => void
}

type SideTab = 'results' | 'info'
const TABS: readonly SideTab[] = ['results', 'info']

const infoOf = ({ type, extraInfo, description, videoUrl, authors }: Published) => ({
  type: type ?? '',
  extraInfo: extraInfo ?? '',
  description: description ?? '',
  videoUrl: videoUrl ?? '',
  authors,
})

/** v1's line over the figures: the name, who made it, the type. */
function metaOf({ type, extraInfo, authors, owner }: Published): string[] {
  const by = authorsText(authors) || (owner?.displayName ?? 'unknown')
  return [extraInfo, `by ${by}`, type].filter((part) => part !== null)
}

/** v1's rail: the figures, the video, the breakdowns; with a description, a second page for it (`?panel=info`). */
export function ViewSide({ published, results, onPick }: Props) {
  const [tab, setTab] = useUrlParam<SideTab>('panel', 'results', TABS)
  const side = useRef<HTMLElement>(null)
  useSideFit(side)
  const described = published.description !== null
  return (
    <aside className="sim-side" ref={side}>
      {described && (
        <TabList value={tab} onChange={(next) => setTab(next as SideTab)} size="sm">
          <Tab value="results" label="Results" />
          <Tab value="info" label="Info" />
        </TabList>
      )}
      {described && tab === 'info' ? (
        <DescriptionPreview
          info={infoOf(published)}
          rows={results.rows}
          team={results.team}
          publishedAt={published.publishedAt}
          onPick={onPick}
        />
      ) : (
        <SimResults {...results} meta={metaOf(published)} hasSelection={false}>
          <VideoBlock url={published.videoUrl} />
        </SimResults>
      )}
    </aside>
  )
}
