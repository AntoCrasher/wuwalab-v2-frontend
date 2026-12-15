import type { LookupMember, LookupRow } from '../lookupTypes'

/** The loadout conditions, '' for any: a rotation matches when one member meets every one of them. */
export const CONDITIONS = ['member', 'weapon', 'rank', 'echo', 'sonata', 'sequence', 'mode'] as const
export type Condition = (typeof CONDITIONS)[number]
export type LoadoutFilter = Record<Condition, string> & { uncast: boolean }

export const NO_FILTER: LoadoutFilter = {
  member: '',
  weapon: '',
  rank: '',
  echo: '',
  sonata: '',
  sequence: '',
  mode: '',
  uncast: false,
}

const isCondition = (key: string): key is Condition => (CONDITIONS as readonly string[]).includes(key)

/** In the address as one value (`?where=member:1506;rank:5;uncast:1`), only what is set. */
export const encodeFilter = (filter: LoadoutFilter): string =>
  [
    ...CONDITIONS.filter((key) => filter[key] !== '').map((key) => `${key}:${filter[key]}`),
    ...(filter.uncast ? ['uncast:1'] : []),
  ].join(';')

export function decodeFilter(text: string): LoadoutFilter {
  const filter = { ...NO_FILTER }
  for (const part of text.split(';')) {
    const [key = '', value = ''] = part.split(':')
    if (isCondition(key)) {
      filter[key] = value
    }
    filter.uncast ||= key === 'uncast' && value === '1'
  }
  return filter
}

/** What a member has for a condition, as the filter's values; a sequence is met by every lower one too. */
export function valuesOf(member: LookupMember, key: Condition): string[] {
  switch (key) {
    case 'member':
      return [String(member.character)]
    case 'weapon':
      return member.weapon === null ? [] : [String(member.weapon.id)]
    case 'rank':
      return member.weapon === null ? [] : [String(member.weapon.refinement)]
    case 'echo':
      return member.echo === null ? [] : [String(member.echo)]
    case 'sonata':
      return member.sonatas.map((one) => String(one.id))
    case 'sequence':
      return Array.from({ length: member.sequence + 1 }, (_, at) => String(at))
    case 'mode':
      return [`${member.character}-${member.mode}`]
  }
}

export const isFiltering = (filter: LoadoutFilter): boolean => encodeFilter(filter) !== ''

const isUncast = (member: LookupMember) => member.echo !== null && member.echoCasts === 0

export const memberMatches = (member: LookupMember, filter: LoadoutFilter): boolean =>
  CONDITIONS.every((key) => filter[key] === '' || valuesOf(member, key).includes(filter[key])) &&
  (!filter.uncast || isUncast(member))

/** How many members have each value, the most common first. */
export function countValues(rows: LookupRow[], key: Condition): [string, number][] {
  const counts = new Map<string, number>()
  for (const value of rows.flatMap((row) => row.members.flatMap((member) => valuesOf(member, key)))) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1])
}
