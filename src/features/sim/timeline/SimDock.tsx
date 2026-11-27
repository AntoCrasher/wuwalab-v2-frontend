import { useMemo, useState } from 'react'
import { labelWidth as measureLabels } from '@/lib/sim/simDraw'
import { lanes as layLanes, type LaneOptions, type LaneSlot } from '@/lib/sim/simLayout'
import { namedBuffs } from '@/lib/sim/simBuffNames'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { useBuffNames } from '@/ui'
import { DockHeader, type DockView } from './DockHeader'
import { EventLog } from './EventLog'
import { SimTimelinePanel } from './SimTimelinePanel'
import { CARD_LAYER } from './useTimelinePointer'

type Props = {
  timeline: SimTimeline
  /** the team's slots: one lane each, in slot order */
  slots: LaneSlot[]
}

const START_OPTIONS: LaneOptions = {
  scale: false,
  buffs: false,
  tags: false,
  channels: new Set([2]),
  noSwap: false,
  inputs: false,
}
const START_ZOOM = 2

export function SimDock({ timeline: run, slots }: Props) {
  const names = useBuffNames()
  const timeline = useMemo(() => namedBuffs(run, names), [run, names])
  const [isOpen, setOpen] = useState(true)
  const [view, setView] = useState<DockView>('timeline')
  const [options, setOptions] = useState<LaneOptions>(START_OPTIONS)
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
