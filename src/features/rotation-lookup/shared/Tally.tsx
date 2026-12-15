type Part = { count: number; one: string; many: string }

/** v1's tally at a bar's end: how many of what is shown. */
export function Tally({ parts }: { parts: Part[] }) {
  return (
    <span className="lookup-tally">
      {parts.map(({ count, one, many }) => (
        <span key={one}>
          <b>{count}</b> {count === 1 ? one : many}
        </span>
      ))}
    </span>
  )
}
