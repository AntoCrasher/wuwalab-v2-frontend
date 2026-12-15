import { useEffect, useRef, useState } from 'react'

const STEP = 50

/** Draws a long list fifty rows at a time, the next ones when its end comes near the view (v1's useRevealRows). */
export function useRevealRows<Row>(rows: Row[], resetKey: string) {
  const [shown, setShown] = useState({ key: resetKey, count: STEP })
  const count = shown.key === resetKey ? shown.count : STEP
  const marker = useRef<HTMLDivElement | null>(null)
  const more = count < rows.length
  useEffect(() => {
    const end = marker.current
    if (end === null || !more) {
      return
    }
    const seen = new IntersectionObserver(
      (entries) =>
        entries.some((entry) => entry.isIntersecting) && setShown({ key: resetKey, count: count + STEP }),
      { rootMargin: '800px 0px' },
    )
    seen.observe(end)
    return () => seen.disconnect()
  }, [more, count, resetKey])
  return { rows: more ? rows.slice(0, count) : rows, more, marker }
}
