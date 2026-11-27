/** The enemy's stats worth a look (`enemyStatLines`), under a Stats head; nothing when there are none. */
export function EnemyStatLines({ lines }: { lines: [string, string][] }) {
  if (lines.length === 0) {
    return null
  }
  return (
    <>
      <div className="sim-state-head">Stats</div>
      {lines.map(([name, shown]) => (
        <div key={name} className="sim-kv">
          <span className="sim-kv-label">{name}</span>
          <span className="sim-kv-value">{shown}</span>
        </div>
      ))}
    </>
  )
}
