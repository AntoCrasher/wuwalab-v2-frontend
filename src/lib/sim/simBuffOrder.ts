import type { ActiveBuff } from './simBuffNames'

/** How a buffs list is ordered: the character's own page, the team's, the enemy's. */
export type BuffOrder = 'self' | 'team' | 'enemy'

const SOURCES = ['Kit', 'Inherent', 'Sequence', 'Weapon', 'Echo']
const COOLDOWN = 'cooldown'
const LAST = 99

function sourceRank(buff: ActiveBuff): number {
  const at = buff.source === null ? -1 : SOURCES.indexOf(buff.source)
  return at < 0 ? SOURCES.length : at
}

/** `S3: ...` sorts by its node; anything else by its id. */
function nodeRank(buff: ActiveBuff): number {
  const node = /^S(\d)\b/.exec(buff.name ?? '')
  return node === null ? LAST : Number(node[1])
}

/** Self: its own buffs by source, then the ones a teammate gave, then cooldown rows, then unnamed ones. */
function selfGroup(buff: ActiveBuff): number {
  if (buff.name === null) {
    return 3
  }
  if (buff.category === COOLDOWN) {
    return 2
  }
  return buff.by === buff.character ? 0 : 1
}

/** A lower RES or DEF comes before amplification and vulnerability. */
function enemyKind(buff: ActiveBuff): number {
  return /\b(RES|DEF) -/.test(buff.effect) ? 0 : 1
}

/**
 * The buffs in a fixed order that never depends on time left or stacks, so rows keep their place while the frame
 * moves; `team`: the team's ids in slot order.
 */
export function sortBuffs(buffs: ActiveBuff[], order: BuffOrder, team: number[]): ActiveBuff[] {
  const giver = (buff: ActiveBuff) => {
    const at = team.indexOf(buff.by)
    return at < 0 ? LAST : at
  }
  const key = (buff: ActiveBuff): number[] => {
    const own = [sourceRank(buff), nodeRank(buff), Number(buff.id)]
    if (order === 'self') {
      const group = selfGroup(buff)
      return [group, group === 1 ? giver(buff) : 0, ...own]
    }
    return order === 'team' ? [giver(buff), ...own] : [giver(buff), enemyKind(buff), ...own]
  }
  const compare = (a: number[], b: number[]) =>
    a.map((value, at) => value - (b[at] ?? 0)).find((d) => d !== 0) ?? 0
  return buffs
    .map((buff) => ({ buff, key: key(buff) }))
    .toSorted((a, b) => compare(a.key, b.key))
    .map((one) => one.buff)
}
