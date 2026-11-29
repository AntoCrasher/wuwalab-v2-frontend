import type { SimEcho } from '@/lib/sim/simEchoes'
import { EchoPanel } from './EchoPanel'
import { EchoPicker } from './EchoPicker'
import { EchoRow } from './EchoRow'
import type { Popup } from './teamPopup'

/** Every imported echo, the member's main one (none: null), setting it, and whether its five echoes are open. */
export type EchoGear = {
  echoes: SimEcho[]
  main: number | null
  onMain: (id: number | null) => void
  open: boolean
  onOpen: () => void
}

type SectionProps = { echo: EchoGear; popup: Popup | null; onPopup: (popup: Popup | null) => void }

/** The echo row and, while open, the five echoes under it: the first one's name is the main echo and opens its picker. */
export function EchoSection({ echo, popup, onPopup }: SectionProps) {
  const name = echo.echoes.find((one) => one.id === echo.main)?.name ?? null
  const picking = popup === 'echo'
  return (
    <>
      <EchoRow open={echo.open} onToggle={echo.onOpen} />
      {echo.open && <EchoPanel main={{ name, picking, onPicking: () => onPopup(picking ? null : 'echo') }} />}
    </>
  )
}

type PopupProps = { echo: EchoGear; color: string; open: boolean; onClose: () => void }

/** The main echo picker, under the card while open. */
export function EchoPopup({ echo, color, open, onClose }: PopupProps) {
  if (!open) {
    return null
  }
  return (
    <EchoPicker
      echoes={echo.echoes}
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
