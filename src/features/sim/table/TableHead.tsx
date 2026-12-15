import type { ReactNode } from 'react'

const EDIT = 'Edit'
const REMOVE = ''
const TIME = 'Time'

/** Each column's head and its look: v1's figure columns (Time, DMG) read brighter and larger; Length is one of them. */
const HEADS: [string, string][] = [
  ['#', 'rot-th rot-th--num'],
  ['Character', 'rot-th'],
  ['Skill', 'rot-th'],
  ['SwapF', 'rot-th rot-th--frame'],
  ['CancelF', 'rot-th rot-th--frame'],
  ['Cancel', 'rot-th'],
  [EDIT, 'rot-th rot-th--edit'],
  [TIME, 'rot-th rot-th--stat'],
  ['Length', 'rot-th rot-th--stat'],
  ['DMG', 'rot-th rot-th--dmg'],
  ['Concerto', 'rot-th rot-th--stat'],
  ['Energy', 'rot-th rot-th--stat'],
  ['Off-Tune', 'rot-th rot-th--stat'],
  ['Forte', 'rot-th'],
  [REMOVE, 'rot-th'],
]

/** `time`: the read-only page's Time head; with it the editor's two columns (the Edit button's, the ✕'s) go. */
export function TableHead({ time }: { time?: ReactNode }) {
  const readOnly = time !== undefined
  const heads = readOnly ? HEADS.filter(([head]) => head !== EDIT && head !== REMOVE) : HEADS
  return (
    <div className="rot-header">
      {heads.map(([head, look], index) => (
        <span key={`${index} ${head}`} className={look}>
          {head === TIME && readOnly ? time : head}
        </span>
      ))}
    </div>
  )
}
