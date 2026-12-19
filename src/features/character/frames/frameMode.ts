import { useUrlParam } from '@/ui'

/** The frame page's Resonance Mode from the address (`mode`, 1 when absent), setting it, and the fetch's query. */
export function useFrameMode(): [string, (mode: string) => void, string] {
  const [mode, setMode] = useUrlParam<string>('mode', '1')
  return [mode, setMode, /^[2-9]$/.test(mode) ? `?mode=${mode}` : '']
}
