import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { EchoSet } from '@/lib/echo/echoSet'
import { costTag, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { EchoLink } from '@/lib/sim/simBuild'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { EchoPanel } from './EchoPanel'
import { EchoPicker } from './EchoPicker'
import { EchoRow } from './EchoRow'
import { copyEchoes, pasteEchoes } from './echoClipboard'
import type { Popup } from './teamPopup'
import { ChoiceList } from '@/ui'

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
  /** the character's stored sets, the one its echoes are tied to (none: its own), and tying them */
  stored: StoredEchoSet[]
  link: EchoLink | null
  onLoad: (set: StoredEchoSet) => void
  onSave: () => void
  onReset: () => void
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
        loaded={echo.stored.find((one) => one.id === echo.link?.id)?.name ?? null}
        count={echo.stored.length}
        loading={popup === 'load'}
        onSave={echo.onSave}
        onLoad={() => onPopup(popup === 'load' ? null : 'load')}
        onReset={echo.link === null ? null : echo.onReset}
      />
      {echo.open && (
        <EchoPanel
          set={echo.set}
          options={echo.options}
          color={color}
          main={{ name, icon, picking, onPicking: () => onPopup(picking ? null : 'echo') }}
          onChange={(set) => echo.onEchoes(set, mainAfter(echo, set))}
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
  const fits = fitting(echo, first)
  return echo.echoes.filter((one) => fits.has(one.id) || one.id === echo.main)
}

/** The echoes of a first echo's cost in its sonata. */
function fitting(echo: EchoGear, first: { cost: number; sonata: number }): Set<number> {
  return new Set(
    echo.options.echoes
      .filter((one) => one.cost === first.cost && one.sonatas.includes(first.sonata))
      .map((one) => one.id),
  )
}

/**
 * The main echo after the five echoes changed: kept while it still is of the first echo's cost and sonata; else the
 * first echo on offer that is (Anton: pick the set's echo), none when the set has no such echo to offer.
 */
function mainAfter(echo: EchoGear, set: EchoSet | null): number | null {
  const first = set?.[0] ?? null
  if (first === null || echo.main === null) {
    return echo.main
  }
  const fits = fitting(echo, first)
  return fits.has(echo.main)
    ? echo.main
    : (echo.echoes.find((one) => one.enabled && fits.has(one.id))?.id ?? null)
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

/** Load's list under the card: the character's stored sets, each with its cost layout; picking one ties the echoes to it. */
export function LoadPopup({ echo, open, onClose }: { echo: EchoGear; open: boolean; onClose: () => void }) {
  if (!open) {
    return null
  }
  const items = echo.stored.map((set) => ({ id: set.id, label: set.name, meta: costTag(set.slots) }))
  return (
    <ChoiceList
      title="Echo sets"
      items={items}
      current={echo.link?.id ?? null}
      onPick={(id) => {
        const set = echo.stored.find((one) => one.id === id)
        if (set !== undefined) {
          echo.onLoad(set)
        }
        onClose()
      }}
      onClose={onClose}
    />
  )
}
