import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { EchoSet } from '@/lib/echo/echoSet'
import type { StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { GenRule } from '@/lib/sim/generateEchoes'
import type { EchoLink } from '@/lib/sim/simBuild'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { EchoPanel } from './EchoPanel'
import { EchoPicker } from './EchoPicker'
import { EchoRow } from './EchoRow'
import type { Popup } from './teamPopup'
import { copyEchoes, LoadEchoSetDialog, pasteEchoes, SaveEchoSetDialog } from '@/ui'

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
  /** false: it failed (and said why) */
  onSave: (name: string, notes: string | null) => Promise<boolean>
  onReset: () => void
  /** the stored sets asked for again: another page may have changed them since this one loaded */
  onRefresh: () => Promise<void>
  /** v1's Generate Avg / High: why they are off (null: on), and generating (false: it failed, and said why) */
  generateOff: string | null
  onGenerate: (rule: GenRule) => Promise<boolean>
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
        // the main echo's picker belongs to the five echoes: it goes with them
        onToggle={() => {
          if (echo.open && picking) {
            onPopup(null)
          }
          echo.onOpen()
        }}
        onCopy={() => void copyEchoes(echo.set, echo.main)}
        onPaste={() => void pasteEchoes(echo.options, echo.onEchoes)}
        loaded={echo.stored.find((one) => one.id === echo.link?.id)?.name ?? null}
        count={echo.stored.length}
        loading={popup === 'load'}
        onSave={() => onPopup(popup === 'save' ? null : 'save')}
        // the dialog opens at once on the sets already here; the fresh ones replace them when they arrive
        onLoad={() => {
          if (popup === 'load') {
            onPopup(null)
            return
          }
          void echo.onRefresh()
          onPopup('load')
        }}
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

/** v1's Load Echo Set dialog: the character's stored sets, one picked and applied, which ties the echoes to it. */
export function LoadPopup({ echo, open, onClose }: { echo: EchoGear; open: boolean; onClose: () => void }) {
  return open ? (
    <LoadEchoSetDialog
      sets={echo.stored}
      options={echo.options}
      loadedId={echo.link?.id ?? null}
      onApply={echo.onLoad}
      generateOff={echo.generateOff}
      onGenerate={echo.onGenerate}
      onClose={onClose}
    />
  ) : null
}

/** v1's Save Echo Set dialog: a name and notes; into the loaded set (its name and notes to start), or a new one. */
export function SavePopup({ echo, open, onClose }: { echo: EchoGear; open: boolean; onClose: () => void }) {
  const loaded = echo.stored.find((one) => one.id === echo.link?.id)
  return open ? (
    <SaveEchoSetDialog
      name={loaded?.name ?? ''}
      notes={loaded?.notes ?? ''}
      onSave={echo.onSave}
      onClose={onClose}
    />
  ) : null
}
