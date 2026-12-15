import { useMemo, useState } from 'react'
import { labelWidth as measureLabels } from '@/lib/sim/simDraw'
import { lanes as layLanes, type LaneOptions, type LaneSlot } from '@/lib/sim/simLayout'
import { namedBuffs } from '@/lib/sim/simBuffNames'
import { withStatusTerms } from '@/lib/sim/simStatuses'
import type { RunWindow } from '@/lib/sim/simLoop'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { useBuffNames, useUrlFlag, useTerms } from '@/ui'
import { DockHeader, type DockView } from './DockHeader'
import { EventLog } from './EventLog'
import { SimTimelinePanel } from './SimTimelinePanel'
import { CARD_LAYER } from './useTimelinePointer'
import { LOOP_MARKERS_FLAG } from '../viewFlags'

type Props = {
  timeline: SimTimeline
  /** the team's slots: one lane each, in slot order */
  slots: LaneSlot[]
  loop: RunWindow | null
  /** the selected rows' frames */
  selection: RunWindow | null
}

const START_OPTIONS: LaneOptions = {
  scale: false,
  buffs: false,
  tags: false,
  channels: new Set([2]),
  noSwap: false,
  inputs: false,
  landRoll: false,
}
const START_ZOOM = 2

/** The lane toggles; the land roll's lives in the link (`?landroll=1`). */
function useLaneOptions(): [LaneOptions, (next: LaneOptions) => void] {
  const [lanes, setLanes] = useState<LaneOptions>(START_OPTIONS)
  const [landRoll, setLandRoll] = useUrlFlag('landroll')
  const options = useMemo(() => ({ ...lanes, landRoll }), [lanes, landRoll])
  const set = (next: LaneOptions) => {
    setLanes(next)
    if (next.landRoll !== landRoll) {
      setLandRoll(next.landRoll)
    }
  }
  return [options, set]
}

export function SimDock({ timeline: run, slots, loop, selection }: Props) {
  const [markers] = useUrlFlag(LOOP_MARKERS_FLAG)
  const marks = useMemo(() => ({ loop: markers ? loop : null, selection }), [markers, loop, selection])
  const names = useBuffNames()
  const { lists } = useTerms()
  const timeline = useMemo(() => withStatusTerms(namedBuffs(run, names), lists), [run, names, lists])
  const [isOpen, setOpen] = useState(true)
  const [view, setView] = useState<DockView>('timeline')
  const [options, setOptions] = useLaneOptions()
  const [zoom, setZoom] = useState(START_ZOOM)
  const labelWidth = useMemo(
    () => measureLabels(layLanes(timeline, options, slots)),
    [timeline, options, slots],
  )

  return (
    <>
      <div className={isOpen ? 'sim-dock' : 'sim-dock is-collapsed'}>
        <DockHeader
          isOpen={isOpen}
          onToggle={() => setOpen(!isOpen)}
          frames={timeline.end}
          labelWidth={labelWidth}
          view={view}
          onView={setView}
          options={options}
          onOptions={setOptions}
          zoom={{ value: zoom, set: setZoom }}
        />
        {isOpen && (
          <div className="sim-dock-body">
            {view === 'timeline' ? (
              <SimTimelinePanel
                timeline={timeline}
                slots={slots}
                options={options}
                marks={marks}
                zoom={{ value: zoom, set: setZoom }}
              />
            ) : (
              <EventLog events={timeline.events} />
            )}
          </div>
        )}
      </div>
      <div className={CARD_LAYER} />
    </>
  )
}
