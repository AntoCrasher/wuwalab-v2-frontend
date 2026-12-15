import type { CSSProperties } from 'react'
import type { SiteCharacter } from '@/lib/siteCharacter'
import { Badge, Button, CharacterThumb } from '@/ui'
import type { Credit } from './creditsApi'

type Props = {
  credit: Credit
  team: SiteCharacter[]
  busy: boolean
  onAnswer: (confirmed: boolean) => void
}

const ACCEPTED = {
  color: 'var(--accent)',
  backgroundColor: 'color-mix(in srgb, var(--accent) 15%, transparent)',
}

/** v1's credit row: the team, what it is and who calced it, its DPS, and the answer. */
export function CreditRow({ credit, team, busy, onAnswer }: Props) {
  const facts = [credit.type, credit.extraInfo, `calced by ${credit.owner?.displayName ?? 'System'}`]
  return (
    <li className="credit-row" style={{ '--cc': team[0]?.color ?? 'var(--accent)' } as CSSProperties}>
      <span className="credit-team">
        {team.map((one) => (
          <CharacterThumb key={one.id} character={one} className="credit-thumb" />
        ))}
      </span>
      <span className="credit-main">
        <span>{team.map((one) => one.railName).join(' · ')}</span>
        <span className="credit-meta">
          {facts.filter((fact) => fact !== null && fact !== '').join(' · ')}
        </span>
      </span>
      <span className="credit-figure">
        <span className="account-row-label">2-Min DPS</span>
        {credit.dps === null ? '—' : Math.round(credit.dps).toLocaleString('en-US')}
      </span>
      <span className="credit-answer">
        {credit.confirmed ? (
          <Badge label="accepted" style={ACCEPTED} />
        ) : (
          <Button size="sm" label="Accept" isDisabled={busy} onClick={() => onAnswer(true)} />
        )}
        <Button
          variant="destructive"
          size="sm"
          label={credit.confirmed ? 'Revoke' : 'Not me'}
          tooltip="Removes your name from this rotation"
          isDisabled={busy}
          onClick={() => onAnswer(false)}
        />
      </span>
    </li>
  )
}
