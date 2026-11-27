import { useCallback, type CSSProperties, type ReactNode, type RefObject } from 'react'
import type { WeaponChoice } from '@/lib/sim/simBuild'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import { Button, CharacterIcon } from '@/ui'
import type { Member } from '../simTeam'
import { SequenceStrip } from './SequenceStrip'
import { useSequenceList } from './useSequenceList'
import { WeaponPicker } from './WeaponPicker'
import type { Popup } from './teamPopup'
import { WeaponRow } from './WeaponRow'

/** The weapons the member can hold, its signature, the one it holds (the picked one, else its default), and setting it. */
export type Gear = {
  weapons: SimWeapon[]
  signature: number | null
  choice: WeaponChoice
  onChoice: (choice: WeaponChoice) => void
}

type Props = {
  member: Member
  sequence: number
  /** which of the card's popups is open (none: null); opening one closes the rest, on every card */
  popup: Popup | null
  onPopup: (popup: Popup | null) => void
  picker: ReactNode
  /** its S chip opens the sequence strip under the card */
  onSequence: (sequence: number) => void
  gear: Gear
}

/** v1's echo row: the set loaded on the character, and its save / load / reset (echoes are not modeled yet). */
function EchoRow() {
  return (
    <div className="team-slot-echo-toggle">
      <span>Echo</span>
      <span className="echo-chevron" aria-hidden="true">
        ▾
      </span>
      <span className="echo-loaded-name">None</span>
      <span className="echo-slot-actions">
        <Button label="Save" variant="ghost" size="sm" isDisabled />
        <Button label="Load" variant="ghost" size="sm" isDisabled />
        <Button label="↺" variant="ghost" size="sm" className="build-reset-btn" isDisabled />
      </span>
    </div>
  )
}

type InfoProps = {
  label: string
  sequence: number
  open: boolean
  onOpen: () => void
  strip: boolean
  onStrip: () => void
  chipRef: RefObject<HTMLButtonElement | null>
  weaponRow: ReactNode
}

/** The name (opens the picker) with the sequence chip (opens the strip), then the weapon with its rank. */
function CharInfo({ label, sequence, open, onOpen, strip, onStrip, chipRef, weaponRow }: InfoProps) {
  return (
    <div className="team-char-info">
      <div className="team-char-row">
        <button
          type="button"
          className="team-char-btn"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={onOpen}
        >
          <span className="team-char-btn-name">{label}</span>
        </button>
        <button
          type="button"
          ref={chipRef}
          className="team-seq-chip"
          aria-haspopup="listbox"
          aria-expanded={strip}
          onClick={onStrip}
        >
          S{sequence}
        </button>
      </div>
      {weaponRow}
    </div>
  )
}

type SequenceProps = {
  member: Member
  sequence: number
  list: ReturnType<typeof useSequenceList>
  onSequence: (sequence: number) => void
}

/** The S0-S6 list beside the S chip, while open. */
function SequencePopup({ member, sequence, list, onSequence }: SequenceProps) {
  if (list.anchor === null) {
    return null
  }
  return (
    <SequenceStrip
      color={member.color}
      label={member.label}
      sequence={sequence}
      anchor={list.anchor}
      onPick={(next) => {
        onSequence(next)
        list.close()
      }}
      onClose={list.close}
    />
  )
}

type PopupProps = {
  member: Member
  gear: Gear
  picking: boolean
  onPicked: () => void
  ranks: ReturnType<typeof useSequenceList>
}

/** The weapon picker and the rank list, under the card while open. */
function GearPopups({ member, gear, picking, onPicked, ranks }: PopupProps) {
  const { choice } = gear
  const pick = (id: number) => {
    gear.onChoice({ id, level: choice.level, rank: choice.id === id ? choice.rank : 1 })
    onPicked()
  }
  return (
    <>
      {picking && (
        <WeaponPicker
          weapons={gear.weapons}
          current={choice.id}
          signature={gear.signature}
          color={member.color}
          onPick={pick}
          onClose={onPicked}
        />
      )}
      {ranks.anchor !== null && (
        <SequenceStrip
          kind="rank"
          color={member.color}
          label={member.label}
          sequence={choice.rank}
          anchor={ranks.anchor}
          onPick={(rank) => {
            gear.onChoice({ ...choice, rank })
            ranks.close()
          }}
          onClose={ranks.close}
        />
      )}
    </>
  )
}

/**
 * v1's filled team slot (team_picker.css): the character's color on the top edge, its portrait, its name in caps
 * (opens the picker) with the sequence chip (opens the sequence strip), the weapon (opens the weapon picker) with its
 * rank (opens R1-R5), and the echo row. Echoes are a placeholder until they are modeled.
 */
export function TeamSlot({ member, sequence, popup, onPopup, picker, onSequence, gear }: Props) {
  const list = useSequenceList(
    popup === 'sequence',
    useCallback((open) => onPopup(open ? 'sequence' : null), [onPopup]),
  )
  const ranks = useSequenceList(
    popup === 'rank',
    useCallback((open) => onPopup(open ? 'rank' : null), [onPopup]),
  )
  const picking = popup === 'weapon'
  const picked = useCallback(() => onPopup(null), [onPopup])
  const weapon = gear.weapons.find((one) => one.id === gear.choice.id) ?? null
  return (
    <div className="team-slot-wrap">
      <div className="team-slot" style={{ '--char-color': member.color } as CSSProperties}>
        <div className="team-slot-top">
          <div className="team-char-main">
            <span className="team-portrait">
              <CharacterIcon icon={member.icon} name={member.label} size={44} bare />
            </span>
            <CharInfo
              label={member.label}
              sequence={sequence}
              open={popup === 'character'}
              onOpen={() => onPopup(popup === 'character' ? null : 'character')}
              strip={list.anchor !== null}
              onStrip={list.toggle}
              chipRef={list.chip}
              weaponRow={
                <WeaponRow
                  weapon={weapon}
                  choice={gear.choice}
                  picking={picking}
                  onPicking={() => onPopup(picking ? null : 'weapon')}
                  ranking={ranks.anchor !== null}
                  onRanking={ranks.toggle}
                  rankRef={ranks.chip}
                />
              }
            />
          </div>
        </div>
        <EchoRow />
      </div>
      <SequencePopup member={member} sequence={sequence} list={list} onSequence={onSequence} />
      <GearPopups member={member} gear={gear} picking={picking} onPicked={picked} ranks={ranks} />
      {picker}
    </div>
  )
}

/** v1's empty slot: the whole card is the button, a well where the portrait would be. */
export function EmptySlot({
  slot,
  open,
  onOpen,
  picker,
}: {
  slot: number
  open: boolean
  onOpen: () => void
  picker: ReactNode
}) {
  return (
    <div className="team-slot-wrap">
      <div className="team-slot is-empty">
        <button
          type="button"
          className="team-slot-add"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={onOpen}
        >
          <span className="team-slot-add-well" aria-hidden="true">
            +
          </span>
          <span className="team-slot-add-text">
            <span className="team-slot-add-label">Add character</span>
            <span className="team-slot-add-sub">Team Slot {slot + 1}</span>
          </span>
        </button>
        <div className="team-slot-add-foot" aria-hidden="true" />
      </div>
      {picker}
    </div>
  )
}
