import type { SimTimeline } from './simTypes'

/** A character's Resonance Energy and Concerto at a frame: the last values the run recorded at or before it. */
export function resourcesAt(
  timeline: SimTimeline,
  character: number,
  frame: number,
): { energy: number; concerto: number } {
  let held = { energy: 0, concerto: 0 }
  for (const entry of timeline.resources ?? []) {
    if (entry.character === character && entry.at <= frame + 1e-3) {
      held = { energy: entry.energy, concerto: entry.concerto }
    }
  }
  return held
}

/** Whether the character's Outro is ready at the frame (`outroReady`: from the frame it turned on to the one it went). */
export function outroReadyAt(timeline: SimTimeline, character: number, frame: number): boolean {
  const spans = timeline.outroReady?.find((one) => one.character === character)?.spans ?? []
  return spans.some(([start, end]) => frame >= start - 1e-3 && frame < end - 1e-3)
}
