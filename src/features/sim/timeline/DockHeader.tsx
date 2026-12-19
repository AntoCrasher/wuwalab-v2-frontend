import type { MouseEvent } from 'react'
import type { LaneOptions } from '@/lib/sim/simLayout'
import { Button, Chip } from '@/ui'
import { MAX_ZOOM, MIN_ZOOM } from './useTimelineTiles'

export type DockView = 'timeline' | 'log'

const CHANNELS = [
  { id: 1, label: 'Common' },
  { id: 2, label: 'Battle buff' },
  { id: 4, label: 'Anim' },
]
const ZOOM_BUTTON = 1.5

type Props = {
  isOpen: boolean
  onToggle: () => void
  frames: number
  /** the name column's width under the head: the clock switch is as wide */
  labelWidth: number
  hasLog: boolean
  view: DockView
  onView: (view: DockView) => void
  options: LaneOptions
  onOptions: (options: LaneOptions) => void
  zoom: { value: number; set: (zoom: number) => void }
}

function toggled(set: ReadonlySet<number>, id: number): ReadonlySet<number> {
  const next = new Set(set)
  if (!next.delete(id)) {
    next.add(id)
  }
  return next
}

function LaneChips({ options, onOptions }: Pick<Props, 'options' | 'onOptions'>) {
  const flip = (key: 'scale' | 'buffs' | 'tags' | 'noSwap' | 'inputs' | 'landRoll' | 'jcc') =>
    onOptions({ ...options, [key]: !options[key] })
  return (
    <>
      <Chip label="Inputs" isOn={options.inputs} onToggle={() => flip('inputs')} />
      <Chip label="No swap" isOn={options.noSwap} onToggle={() => flip('noSwap')} />
      <Chip label="Time scale" isOn={options.scale} onToggle={() => flip('scale')} />
      <Chip label="Buffs" isOn={options.buffs} onToggle={() => flip('buffs')} />
      <Chip label="Tags" isOn={options.tags} onToggle={() => flip('tags')} />
      <Chip label="Land roll" isOn={options.landRoll} onToggle={() => flip('landRoll')} />
      <Chip label="JCC" isOn={options.jcc} onToggle={() => flip('jcc')} />
      {options.tags &&
        CHANNELS.map((channel) => (
          <Chip
            key={channel.id}
            label={channel.label}
            isOn={options.channels.has(channel.id)}
            onToggle={() => onOptions({ ...options, channels: toggled(options.channels, channel.id) })}
          />
        ))}
    </>
  )
}

/** A click on the bar itself, not on one of its controls (the chips, the zoom), opens or closes the dock. */
function onBar(onToggle: () => void) {
  return (event: MouseEvent<HTMLDivElement>) => {
    if (
      !(event.target instanceof Element) ||
      event.target.closest('button, [role="button"], input') === null
    ) {
      onToggle()
    }
  }
}

/** Waits for the engine's real-time clock: shown as in v1, not usable yet. */
const LATER = 'Not available yet'

type ToolProps = Pick<Props, 'hasLog' | 'view' | 'onView' | 'options' | 'onOptions' | 'zoom'>

/** The lane chips and the zoom, at the bar's right end. */
function DockTools({ hasLog, view, onView, options, onOptions, zoom }: ToolProps) {
  return (
    <span className="sim-dock-tools">
      {hasLog && (
        <Chip
          label="Event log"
          isOn={view === 'log'}
          onToggle={() => onView(view === 'log' ? 'timeline' : 'log')}
        />
      )}
      {view === 'timeline' && <LaneChips options={options} onOptions={onOptions} />}
      {view === 'timeline' && (
        <span className="sim-dock-zoom">
          <Button
            variant="ghost"
            size="sm"
            label="−"
            onClick={() => zoom.set(Math.max(MIN_ZOOM, zoom.value / ZOOM_BUTTON))}
          />
          <span className="wl-mono wl-dim">{zoom.value.toFixed(1)} px/f</span>
          <Button
            variant="ghost"
            size="sm"
            label="+"
            onClick={() => zoom.set(Math.min(MAX_ZOOM, zoom.value * ZOOM_BUTTON))}
          />
        </span>
      )}
    </span>
  )
}

/**
 * v1's dock head (SimTimelineDock): the clock switch, as wide as the name column under it, then the bar that opens the
 * dock with the run's frame count after its name.
 */
export function DockHeader({ isOpen, onToggle, frames, labelWidth, ...tools }: Props) {
  const count = `${(Math.round(frames * 10) / 10).toLocaleString('en-US')} frames`
  return (
    <div className="sim-dock-head wl-quiet" onClick={onBar(onToggle)}>
      <span className="tl-clock-switch" style={{ width: labelWidth }}>
        <Button
          size="sm"
          variant="ghost"
          className="tl-clock-btn"
          label="Game time"
          tooltip={LATER}
          isDisabled
        />
      </span>
      <Button
        size="sm"
        variant="ghost"
        className="tl-dock-toggle"
        label={`${isOpen ? '▾' : '▴'} Timeline`}
        endContent={<span className="tl-toggle-info">{count}</span>}
        onClick={onToggle}
      />
      <DockTools {...tools} />
    </div>
  )
}
