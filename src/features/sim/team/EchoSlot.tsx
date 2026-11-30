import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { EchoSet } from '@/lib/echo/echoSet'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { EchoPanel } from './EchoPanel'
import { EchoPicker } from './EchoPicker'
import { EchoRow } from './EchoRow'
import { copyEchoes, pasteEchoes } from './echoClipboard'
import type { Popup } from './teamPopup'

/**
 * Every imported echo, the member's main one (none: null) and its five echoes, setting them (`onEchoes`: both, a pasted
 * set brings its main echo), the editor's choices, and whether its echoes are open.
 */
export type EchoGear = {
  echoes: SimEcho[]
  main: number | null
  onMain: (id: number | null) => void
  set: EchoSet | null
  options: EchoOptions
  onEchoes: (set: EchoSet | null, main: number | null) => void
  open: boolean
  onOpen: () => void
}

type SectionProps = {
  echo: EchoGear
  color: string
  popup: Popup | null
  onPopup: (popup: Popup | null) => void
}

/** The echo row and, while open, the five echoes under it: the first one's name is the main echo and opens its picker. */
export function EchoSection({ echo, color, popup, onPopup }: SectionProps) {
  const name = echo.echoes.find((one) => one.id === echo.main)?.name ?? null
  const icon = echo.options.echoes.find((one) => one.id === echo.main)?.headIcon ?? null
  const picking = popup === 'echo'
  return (
    <>
      <EchoRow
        open={echo.open}
        onToggle={echo.onOpen}
        onCopy={() => void copyEchoes(echo.set, echo.main)}
        onPaste={() => void pasteEchoes(echo.options, echo.onEchoes)}
      />
      {echo.open && (
        <EchoPanel
          set={echo.set}
          options={echo.options}
          color={color}
          main={{ name, icon, picking, onPicking: () => onPopup(picking ? null : 'echo') }}
          onChange={(set) => echo.onEchoes(set, echo.main)}
        />
      )}
    </>
  )
}

type PopupProps = { echo: EchoGear; color: string; open: boolean; onClose: () => void }

/**
 * The echoes the main echo can be: with the first echo set, the ones of its cost in its sonata (the 4-costs of Freezing
 * Frost); with it still empty, every echo (picking one sets the first echo to its cost and sonata).
 */
function mainEchoes(echo: EchoGear): EchoGear['echoes'] {
  const first = echo.set?.[0] ?? null
  if (first === null) {
    return echo.echoes
  }
  const fits = new Set(
    echo.options.echoes
      .filter((one) => one.cost === first.cost && one.sonatas.includes(first.sonata))
      .map((one) => one.id),
  )
  return echo.echoes.filter((one) => fits.has(one.id) || one.id === echo.main)
}

/** The main echo picker, under the card while open. */
export function EchoPopup({ echo, color, open, onClose }: PopupProps) {
  if (!open) {
    return null
  }
  return (
    <EchoPicker
      echoes={mainEchoes(echo)}
      current={echo.main}
      color={color}
      onPick={(id) => {
        echo.onMain(id)
        onClose()
      }}
      onClose={onClose}
    />
  )
}
