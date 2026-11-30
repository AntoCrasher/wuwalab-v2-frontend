import type { CSSProperties } from 'react'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { EMPTY_SET, newSlot, type EchoSet, type EchoSlot } from '@/lib/echo/echoSet'
import { EchoCard, type MainEcho } from './EchoCard'
import './echoSet.css'

type Props = {
  /** none: no echoes yet, five empty slots */
  set: EchoSet | null
  options: EchoOptions
  /** the first card's name (the main echo) */
  main: MainEcho
  /** the character's color, on the line under each card's header */
  color: string
  onChange: (set: EchoSet) => void
  /** each echo gets an x that empties it (the Echo Sets page, as v1) */
  clearable?: boolean
}

/**
 * v1's echo panel: a character's five echoes in a row, the first one the main echo (echo-builds.md 6). The same
 * editor draws an echo set in the sim and on the Echo Sets page. What it offers keeps the rules: costs summing to at
 * most 12, a sonata only where it has room at that cost, a substat once per echo.
 */
export function EchoSetEditor({ set, options, main, color, onChange, clearable = false }: Props) {
  const current = set ?? EMPTY_SET
  const put = (index: number, slot: EchoSlot | null) =>
    onChange(current.map((one, at) => (at === index ? slot : one)))
  const cost = (index: number, value: number) => {
    const slot = current[index] ?? null
    const fresh = newSlot(current, options, value, index)
    // a cost keeps the echo's substats, and its sonata where the new cost has room for it
    put(
      index,
      slot === null
        ? fresh
        : {
            ...fresh,
            sonata: fresh.sonata === slot.sonata ? slot.sonata : fresh.sonata,
            substats: slot.substats,
          },
    )
  }
  return (
    <div className="echo-boxes" style={{ '--char-color': color } as CSSProperties}>
      {current.map((_, index) => (
        <EchoCard
          key={index}
          set={current}
          index={index}
          options={options}
          main={index === 0 ? main : null}
          clearable={clearable}
          onSlot={(slot) => put(index, slot)}
          onCost={(value) => cost(index, value)}
        />
      ))}
    </div>
  )
}
