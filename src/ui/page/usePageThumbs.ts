import { useCallback, useEffect, useState } from 'react'
import { SCROLL_LANE, SCROLL_TOP, thumbFor, type Thumb } from '@/lib/scrollThumb'

const fine = window.matchMedia('(pointer: fine)')

interface PageThumbs {
  vertical: Thumb | null
  horizontal: Thumb | null
}

function useFinePointer(): boolean {
  const [enabled, setEnabled] = useState(fine.matches)
  useEffect(() => {
    const onPointer = () => setEnabled(fine.matches)
    fine.addEventListener('change', onPointer)
    return () => fine.removeEventListener('change', onPointer)
  }, [])
  return enabled
}

export function usePageThumbs(): PageThumbs {
  const enabled = useFinePointer()
  const [thumbs, setThumbs] = useState<PageThumbs>({ vertical: null, horizontal: null })

  const measure = useCallback(() => {
    const doc = document.documentElement
    setThumbs({
      vertical: thumbFor(
        window.innerHeight,
        doc.scrollHeight,
        window.scrollY,
        window.innerHeight - SCROLL_TOP,
      ),
      horizontal: thumbFor(
        window.innerWidth,
        doc.scrollWidth,
        window.scrollX,
        window.innerWidth - SCROLL_LANE,
      ),
    })
  }, [])

  useEffect(() => {
    if (!enabled) return
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    const observer = new ResizeObserver(measure)
    observer.observe(document.documentElement)
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      observer.disconnect()
    }
  }, [enabled, measure])

  return enabled ? thumbs : { vertical: null, horizontal: null }
}
