import { useState } from 'react'
import { weaponColor, type SimWeapon } from '@/lib/sim/simWeapons'
import { statLine } from '@/lib/sim/statNames'
import {
  Badge,
  Button,
  CharacterIcon,
  Chip,
  ColorField,
  EditorCard,
  EditorSlot,
  EditorStat,
  GridCheck,
  GridText,
  HStack,
  RarityBadge,
  TermBadge,
  useTerms,
} from '@/ui'
import { PassiveStats } from './PassiveStats'
import { RankBuffs } from './RankBuffs'
import type { WeaponSave } from './useWeaponAdmin'

type Props = { weapon: SimWeapon; color: string; onSave: (body: WeaponSave) => void }

type ColorProps = {
  follows: boolean
  color: string
  onFollows: (follows: boolean) => void
  onColor: (color: string) => void
}

/** The weapon's color, or its weapon type's (Type color on: none stored). */
function WeaponColor({ follows, color, onFollows, onColor }: ColorProps) {
  return (
    <div className="edit-field">
      <span className="ce-label">Color</span>
      <span className="ce-color-row">
        <GridCheck label="Type color" value={follows} onChange={onFollows} />
        <span className="wl-mono-dim">Type color</span>
        {!follows && <ColorField label="Weapon color" value={color} onChange={onColor} />}
      </span>
    </div>
  )
}

/** v1's weapon tags (WeaponCard.tsx): its type, its rarity's stars, and limited when it is. */
function Tags({ weapon }: { weapon: SimWeapon }) {
  return (
    <>
      <EditorSlot kind="weapon">
        <TermBadge list="weapon_type" id={weapon.weaponType} />
      </EditorSlot>
      <EditorSlot kind="attr">
        <RarityBadge rarity={weapon.rarity} />
      </EditorSlot>
      {weapon.limited && <Badge variant="blue" label="limited" />}
    </>
  )
}

/** v1's summary row, as the character card's: the weapon's id, then its stat lines at level 90. */
function Summary({ weapon }: { weapon: SimWeapon }) {
  return (
    <div className="ce-summary">
      <EditorStat label="Id">{weapon.id}</EditorStat>
      {weapon.stats.map((stat) => {
        const [label, value] = statLine(stat.attribute, stat.value)
        return (
          <EditorStat key={stat.attribute} label={label}>
            {value}
          </EditorStat>
        )
      })}
    </div>
  )
}

/** A number in a description ("12%", "32", "12s"), highlighted as the game highlights its values. */
const NUMBER = /(\d+(?:\.\d+)?%?)/

/** The text with each number in its own highlighted span. */
function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(NUMBER).map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="wa-num">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** The passive at one rank: R1-R5 to pick, then its text with that rank's values. */
function RankText({ weapon }: { weapon: SimWeapon }) {
  const [rank, setRank] = useState(1)
  return (
    <div className="wa-rank">
      <HStack gap={1}>
        {weapon.rankTexts.map((_, index) => (
          <Chip
            key={index}
            label={`R${index + 1}`}
            tooltip={`The passive at rank ${index + 1}`}
            isOn={rank === index + 1}
            onToggle={() => setRank(index + 1)}
          />
        ))}
      </HStack>
      <p className="wa-rank-text">
        <Highlighted text={weapon.rankTexts[rank - 1] ?? ''} />
      </p>
      <RankBuffs ids={weapon.rankBuffs[rank - 1] ?? []} />
    </div>
  )
}

/**
 * A weapon in the admin: its stat lines at level 90, its passive's text at each rank, its color and release order,
 * and its passive's always-on stats.
 */
export function WeaponCard({ weapon, color, onSave }: Props) {
  const [passiveStats, setPassiveStats] = useState(weapon.passiveStats)
  const { lists } = useTerms()
  const [limited, setLimited] = useState(weapon.limited)
  const [follows, setFollows] = useState(weapon.color === null)
  const [own, setOwn] = useState(weapon.color ?? color)
  const [order, setOrder] = useState(weapon.sortIndex === null ? '' : String(weapon.sortIndex))
  const sortIndex = order.trim() === '' || !Number.isInteger(Number(order)) ? null : Number(order)
  return (
    <EditorCard
      color={weaponColor(weapon, color, lists)}
      name={weapon.name}
      icon={<CharacterIcon icon={weapon.icon} name={weapon.name} size={22} bare />}
      tags={<Tags weapon={weapon} />}
      count={weapon.passiveName}
    >
      <Summary weapon={weapon} />
      <RankText weapon={weapon} />
      <WeaponColor follows={follows} color={own} onFollows={setFollows} onColor={setOwn} />
      <div className="edit-field">
        <span className="ce-label">Release order</span>
        <span className="wa-order">
          <GridText label="Release order" placeholder="none" value={order} onChange={setOrder} />
          <span className="wl-mono-dim">higher is newer</span>
        </span>
      </div>
      <PassiveStats stats={passiveStats} placeholders={weapon.placeholders} onChange={setPassiveStats} />
      <div className="wa-actions">
        <HStack gap={2}>
          <Chip
            label="Limited"
            tooltip="A limited banner's weapon"
            isOn={limited}
            onToggle={() => setLimited(!limited)}
          />
          <Button
            variant="primary"
            size="sm"
            label="Save"
            onClick={() => onSave({ limited, color: follows ? null : own, sortIndex, passiveStats })}
          />
        </HStack>
      </div>
    </EditorCard>
  )
}
