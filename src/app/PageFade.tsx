import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useMatches } from 'react-router-dom'

const FADE_MS = 120

/**
 * Fades the page in each time the route changes to another page (a tab or an id of the same page is the same route:
 * no fade). The new page is there at once and only its opacity runs, so a switch costs no time; nothing is remounted.
 */
export function PageFade({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null)
  const route = useMatches().at(-1)?.id ?? ''
  const faded = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (faded.current === route) return
    faded.current = route
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    page.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease-out' })
  }, [route])
  return <div ref={page}>{children}</div>
}
