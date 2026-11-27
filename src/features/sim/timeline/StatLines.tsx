/** A stat line: its name and shown value. */
export type StatLine = [string, string]

/**
 * Stats as name and shown value (`characterStatLines`, `enemyStatLines`), the groups apart by a divider, under `head`
 * if given; nothing when there are none.
 */
export function StatLines({ groups, head }: { groups: StatLine[][]; head?: string }) {
  const shown = groups.filter((lines) => lines.length > 0)
  if (shown.length === 0) {
    return null
  }
  return (
    <>
      {head === undefined ? null : <div className="sim-state-head">{head}</div>}
      {shown.map((lines, index) => (
        <div key={lines[0]?.[0] ?? index}>
          {index === 0 ? null : <div className="sim-state-divider" />}
          {lines.map(([name, value]) => (
            <div key={name} className="sim-kv">
              <span className="sim-kv-label">{name}</span>
              <span className="sim-kv-value">{value}</span>
            </div>
          ))}
        </div>
      ))}
    </>
  )
}
