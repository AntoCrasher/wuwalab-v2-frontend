import type { BuffFacts } from '@/lib/buffTypes'
import { Facts, Link, type Fact } from '@/ui'

/** A modifier's magnitude as the row has it: ModifierMagnitude in ten-thousandths for a ratio, else as written. */
function list(values: unknown[]): string {
  return values.length === 0 ? '—' : values.map((value) => JSON.stringify(value)).join(', ')
}

/** What the game's buff row says, to tell what the buff does before naming it. */
export function BuffFactsCard({ facts }: { facts: BuffFacts }) {
  const rows: Fact[] = [
    {
      label: 'Duration',
      value: facts.seconds === null ? facts.duration : `${facts.seconds}s`,
    },
    {
      label: 'Stacks',
      value: `${facts.defaultStack} on add, up to ${facts.stackLimit} (stacking type ${facts.stackingType})`,
    },
    {
      label: 'Attribute',
      value: facts.attribute === null ? '—' : `${facts.attribute.name ?? '?'} (${facts.attribute.id})`,
    },
    { label: 'Modifier', value: list(facts.modifier) },
    { label: 'Effect', value: facts.effectId === 0 ? '—' : `${facts.effectId}: ${list(facts.effectParams)}` },
    ...(facts.period > 0 ? [{ label: 'Period', value: `${facts.period}s` }] : []),
    ...facts.tags.map((tag, index) => ({
      label: index === 0 ? 'Tags' : '',
      value: `${tag.role}: ${tag.tag}`,
    })),
    { label: 'Row', value: <Link href={`/admin/game/row/buff/${facts.id}`}>the game's row</Link> },
  ]
  return <Facts facts={rows} />
}
