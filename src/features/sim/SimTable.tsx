import { useMemo } from 'react'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { withEnergyNotes } from './energyNotes'
import { HitDetailsProvider } from './hits/HitDetailsProvider'
import type { Member } from './simTeam'
import { AvgCritContext } from './table/avgCrit'
import { CellHoverProvider } from './table/CellHoverProvider'
import { RotationTable } from './table/RotationTable'
import { RowOptionsContext } from './table/rowOptions'
import type { useSim } from './useSim'

type Props = { sim: ReturnType<typeof useSim>; team: Member[]; options: EchoOptions }

/** The rotation table, its skill lists asking the engine what each row can take there (`rowOptions`). */
export function SimTable({ sim, team, options }: Props) {
  const { timeline, builds } = sim
  const noted = useMemo(
    () => withEnergyNotes(timeline, team, builds, options),
    [timeline, team, builds, options],
  )
  return (
    <RowOptionsContext.Provider value={sim.askOptions}>
      <AvgCritContext.Provider value={sim.avgCrit}>
        <HitDetailsProvider timeline={timeline} team={team}>
          <CellHoverProvider>
            <RotationTable
              rows={sim.rows}
              loop={sim.loop}
              team={team}
              timeline={noted}
              onChange={sim.setRows}
              onUndo={sim.undo}
              onRedo={sim.redo}
            />
          </CellHoverProvider>
        </HitDetailsProvider>
      </AvgCritContext.Provider>
    </RowOptionsContext.Provider>
  )
}
