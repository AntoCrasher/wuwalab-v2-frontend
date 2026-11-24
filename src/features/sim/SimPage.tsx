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

/** Marks <body> while the sim is open: its portalled menus are styled from it (a body:has() rule re-ran on every hover). */
function useSimBodyClass() {
  useEffect(() => {
    document.body.classList.add('sim-page')
    return () => document.body.classList.remove('sim-page')
  }, [])
}

type Sim = ReturnType<typeof useSim>

/** Drawn once the character list is in, so the name and color are right from the first frame. */
function SimBody({ sim, character }: { sim: Sim; character: SimCharacter }) {
  const names = useJson<string[]>(`/api/engine/characters/${character.id}/rows`)
  const element = useTerm('element', character.element)
  const color = character.color ?? element?.color
  if (color === undefined) {
    throw new Error(`element ${character.element} has no color`)
  }
  const look = { label: character.label, color }

  return (
    <>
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
    </>
  )
}

export function SimPage() {
  useFitToWidth(SIM_DESIGN_WIDTH)
  useSimBodyClass()
  const sim = useSim()
  const characters = useJson<SimCharacter[]>('/api/engine/characters')

  return (
    <div className="container sim-editor">
      <div className="page-header">
        <h1 className="page-title">Damage Simulator</h1>
        <span className="sim-status">{sim.result.state === 'running' ? 'Running…' : ''}</span>
      </div>
      <LoadGate loaded={characters}>
        {(list) => {
          const character = list.find((one) => String(one.id) === sim.character)
          return (
            <>
              <RunBar
                characters={list}
                character={sim.character}
                fps={sim.fps}
                onCharacter={sim.setCharacter}
                onFps={sim.setFps}
              />
              {character === undefined ? (
                <EmptyNote>There is no character {sim.character}.</EmptyNote>
              ) : (
                <SimBody sim={sim} character={character} />
              )}
            </>
          )
        }}
      </LoadGate>
    </div>
  )
}
