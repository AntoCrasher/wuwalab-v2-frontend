import { decodeAbility, type RowAbility } from '@/lib/sim/rowNames'

export type SearchMode = 'adjacent' | 'ordered'

/** A step as `/api/admin/lookup/rows` takes it. */
export type SearchStep = {
  character: number | null
  kind: 'ability' | 'echo'
  abilities: RowAbility[]
  missing: boolean
  echo: number | null
  cancel: string
}

export type HitStep = {
  row: number
  character: number
  ability: RowAbility | null
  name: string
  cancel: string | null
  variant: string | null
  cancelFrame: number | null
  /** its ability is gone, or no longer its character's */
  missing: boolean
}

/** A match: the first step's row number and every step's row. */
export type Hit = { row: number; steps: HitStep[] }

export type LookupMatch = { id: number; current: Hit[]; published: Hit[] | null }

export const ANY = 'any'
export const MISSING = 'missing'

/** A step as its dropdowns hold it: '' where nothing is picked yet; `picks`: any, missing, or the abilities or echo. */
export type DraftStep = {
  key: number
  character: string
  kind: 'ability' | 'echo'
  picks: string[]
  cancel: string
}

export const isComplete = (step: DraftStep): boolean => step.character !== '' && step.picks.length > 0

const blank = (key: number): DraftStep => ({ key, character: '', kind: 'ability', picks: [], cancel: ANY })

/** Always one untouched step at the end, as the sim always offers the next row. */
export function withBlank(steps: DraftStep[]): DraftStep[] {
  const filled = steps.filter((step) => step.character !== '')
  return [...filled, blank(Math.max(0, ...steps.map((step) => step.key)) + 1)]
}

export function toStep(step: DraftStep): SearchStep {
  const named = step.picks.filter((one) => one !== ANY && one !== MISSING)
  const ability = step.kind === 'ability'
  return {
    character: step.character === ANY ? null : Number(step.character),
    kind: step.kind,
    abilities: ability ? named.flatMap((one) => decodeAbility(one) ?? []) : [],
    missing: ability && step.picks.includes(MISSING),
    echo: ability || named[0] === undefined ? null : Number(named[0]),
    cancel: step.cancel,
  }
}

/** The finished steps as the address keeps them: `character,kind,picks,cancel` each, `;` between. */
export const encodeSteps = (steps: DraftStep[]): string =>
  steps
    .filter(isComplete)
    .map((step) => [step.character, step.kind, step.picks.join('|'), step.cancel].join(','))
    .join(';')

/** The steps of an address; one naming a character that is not there is left out. */
export function decodeSteps(text: string, known: (character: number) => boolean): DraftStep[] {
  return text.split(';').flatMap((part, at) => {
    const [character = '', kind, picks = '', cancel = ANY] = part.split(',')
    const there = character === ANY || known(Number(character))
    if (!there || character === '' || picks === '') {
      return []
    }
    return [
      { key: at + 1, character, kind: kind === 'echo' ? 'echo' : 'ability', picks: picks.split('|'), cancel },
    ]
  })
}

/** Any and Missing stand alone; picking an ability takes them off. */
export function pickAbilities(before: string[], after: string[]): string[] {
  const added = after.find((one) => !before.includes(one))
  return added === ANY || added === MISSING ? [added] : after.filter((one) => one !== ANY && one !== MISSING)
}

/** The same rows matched in both copies. */
export const sameRows = (a: Hit[], b: Hit[]): boolean =>
  a.length === b.length && a.every((hit, at) => hit.row === b[at]?.row)

/** Hits whose steps read the same, as one with every row number. */
export function groupHits(hits: Hit[]): { rows: number[]; hit: Hit }[] {
  const groups = new Map<string, { rows: number[]; hit: Hit }>()
  for (const hit of hits) {
    const key = JSON.stringify(hit.steps.map((step) => ({ ...step, row: 0 })))
    const group = groups.get(key)
    if (group === undefined) {
      groups.set(key, { rows: [hit.row], hit })
    } else {
      group.rows.push(hit.row)
    }
  }
  return [...groups.values()]
}
