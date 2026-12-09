import { useEffect, useState, useSyncExternalStore } from 'react'
import { frameRate, passRate } from '@/lib/sim/runProgress'
import type { PassKind, PositionStore, RunPosition, RunWork } from '@/lib/sim/runProgress'
import { Tooltip } from '@/ui'
import type { RunState } from './runState'

const TICK_MS = 100

/** the phases outside the passes (`work.phases`' names), as the status reads while one goes */
const PHASES: Record<string, string> = {
  cancels: 'Planning the cancels…',
  run: 'Running…',
  keep: 'Keeping the run…',
  evaluation: 'Evaluating the echo stats…',
  timeline: 'Building the timeline…',
  hits: 'Working out the hits…',
  result: 'Summing the result…',
}

const KINDS: Record<PassKind, string> = {
  single: 'pass',
}

/** Seconds since `startedAt`, counted up while shown. */
function useElapsed(startedAt: number): string {
  const [now, setNow] = useState(() => performance.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), TICK_MS)
    return () => window.clearInterval(timer)
  }, [])
  return `${(Math.max(0, now - startedAt) / 1000).toFixed(1)}s`
}

/** Where the run is: its row of the calculation's and the calculation with the row a nested one is for. */
function whereOf(position: RunPosition): string {
  const { progress, phase } = position
  if (phase !== null) {
    return PHASES[phase] ?? phase
  }
  if (progress === null) {
    return 'Running…'
  }
  const rate = passRate(position)
  return [
    `Row ${Math.min(progress.row + 1, progress.rows)} / ${progress.rows}`,
    `calculation ${progress.calculation}`,
    `${progress.frames.toLocaleString('en-US')} frames`,
    ...(rate === null ? [] : [rate]),
  ].join(' · ')
}

function Running({ position }: { position: RunPosition }) {
  const elapsed = useElapsed(position.startedAt)
  return <span className="sim-run-status sim-run-where">{`${whereOf(position)} · ${elapsed}`}</span>
}

/** The run's counters, each pass kind and phase on a line of its own. */
function WorkLines({ work }: { work: RunWork }) {
  const kinds = (Object.keys(KINDS) as PassKind[]).filter((kind) => work.passes[kind] > 0)
  return (
    <div className="sim-run-work">
      <div>{`${work.calculations} calculation${work.calculations === 1 ? '' : 's'}`}</div>
      {kinds.map((kind) => (
        <div key={kind}>{`${work.passes[kind]} × ${KINDS[kind]}`}</div>
      ))}
      <div>{`${work.frames.toLocaleString('en-US')} frames simulated`}</div>
      {work.phases.map((phase) => (
        <div key={phase.name}>{`${phase.name}: ${phase.ms.toLocaleString('en-US')} ms`}</div>
      ))}
    </div>
  )
}

function WorkCount({ work, passed }: { work: RunWork; passed: string | null }) {
  // the speed the progress lines showed while it ran; without them, the run phase's (it also loads and saves)
  const rate = passed ?? frameRate(work.frames, work.phases.find((phase) => phase.name === 'run')?.ms ?? 0)
  return (
    <Tooltip content={<WorkLines work={work} />}>
      <span className="sim-run-calc">
        {` · ${work.frames.toLocaleString('en-US')} frames`}
        {rate !== null && ` · ${rate}`}
      </span>
    </Tooltip>
  )
}

/** How long the run took and what it took (`RunWork`); while one runs, the row, pass and calculation it is on. */
export function RunStatus({ result, position }: { result: RunState; position: PositionStore }) {
  const at = useSyncExternalStore(position.subscribe, position.get)
  if (result.state === 'running') {
    return at === null ? (
      <span className="sim-run-status sim-status">Running…</span>
    ) : (
      <Running position={at} />
    )
  }
  if (result.state !== 'done') {
    return null
  }
  const { calcMs, work } = result.timeline
  return (
    <span className="sim-run-status">
      {`${(result.totalMs / 1000).toFixed(2)}s`}
      {calcMs !== undefined && <span className="sim-run-calc">{` · ${calcMs}ms calc`}</span>}
      {work !== undefined && <WorkCount work={work} passed={result.rate} />}
    </span>
  )
}
