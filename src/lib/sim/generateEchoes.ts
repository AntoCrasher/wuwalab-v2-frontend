import type { EchoSet } from '@/lib/echo/echoSet'

/** v1's two generated builds: ChemX32 (average) and CN (high). */
export type GenRule = 'avg' | 'high'

/** A member's generated set: its five echoes and its main echo (kept from its build). */
export type GeneratedSet = { echoSet: EchoSet; echo: number }

export type Generated = {
  avg: Record<string, GeneratedSet>
  high: Record<string, GeneratedSet>
  /** the members no set was made for, and why */
  skipped: Record<string, string>
}

const RERUN = 409

/**
 * Every member's generated sets on the kept run (`/api/engine/generate-echoes`, echo-generation.md): each keeps its
 * main echo and sonata pieces, so the run stands. `rerun`: the run on screen is not the kept one any more.
 */
export async function generateEchoes(
  evaluation: string,
  sets: Record<string, EchoSet>,
): Promise<Generated | 'rerun'> {
  const builds = Object.fromEntries(Object.entries(sets).map(([id, echoSet]) => [id, { echoSet }]))
  const response = await fetch('/api/engine/generate-echoes', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ evaluation, builds }),
  })
  if (response.status === RERUN) {
    return 'rerun'
  }
  const body = (await response.json()) as Generated & { error?: string }
  if (!response.ok) {
    throw new Error(body.error ?? `/api/engine/generate-echoes answered ${response.status}`)
  }
  return body
}
