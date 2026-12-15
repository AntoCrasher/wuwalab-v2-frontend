import { useMemo } from 'react'
import { clock, type SimResult } from '@/lib/sim/simTypes'
import { useUrlParam } from '@/ui'
import { frames } from '../simFormat'
import { elapsedClock, type TimeText } from '../table/timeText'

/** v1's three time displays: elapsed, the countdown to the end of the run in seconds, and that countdown as a clock. */
export type TimeMode = 'elapsed' | 'left' | 'clock'
export const TIME_MODES: readonly TimeMode[] = ['elapsed', 'left', 'clock']

const FPS = 60

/** Counted down to the end of the round; past it, how far in the overtime. */
function countdown(end: number, mode: TimeMode): TimeText {
  return (frame) => {
    if (frame > end) {
      return { time: `+${((frame - end) / FPS).toFixed(2)}s`, frames: `+${frames(frame - end)}f` }
    }
    const left = end - frame
    return { time: mode === 'left' ? `${(left / FPS).toFixed(2)}s` : clock(left), frames: `${frames(left)}f` }
  }
}

/** The Time column's display (`?time=`), v1's countdown clock to start with; `next` goes to the next of the three. */
export function useTimeMode({ durationFrames, overtimeFrames = 0 }: SimResult) {
  const [mode, setMode] = useUrlParam<TimeMode>('time', 'clock', TIME_MODES)
  const end = durationFrames - overtimeFrames
  const text = useMemo(() => (mode === 'elapsed' ? elapsedClock : countdown(end, mode)), [mode, end])
  const next = () => setMode(TIME_MODES[(TIME_MODES.indexOf(mode) + 1) % TIME_MODES.length] ?? 'clock')
  return { mode, text, next }
}
