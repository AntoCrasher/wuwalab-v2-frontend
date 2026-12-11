import { useCallback, type CSSProperties, type ReactNode, type RefObject } from 'react'
import type { WeaponChoice } from '@/lib/sim/simBuild'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import { CharacterIcon } from '@/ui'
import type { Member } from '../simTeam'
import { EchoPopup, EchoSection, LoadPopup, SavePopup, type EchoGear } from './EchoSlot'
import { ModeTag } from './ModeTag'
import { SequenceStrip } from './SequenceStrip'
import { useSequenceList } from './useSequenceList'
import { WeaponPicker } from './WeaponPicker'
import type { Popup } from './teamPopup'
import { WeaponRow } from './WeaponRow'

/** The member's weapons, its signature, the one it holds (the picked one, else its default) and its Resonance Mode. */
export type Gear = {
  weapons: SimWeapon[]
  signature: number | null
  choice: WeaponChoice
  onChoice: (choice: WeaponChoice) => void
  /** its Resonance Mode (1 or 2) and setting it */
  mode: number
  onMode: (mode: number) => void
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
  echo: EchoGear
}

type Lists = ReturnType<typeof useSequenceList>

type TopProps = Pick<Props, 'member' | 'sequence' | 'popup' | 'onPopup' | 'gear'> & {
  list: Lists
  ranks: Lists
}

/** The card's top: the portrait, then the name with its sequence chip over the weapon with its rank. */
function SlotTop({ member, sequence, popup, onPopup, gear, list, ranks }: TopProps) {
  const picking = popup === 'weapon'
  const weapon = gear.weapons.find((one) => one.id === gear.choice.id) ?? null
  return (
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
 * rank (opens R1-R5), and the echo row (opens the five echoes). Of the echoes only the main one is modeled.
 */
export function TeamSlot({ member, sequence, popup, onPopup, picker, onSequence, gear, echo }: Props) {
  const list = useSequenceList(
    popup === 'sequence',
    useCallback((open) => onPopup(open ? 'sequence' : null), [onPopup]),
  )
  const ranks = useSequenceList(
    popup === 'rank',
    useCallback((open) => onPopup(open ? 'rank' : null), [onPopup]),
  )
  const picked = useCallback(() => onPopup(null), [onPopup])
  return (
    <div className="team-slot-wrap">
      <div
        className={echo.open ? 'team-slot is-echo-open' : 'team-slot'}
        style={{ '--char-color': member.color } as CSSProperties}
      >
        <ModeTag modes={member.modes} mode={gear.mode} onMode={gear.onMode} />
        <SlotTop
          member={member}
          sequence={sequence}
          popup={popup}
          onPopup={onPopup}
          gear={gear}
          list={list}
          ranks={ranks}
        />
        <EchoSection echo={echo} color={member.color} popup={popup} onPopup={onPopup} />
      </div>
      <SequencePopup member={member} sequence={sequence} list={list} onSequence={onSequence} />
      <GearPopups member={member} gear={gear} picking={popup === 'weapon'} onPicked={picked} ranks={ranks} />
      <EchoPopup echo={echo} color={member.color} open={popup === 'echo'} onClose={picked} />
      <LoadPopup echo={echo} open={popup === 'load'} onClose={picked} />
      <SavePopup echo={echo} open={popup === 'save'} onClose={picked} />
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
