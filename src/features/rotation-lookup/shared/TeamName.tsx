import type { SiteCharacter } from '@/lib/siteCharacter'

/** A team's names, each in its color (v1's `wl-names`). */
export function TeamName({ team }: { team: SiteCharacter[] }) {
  return (
    <span className="wl-names">
      {team.map((one) => (
        <span key={one.id} style={{ color: one.color }}>
          {one.railName}
        </span>
      ))}
    </span>
  )
}
