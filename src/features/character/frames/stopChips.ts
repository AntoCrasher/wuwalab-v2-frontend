type Span = [number, number]

export type StopChipData = { kind: string; span: Span; color: string }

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

/** The row's stop chips: touching spans as one, and a time stop with the same motion stop as one Full stop. */
export function stopChips(timeStops: Span[], motionStops: Span[]): StopChipData[] {
  const motion = joined(motionStops)
  const same = (a: Span, b: Span) => sameFrame(a[0], b[0]) && sameFrame(a[1], b[1])
  const time = joined(timeStops).map((span) => {
    const full = motion.some((one) => same(one, span))
    return full
      ? { kind: 'Full stop', span, color: 'var(--fd-fs)' }
      : { kind: 'Time stop', span, color: 'var(--fd-ts)' }
  })
  const alone = motion
    .filter((one) => !time.some((chip) => chip.kind === 'Full stop' && same(chip.span, one)))
    .map((span) => ({ kind: 'Motion stop', span, color: 'var(--fd-ms)' }))
  return [...time, ...alone]
}
