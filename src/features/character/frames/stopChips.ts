type Span = [number, number]

export type StopChipData = { kind: string; frames: number; color: string }

const sameFrame = (a: number, b: number) => Math.round(a) === Math.round(b)

/** Spans in order, each one that starts where the one before ends joined to it. */
function joined(spans: Span[]): Span[] {
  const out: Span[] = []
  for (const [start, end] of [...spans].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1]
    if (last !== undefined && Math.round(start) <= Math.round(last[1])) {
      last[1] = Math.max(last[1], end)
    } else {
      out.push([start, end])
    }
  }
  return out
}

const total = (spans: Span[]) => spans.reduce((sum, [start, end]) => sum + end - start, 0)

/**
 * The row's stop chips, each the total frames stopped (the open row lists the spans): a Time stop and a Motion stop,
 * or one Full stop when both stop over the same frames.
 */
export function stopChips(timeStops: Span[], motionStops: Span[]): StopChipData[] {
  const [time, motion] = [joined(timeStops), joined(motionStops)]
  const same = (a: Span, b: Span) => sameFrame(a[0], b[0]) && sameFrame(a[1], b[1])
  if (time.length > 0 && time.length === motion.length && time.every((span, at) => same(span, motion[at]!))) {
    return [{ kind: 'Full stop', frames: total(time), color: 'var(--fd-fs)' }]
  }
  const chips = [
    { kind: 'Time stop', frames: total(time), color: 'var(--fd-ts)' },
    { kind: 'Motion stop', frames: total(motion), color: 'var(--fd-ms)' },
  ]
  return chips.filter((chip) => chip.frames > 0)
}
