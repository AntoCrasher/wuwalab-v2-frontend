import type { CSSProperties, ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { gameImage, type RosterEcho } from '@/lib/echoRosterTypes'
import type { CharacterFrames } from '@/lib/frameTypes'
import { ECHO_KIND_LABELS } from '@/lib/sim/simEchoes'
import { EmptyNote, HeroBanner, LoadGate, Tooltip, useJson, useTerm } from '@/ui'
import { FrameTable } from '../frames/FrameTable'
import '../character.css'
import './echoPage.css'

/** an echo has no forte gauge of its own: the table has no forte column */
const NO_GAUGES = { forteSlots: [], specialEnergyMax: [] }

/** Where the game's wide echo art sits in the banner: at its right, its full height. */
const ART = { x: 100, y: 50, scale: 38 }

/** The sonatas an echo belongs to: each one's icon with its name on hover, its name where it has no icon. */
function Sonatas({ echo }: { echo: RosterEcho }) {
  if (echo.sonatas.length === 0) {
    return <>none</>
  }
  return (
    <span className="echo-fact-sonatas">
      {echo.sonatas.map((sonata) =>
        sonata.icon === null ? (
          <span key={sonata.id} className="echo-fact-word">
            {sonata.name}
          </span>
        ) : (
          <Tooltip key={sonata.id} content={sonata.name} hasHoverIndication={false}>
            <img src={gameImage(sonata.icon)} alt={sonata.name} />
          </Tooltip>
        ),
      )}
    </span>
  )
}

/** The character page's stat strip with what an echo has to say: its type, cost and sonatas. */
function Facts({ echo }: { echo: RosterEcho }) {
  const items: [string, ReactNode][] = [
    ['Type', ECHO_KIND_LABELS[echo.kind]],
    ['Cost', String(echo.cost)],
    [echo.sonatas.length === 1 ? 'Sonata' : 'Sonatas', <Sonatas key="sonatas" echo={echo} />],
  ]
  return (
    <div className="ch-stats">
      {items.map(([label, value]) => (
        <div key={label} className="ch-stat">
          <div className="ch-stat-val">{value}</div>
          <div className="ch-stat-lbl">{label}</div>
        </div>
      ))}
    </div>
  )
}

function epithetOf(echo: RosterEcho, entries: number | null): string {
  if (!echo.implemented) {
    return 'Not implemented yet'
  }
  const count = entries === null ? '…' : String(entries)
  return `Fully implemented - ${count} ${entries === 1 ? 'entry' : 'entries'}`
}

/**
 * The character page's hero for an echo: its wide art, the crumb, its element, name, how many entries are simulated
 * (where a character has its stars and ability count), then its facts.
 */
function EchoHeader({ echo, entries }: { echo: RosterEcho; entries: number | null }) {
  const element = useTerm('element', echo.element)
  const color = echo.color ?? element?.color ?? 'var(--accent)'
  const art = echo.cardArt === null ? null : { url: gameImage(echo.cardArt), ...ART }
  return (
    <HeroBanner art={art} accent={color}>
      <div className="ch-hero" style={{ '--cc': color } as CSSProperties}>
        <div className="ch-crumb">
          <Link to="/echoes">← All Echoes</Link>
        </div>
        <div className="ch-kicker">{element?.name ?? '?'}</div>
        <h1 className="ch-name">{echo.name}</h1>
        <div className="ch-epithet">{epithetOf(echo, entries)}</div>
        <Facts echo={echo} />
      </div>
    </HeroBanner>
  )
}

function Implemented({ echo }: { echo: RosterEcho }) {
  const loaded = useJson<CharacterFrames>(`/api/echoes/${echo.skill}/frames`)
  const entries = loaded.state === 'ready' ? loaded.data.abilities.length : null
  return (
    <>
      <EchoHeader echo={echo} entries={entries} />
      <LoadGate loaded={loaded}>
        {(frames) => (
          <FrameTable
            frames={frames}
            character={NO_GAUGES}
            emptyNote="This echo is not simulated yet: Resimulate all on /admin/echo-abilities."
          />
        )}
      </LoadGate>
    </>
  )
}

/**
 * An echo's page, as a character's is: its banner and facts, then the frame data of every entry the echo admin set
 * up (its Q, its later stages, a cast from the air, a charged form), as the engine played each when last simulated.
 */
export function EchoPage() {
  const id = Number(useParams().id)
  const roster = useJson<RosterEcho[]>('/api/echoes')
  return (
    <div className="ch-page">
      <LoadGate loaded={roster}>
        {(all) => {
          const echo = all.find((one) => one.id === id)
          if (echo === undefined) {
            return <EmptyNote>There is no echo {id}.</EmptyNote>
          }
          return echo.implemented ? (
            <Implemented key={id} echo={echo} />
          ) : (
            <EchoHeader echo={echo} entries={0} />
          )
        }}
      </LoadGate>
    </div>
  )
}
