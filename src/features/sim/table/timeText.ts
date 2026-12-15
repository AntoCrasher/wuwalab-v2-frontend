import { createContext } from 'react'
import { clock } from '@/lib/sim/simTypes'
import { frames } from '../simFormat'

/** How the Time column writes a game-clock frame: the time, its frames under it. */
export type TimeText = (frame: number) => { time: string; frames: string }

export const elapsedClock: TimeText = (frame) => ({ time: clock(frame), frames: `${frames(frame)}f` })

export const TimeTextContext = createContext<TimeText>(elapsedClock)
