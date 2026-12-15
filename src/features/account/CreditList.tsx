import type { RosterCharacter } from '@/lib/rosterTypes'
import { EmptyNote, useSiteCharacters } from '@/ui'
import { CreditRow } from './CreditRow'
import type { Credits } from './useCredits'
import './credits.css'

/** Every published rotation that names the viewer as an author, the unanswered ones first. */
export function CreditList({ credits, roster }: { credits: Credits; roster: RosterCharacter[] }) {
  const characters = useSiteCharacters(roster)
  const { credits: list, busy, answer } = credits
  if (list === null) {
    return null
  }
  if (list.length === 0) {
    return <EmptyNote>No published rotation credits you yet.</EmptyNote>
  }
  return (
    <ul className="credit-rows">
      {list.map((credit) => (
        <CreditRow
          key={credit.id}
          credit={credit}
          team={credit.characters.flatMap((id) => characters.filter((one) => one.id === id))}
          busy={busy === credit.id}
          onAnswer={(confirmed) => void answer(credit.id, confirmed)}
        />
      ))}
    </ul>
  )
}
