import { sameRows, type Hit, type LookupMatch } from './rowSearch'

function Rows({ label, hits }: { label: string | null; hits: Hit[] }) {
  return (
    <span className="lookup-rows">
      {label !== null && <span className="lookup-rows-label">{label}</span>}
      <b>{hits.length}</b>
      <span className="lookup-rows-numbers">{hits.map((hit) => hit.row).join(' · ')}</span>
    </span>
  )
}

/** Where a rotation matched: how many times and the row numbers; its copies apart only when they differ. */
export function MatchCell({ match: { current, published } }: { match: LookupMatch }) {
  if (published === null || sameRows(current, published)) {
    return <Rows label={null} hits={current} />
  }
  return (
    <span className="lookup-match">
      {current.length > 0 && <Rows label="Current" hits={current} />}
      {published.length > 0 && <Rows label="Published" hits={published} />}
    </span>
  )
}
