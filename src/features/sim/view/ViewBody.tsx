import type { SimCharacter } from '@/lib/sim/simTypes'
import { isPhone, isTouchDevice } from '@/lib/touchDevice'
import { Tab, TabList, useUrlParam } from '@/ui'
import { revealRows } from '../table/revealRows'
import { SimDock } from '../timeline/SimDock'
import { useLoopWindow } from '../useLoopWindow'
import type { Lists } from '../useSimLists'
import { useContents } from './useContents'
import { useMix } from './useMix'
import type { OpenRotation } from './usePublished'
import { useViewTools } from './useViewTools'
import { ViewHeader } from './ViewHeader'
import { ViewSide } from './ViewSide'
import { ViewTable } from './ViewTable'
import { ViewTeam } from './ViewTeam'

type Pane = 'details' | 'rotation'
const PANES: readonly Pane[] = ['details', 'rotation']

/** The half of the page a phone shows; every other screen shows both and hides the switch (viewPhone.css). */
function PaneTabs({ pane, onPick }: { pane: Pane; onPick: (pane: Pane) => void }) {
  return (
    <div className="rot-view-panes">
      <TabList value={pane} onChange={(next) => onPick(next as Pane)} size="sm">
        <Tab value="details" label="Details" />
        <Tab value="rotation" label="Rotation" />
      </TabList>
    </div>
  )
}

/** A description's row link: whatever hides its rows gives way (a phone's other half, a search, the loop alone). */
function usePickRows(show: () => void) {
  const { query, setQuery } = useViewTools()
  return (from: number, to?: number) => {
    show()
    if (query !== '') {
      setQuery('')
    }
    revealRows(from, to)
  }
}

type Props = { opened: OpenRotation; characters: SimCharacter[]; lists: Lists }

/** The page once its data is in: v1's rotation viewer on the sim's own table, figures and timeline. */
export function ViewBody({ opened, characters, lists }: Props) {
  const { published } = opened
  const { mix, timeline } = useMix(opened)
  const { loop, builds, team, rows, slots } = useContents({ opened, characters, lists, mix: mix.shown })
  const [pane, setPane] = useUrlParam<Pane>('pane', 'details', PANES)
  const [breakdown, setBreakdown] = useUrlParam<string>('breakdown', 'full')
  const loopWindow = useLoopWindow({ timeline, rows, loop })
  const onlyLoop = breakdown === 'loop' && loopWindow !== null
  const options = lists.echoOptions
  const pick = usePickRows(() => {
    if (isPhone()) {
      setPane('rotation')
    }
    if (onlyLoop) {
      setBreakdown('full')
    }
  })
  return (
    <>
      <div className={`rot-view-page is-${pane}${mix.loading ? ' is-switching' : ''}`}>
        <ViewHeader published={published} />
        <PaneTabs pane={pane} onPick={setPane} />
        <ViewTeam team={team} builds={builds} lists={lists} mix={mix} />
        <div className="sim-work">
          <ViewTable {...{ rows, loop, onlyLoop, team, builds, timeline, options }} />
          <ViewSide
            published={published}
            results={{ timeline, rows, loop: loopWindow, team, builds, average: true, echoOptions: options }}
            onPick={pick}
          />
        </div>
      </div>
      {!isTouchDevice() && (
        <SimDock timeline={timeline} slots={slots} loop={loopWindow} selection={null} readOnly />
      )}
    </>
  )
}
