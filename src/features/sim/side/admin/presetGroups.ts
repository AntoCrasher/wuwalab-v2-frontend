import { useMemo } from 'react'
import type { EchoOption } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimCharacter } from '@/lib/sim/simTypes'
import { useJson, useTerms } from '@/ui'
import { rosterOf, type Member } from '../../simTeam'
import type { RowPreset } from './presetStore'

/** why a preset cannot be pasted: a character not on the team, or a member wearing another main echo */
export type Need = { key: string; text: string }

export type Fit = {
  team: Member[]
  people: Member[]
  builds: Map<number, CharacterBuild>
  echoes: EchoOption[]
}

/** What keeps the preset from pasting: its characters off the team, and the members whose main echo plays another skill than its echo rows are of (the sonata is no matter). */
export function needsOf(preset: RowPreset, { team, people, builds, echoes }: Fit): Need[] {
  const skillOf = (id: number | null) => echoes.find((one) => one.id === id)?.skill ?? id
  const away = preset.characters
    .filter((id) => !team.some((member) => member.id === id))
    .map((id) => people.find((one) => one.id === id)?.short ?? `Character ${id}`)
  const missing = away.length === 0 ? [] : [{ key: 'team', text: `Not on the team: ${away.join(', ')}` }]
  const worn = team.flatMap((member) => {
    const echo = preset.echoes[String(member.id)]
    if (echo === undefined || skillOf(echo) === skillOf(builds.get(member.id)?.echo ?? null)) {
      return []
    }
    const name = echoes.find((one) => one.id === echo)?.name ?? `echo ${echo}`
    return [{ key: String(member.id), text: `${member.short} needs ${name} as main echo` }]
  })
  return [...missing, ...worn]
}

/** Every imported character in the roster's order, the team's members as the page has them (their echo rows). */
export function usePeople(team: Member[]): Member[] {
  const characters = useJson<SimCharacter[]>('/api/engine/characters')
  const { lists } = useTerms()
  return useMemo(() => {
    const roster = characters.state === 'ready' ? rosterOf(characters.data, lists) : team
    return roster.map((one) => team.find((member) => member.id === one.id) ?? one)
  }, [characters, lists, team])
}

export type Listed = { preset: RowPreset; needs: Need[] }
export type Group = { key: string; members: Member[]; listed: Listed[] }

/** The presets by the characters their rows play, the groups in the roster's order (one character before a pair). */
export function groupsOf(listed: Listed[], people: Member[]): Group[] {
  const rank = (id: number) => people.findIndex((one) => one.id === id)
  const groups = new Map<string, Group>()
  for (const one of listed) {
    const ids = [...one.preset.characters].sort((a, b) => rank(a) - rank(b))
    const key = ids.join(',')
    const group = groups.get(key) ?? {
      key,
      members: ids.flatMap((id) => people.find((p) => p.id === id) ?? []),
      listed: [],
    }
    group.listed.push(one)
    groups.set(key, group)
  }
  const order = (group: Group) => group.key.split(',').map((id) => rank(Number(id)))
  return [...groups.values()].sort((a, b) => {
    const [x, y] = [order(a), order(b)]
    const at = x.findIndex((value, index) => value !== y[index])
    return at === -1 ? x.length - y.length : (x[at] ?? -1) - (y[at] ?? -1)
  })
}

/** Whether the preset answers the search: every typed word is in its name or in one of its characters' names. */
export function matches(preset: RowPreset, people: Member[], query: string): boolean {
  const names = preset.characters.flatMap((id) => {
    const member = people.find((one) => one.id === id)
    return member === undefined ? [] : [member.short, member.label]
  })
  const text = [preset.name, ...names].join(' ').toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}
