import type { SimTimeline } from './simTypes'

/** The character's height above the ground at the frame, in cm: its last change at or before it (0 before any). */
export function heightAt(timeline: SimTimeline, character: number, frame: number): number {
  let height = 0
  for (const change of timeline.heights ?? []) {
    if (change.character === character && change.at <= frame) {
      height = change.height
    }
  }
  return height
}

/** The height as the State card shows it. */
export function heightText(height: number): string {
  return height > 0 ? `${height.toFixed(1)} cm` : 'On the ground'
}
