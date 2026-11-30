import { useState } from 'react'
import { findTerm } from '@/lib/terms'
import { useTerms } from '@/ui'
import { memberOf, type Member } from '../simTeam'
import { SlotPicker, type PickItem } from './SlotPicker'
import type { OpenPopup } from './teamPopup'
import type { EchoGear } from './EchoSlot'
import { EmptySlot, TeamSlot, type Gear } from './TeamSlot'
import './team.css'

type Props = {
  roster: Member[]
  slots: (number | null)[]
  /** each character's sequence, for its slot's chip */
  sequenceOf: (id: number) => number
  onSequence: (id: number, sequence: number) => void
  /** each member's weapons, the one it holds and setting it */
  gearOf: (member: Member) => Gear
  /** every echo, each member's main one and its five echoes, setting them, the editor's choices */
  echoOf: (member: Member) => Omit<EchoGear, 'open' | 'onOpen'>
  onChange: (slots: (number | null)[]) => void
}

/**
 * Each character as a slot's picker lists it: a teammate, or the other body of a teammate's Rover (one place), is named
 * by its slot and can't be picked again.
 */
function useItems(roster: Member[], slots: (number | null)[], slot: number): PickItem[] {
  const { lists } = useTerms()
  const positionOf = (id: number | null) => roster.find((one) => one.id === id)?.position ?? id
  return roster.map((member) => {
    const elsewhere = slots.findIndex(
      (id, at) => id !== null && positionOf(id) === member.position && at !== slot,
    )
    const element = findTerm(lists, 'element', member.element)?.name ?? ''
    const weapon = findTerm(lists, 'weapon_type', member.weaponType)?.name ?? ''
    return {
      member,
      meta: elsewhere >= 0 ? `In slot ${elsewhere + 1}` : `${element} · ${weapon}`,
      taken: elsewhere >= 0,
    }
  })
}

/** v1's team picker: three slots, each a character (at most one each) or an empty card that adds one. */
export function TeamPicker({ roster, slots, sequenceOf, onSequence, gearOf, echoOf, onChange }: Props) {
  const [open, setOpen] = useState<OpenPopup>(null)
  // as v1: one slot's echoes open at a time
  const [echoSlot, setEchoSlot] = useState<number | null>(null)
  const picking = open?.popup === 'character' ? open.slot : null
  const items = useItems(roster, slots, picking ?? -1)
  const set = (slot: number, id: number | null) => {
    onChange(slots.map((one, at) => (at === slot ? id : one)))
    setOpen(null)
  }

  return (
    <div className="team-picker-wrap">
      {slots.map((id, slot) => {
        const member = id === null ? undefined : memberOf(roster, id)
        const picker =
          picking === slot ? (
            <SlotPicker
              items={items}
              current={id}
              onPick={(next) => set(slot, next)}
              onRemove={id === null ? null : () => set(slot, null)}
              onClose={() => setOpen(null)}
            />
          ) : null
        const toggle = () => setOpen(picking === slot ? null : { slot, popup: 'character' })
        return member === undefined ? (
          <EmptySlot key={slot} slot={slot} open={picking === slot} onOpen={toggle} picker={picker} />
        ) : (
          <TeamSlot
            key={slot}
            member={member}
            sequence={sequenceOf(member.id)}
            onSequence={(sequence) => onSequence(member.id, sequence)}
            gear={gearOf(member)}
            echo={{
              ...echoOf(member),
              open: echoSlot === slot,
              onOpen: () => setEchoSlot(echoSlot === slot ? null : slot),
            }}
            popup={open?.slot === slot ? open.popup : null}
            onPopup={(popup) => setOpen(popup === null ? null : { slot, popup })}
            picker={picker}
          />
        )
      })}
    </div>
  )
}
