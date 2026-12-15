import { useUrlFlag, useUrlParam } from '@/ui'

/** What the tools beside the cards set, in the link: the ability searched (`?q=`) and the frame columns (`?noframes=1`). */
export function useViewTools() {
  const [query, setQuery] = useUrlParam<string>('q', '')
  const [noFrames, setNoFrames] = useUrlFlag('noframes')
  return { query, setQuery, frames: !noFrames, setFrames: (on: boolean) => setNoFrames(!on) }
}
