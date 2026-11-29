import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { gameImage, type RosterEcho } from '@/lib/echoRosterTypes'
import { ECHO_KIND_LABELS } from '@/lib/sim/simEchoes'
import { Tooltip, useTerm } from '@/ui'

function Sonatas({ echo }: { echo: RosterEcho }) {
  return (
    <div>
      <div className="echo-card-sonatas">
        {echo.sonatas.map((sonata) => (
          <Tooltip key={sonata.id} content={sonata.name} hasHoverIndication={false}>
            {sonata.icon === null ? (
              <span className="echo-card-sonata-dot" />
            ) : (
              <img src={gameImage(sonata.icon)} alt={sonata.name} />
            )}
          </Tooltip>
        ))}
      </div>
      <div className="char-card-stat-lbl">{echo.sonatas.length === 1 ? 'Sonata' : 'Sonatas'}</div>
    </div>
  )
}

/**
 * v1's echo card, built as a character card is: the game's wide art of the echo on a panel in its color (its icon
 * where there is none), its element, name, type and the sonatas it belongs to; not its cost, which its tab says. One
 * that is not imported is greyed, goes nowhere and shows no type.
 */
export function EchoCard({ echo }: { echo: RosterEcho }) {
  const element = useTerm('element', echo.element)
  const classes = `char-card echo-card${echo.implemented ? '' : ' char-card--locked'}`
  const style = { '--cc': echo.color ?? element?.color ?? 'var(--accent)' } as CSSProperties
  const body: ReactNode = (
    <>
      <div
        className="char-card-art"
        style={echo.cardArt === null ? undefined : { backgroundImage: `url('${gameImage(echo.cardArt)}')` }}
      />
      {echo.cardArt === null && echo.headIcon !== null && (
        <img className="echo-card-icon" src={gameImage(echo.headIcon)} alt="" />
      )}
      <div className="char-card-fade" />
      <div className="char-card-body">
        <div className="char-card-kicker">{element?.name ?? '?'}</div>
        <div className="char-card-name">{echo.name}</div>
        <div className="char-card-stats">
          {echo.implemented && (
            <div>
              <div className="char-card-stat-val">{ECHO_KIND_LABELS[echo.kind].toUpperCase()}</div>
              <div className="char-card-stat-lbl">Type</div>
            </div>
          )}
          {echo.sonatas.length > 0 && <Sonatas echo={echo} />}
        </div>
      </div>
    </>
  )
  return echo.implemented ? (
    <Link className={classes} style={style} to={`/echoes/${echo.id}`}>
      {body}
    </Link>
  ) : (
    <div className={classes} style={style}>
      {body}
    </div>
  )
}
