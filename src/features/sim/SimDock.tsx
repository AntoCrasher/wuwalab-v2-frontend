import { useState } from 'react'
import type { LaneOptions } from '@/lib/simLayout'
import type { SimTimeline } from '@/lib/simTypes'
import { DockHeader, type DockView } from './DockHeader'
import { EventLog } from './EventLog'
import { SimTimelinePanel } from './SimTimelinePanel'

type Props = {
  timeline: SimTimeline
  character: { label: string; color: string }
}

const START_OPTIONS: LaneOptions = { scale: false, buffs: false, tags: false, channels: new Set([2]) }
const START_ZOOM = 2

export function SimDock({ timeline, character }: Props) {
  const [isOpen, setOpen] = useState(true)
  const [view, setView] = useState<DockView>('timeline')
  const [options, setOptions] = useState<LaneOptions>(START_OPTIONS)
  const [zoom, setZoom] = useState(START_ZOOM)

  return (
    <div className={isOpen ? 'sim-dock' : 'sim-dock is-collapsed'}>
      <DockHeader
        isOpen={isOpen}
        onToggle={() => setOpen(!isOpen)}
        frames={timeline.end}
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
              character={character}
              options={options}
              zoom={{ value: zoom, set: setZoom }}
            />
          ) : (
            <EventLog events={timeline.events} />
          )}
        </div>
      )}
    </div>
  )
}
