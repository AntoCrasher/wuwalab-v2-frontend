import type { SampleEcho, SampleStat } from './echoSample'

const COSTS = [4, 3, 1]

/** The first echo's name: the main echo, which opens its picker. */
export type MainEcho = { name: string | null; picking: boolean; onPicking: () => void }

type Props = {
  /** the fields that are not modeled yet, as text */
  echo: SampleEcho
  /** only the first echo is named: its main echo */
  main: MainEcho | null
}

/** A field that is not modeled yet: v1's text-like select showing its sample text, switched off. */
function Field({ label, className }: { label: string | null; className: string }) {
  return (
    <button
      type="button"
      className={label === null ? `echo-text is-empty ${className}` : `echo-text ${className}`}
      disabled
    >
      {label ?? '—'}
    </button>
  )
}

function CostPicker({ cost }: { cost: number }) {
  return (
    <div className="echo-cost-picker">
      {COSTS.map((one) => (
        <button
          key={one}
          type="button"
          className={one === cost ? 'echo-cost-btn is-active' : 'echo-cost-btn'}
          disabled
        >
          {one}
        </button>
      ))}
    </div>
  )
}

function MainName({ main }: { main: MainEcho }) {
  return (
    <button
      type="button"
      className={main.name === null ? 'echo-text echo-name-input is-empty' : 'echo-text echo-name-input'}
      aria-haspopup="listbox"
      aria-expanded={main.picking}
      onClick={main.onPicking}
    >
      {main.name ?? 'Main echo'}
    </button>
  )
}

function Substat({ substat }: { substat: SampleStat }) {
  return (
    <div className="echo-sub-row">
      <Field label={substat.label} className="echo-sub-input" />
      <Field label={substat.value} className="echo-stat-val echo-sub-val" />
    </div>
  )
}

/**
 * v1's echo card (styles/echo_card.css): the cost row, the sonata, the name (the first echo's), the main and the
 * secondary stat, then five substats. Only the main echo is modeled: every other field shows sample text.
 */
export function EchoBox({ echo, main }: Props) {
  return (
    <div className="echo-box">
      <CostPicker cost={echo.cost} />
      <div className="echo-icon-row echo-sonata-row">
        <span className="echo-icon" aria-hidden="true" />
        <Field label={echo.sonata} className="echo-sonata-input" />
      </div>
      <div className="echo-name-wrap">
        {main !== null && (
          <div className="echo-icon-row echo-name-row">
            <span className="echo-icon" aria-hidden="true" />
            <MainName main={main} />
          </div>
        )}
      </div>
      <div className="echo-main-row">
        <Field label={echo.main.label} className="echo-main-input" />
        <span className="echo-stat-val">{echo.main.value}</span>
      </div>
      <div className="echo-secondary">
        <Field label={echo.secondary.label} className="echo-secondary-input" />
        <span className="echo-stat-val">{echo.secondary.value}</span>
      </div>
      <div className="echo-subs">
        {echo.substats.map((substat, slot) => (
          <Substat key={slot} substat={substat} />
        ))}
      </div>
    </div>
  )
}
