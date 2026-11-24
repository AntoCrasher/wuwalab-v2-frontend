import { useEffect } from 'react'
import type { SimCharacter } from '@/lib/simTypes'
import { EmptyNote, LoadGate, useFitToWidth, useJson, useTerm } from '@/ui'
import { RotationTable } from './RotationTable'
import { RunBar } from './RunBar'
import { SimDock } from './SimDock'
import { useSim } from './useSim'
import './sim.css'
import './simCells.css'
import './simDock.css'

const SIM_DESIGN_WIDTH = 1950

function useCharacterLook(list: SimCharacter[] | null, id: string): { label: string; color: string } {
  const character = list?.find((one) => String(one.id) === id)
  const element = useTerm('element', character?.element)
  return { label: character?.label ?? id, color: character?.color ?? element?.color ?? '#c9b178' }
}

/** Marks <body> while the sim is open: its portalled menus are styled from it (a body:has() rule re-ran on every hover). */
function useSimBodyClass() {
  useEffect(() => {
    document.body.classList.add('sim-page')
    return () => document.body.classList.remove('sim-page')
  }, [])
}

export function SimPage() {
  useFitToWidth(SIM_DESIGN_WIDTH)
  useSimBodyClass()
  const sim = useSim()
  const names = useJson<string[]>(`/api/engine/characters/${sim.character}/rows`)
  const characters = useJson<SimCharacter[]>('/api/engine/characters')
  const look = useCharacterLook(characters.state === 'ready' ? characters.data : null, sim.character)

  return (
    <div className="container sim-editor">
      <div className="page-header">
        <h1 className="page-title">Damage Simulator</h1>
        <span className="sim-status">{sim.result.state === 'running' ? 'Running…' : ''}</span>
      </div>
      <LoadGate loaded={characters}>
        {(list) => (
          <RunBar
            characters={list}
            character={sim.character}
            fps={sim.fps}
            onCharacter={sim.setCharacter}
            onFps={sim.setFps}
          />
        )}
      </LoadGate>
      <LoadGate loaded={names}>
        {(list) => (
          <RotationTable
            rows={sim.rows}
            names={list}
            timeline={sim.timeline}
            character={look}
            onChange={sim.setRows}
          />
        )}
      </LoadGate>
      {sim.result.state === 'error' && <EmptyNote>The run failed: {sim.result.message}</EmptyNote>}
      {sim.timeline !== null && <SimDock timeline={sim.timeline} character={look} />}
    </div>
  )
}
