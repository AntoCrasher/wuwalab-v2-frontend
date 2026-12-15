import type { Cast } from '../shared/cast'
import { characterOf } from '../shared/cast'
import type { KitLists } from '../useKitLists'
import type { Condition } from './loadoutFilter'

const gone = (kind: string, id: number) => `${kind} ${id}`

export const weaponName = (lists: KitLists, id: number) => lists.weapons.get(id)?.name ?? gone('Weapon', id)
export const echoName = (lists: KitLists, id: number) => lists.echoes.get(id)?.name ?? gone('Echo', id)
export const sonataName = (lists: KitLists, id: number) => lists.sonatas.get(id)?.name ?? gone('Sonata', id)

/** A member's Resonance Mode; null: the character has none. */
export function modeName(lists: KitLists, character: number, mode: number): string | null {
  return lists.characters.get(character)?.modes.find((one) => one.index === mode)?.name ?? null
}

/** What a condition's value is called in its dropdown; null: nothing to offer (the mode of a character without any). */
export function valueName(lists: KitLists, cast: Cast, key: Condition, value: string): string | null {
  switch (key) {
    case 'member':
      return characterOf(cast, Number(value)).railName
    case 'weapon':
      return weaponName(lists, Number(value))
    case 'rank':
      return `R${value}`
    case 'echo':
      return echoName(lists, Number(value))
    case 'sonata':
      return sonataName(lists, Number(value))
    case 'sequence':
      return `S${value}+`
    case 'mode': {
      const [character = '', mode = ''] = value.split('-')
      const name = modeName(lists, Number(character), Number(mode))
      return name === null ? null : `${characterOf(cast, Number(character)).railName}: ${name}`
    }
  }
}
