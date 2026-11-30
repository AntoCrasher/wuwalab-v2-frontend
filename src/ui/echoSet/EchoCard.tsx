import { lineText, statLabel, type EchoOptions } from '@/lib/echo/echoOptions'
import { COSTS, costOf, hasRoom, MAX_COST, type EchoSet, type EchoSlot } from '@/lib/echo/echoSet'
import { ChoiceIcon, EchoChoice } from './EchoChoice'
import { SubstatRow } from './SubstatRow'

/** The first echo's name: the main echo, which opens its picker (the page's own). */
export type MainEcho = { name: string | null; icon: string | null; picking: boolean; onPicking: () => void }

type Props = {
  set: EchoSet
  index: number
  options: EchoOptions
  /** only the first echo is named: its main echo */
  main: MainEcho | null
  onSlot: (slot: EchoSlot | null) => void
  /** a new echo at a cost (`newSlot`) */
  onCost: (cost: number) => void
  /** an x at the card's corner empties the echo */
  clearable: boolean
}

type CostProps = {
  set: EchoSet
  index: number
  onCost: (cost: number) => void
  onClear: () => void
  clearable: boolean
}

/** The three costs: one that would take the set past 12 is off; the picked one again empties the slot. */
function CostRow({ set, index, onCost, onClear, clearable }: CostProps) {
  const current = set[index]?.cost ?? null
  const others = costOf(set) - (current ?? 0)
  return (
    <div className="echo-cost-picker">
      {COSTS.map((cost) => (
        <button
          key={cost}
          type="button"
          className={cost === current ? 'echo-cost-btn is-active' : 'echo-cost-btn'}
          disabled={cost !== current && others + cost > MAX_COST}
          onClick={() => (cost === current ? onClear() : onCost(cost))}
        >
          {cost}
        </button>
      ))}
      {clearable && current !== null && (
        <button type="button" className="echo-clear" aria-label="Empty this echo" onClick={onClear}>
          ×
        </button>
      )}
    </div>
  )
}

function MainName({ main }: { main: MainEcho }) {
  return (
    <div className="echo-icon-row echo-name-row">
      <ChoiceIcon icon={main.icon} />
      <button
        type="button"
        className={main.name === null ? 'echo-text echo-name-input is-empty' : 'echo-text echo-name-input'}
        aria-haspopup="listbox"
        aria-expanded={main.picking}
        onClick={main.onPicking}
      >
        {main.name ?? 'Main echo'}
      </button>
    </div>
  )
}

/** The sonata, offered where it has room at this cost (a set not implemented yet is offered and marked). */
function Sonata({
  set,
  index,
  slot,
  options,
  onSlot,
}: {
  set: EchoSet
  index: number
  slot: EchoSlot
  options: EchoOptions
  onSlot: (slot: EchoSlot) => void
}) {
  const sonata = options.sonatas.find((one) => one.id === slot.sonata)
  const items = options.sonatas.map((one) => ({
    id: one.id,
    label: one.name,
    icon: one.icon,
    ...(one.id !== slot.sonata && !hasRoom(set, options, one.id, slot.cost, index)
      ? { disabled: true, meta: `No ${slot.cost}-cost echo left` }
      : one.implemented
        ? {}
        : { meta: 'Not implemented' }),
  }))
  return (
    <div className="echo-icon-row echo-sonata-row">
      <ChoiceIcon icon={sonata?.icon ?? null} />
      <EchoChoice
        label={sonata?.name ?? null}
        className={sonata?.implemented === false ? 'echo-sonata-input is-unimplemented' : 'echo-sonata-input'}
        title="Sonatas"
        items={items}
        current={slot.sonata}
        onPick={(id) => onSlot({ ...slot, sonata: id })}
      />
    </div>
  )
}

/** The main stat the cost offers and the cost's fixed second line. */
function MainStat({
  slot,
  options,
  onSlot,
}: {
  slot: EchoSlot
  options: EchoOptions
  onSlot: (slot: EchoSlot) => void
}) {
  const option = options.mainStats.find((one) => one.cost === slot.cost && one.stat === slot.main)
  const items = options.mainStats
    .filter((one) => one.cost === slot.cost)
    .map((one) => ({ id: one.stat, label: statLabel(one.stat), meta: lineText(one.main) }))
  const second = option?.second
  return (
    <>
      <div className="echo-main-row">
        <EchoChoice
          label={option === undefined ? null : statLabel(option.stat)}
          className="echo-main-input"
          title="Main stats"
          items={items}
          current={slot.main}
          onPick={(stat) => onSlot({ ...slot, main: stat })}
        />
        <span className="echo-stat-val">{option === undefined ? '' : lineText(option.main)}</span>
      </div>
      <div className="echo-secondary">
        <span className="echo-text echo-secondary-input">
          {second === undefined
            ? ''
            : statLabel(second.percent ? second.attribute + 10000 : second.attribute)}
        </span>
        <span className="echo-stat-val">{second === undefined ? '' : lineText(second)}</span>
      </div>
    </>
  )
}

/**
 * v1's echo card (styles/echo_card.css): the cost row, the sonata (its icon beside), the name (the first echo's: the
 * main echo), the main stat and its cost's fixed second line, then five substats in their roll's color. An empty slot
 * shows its cost row alone.
 */
export function EchoCard({ set, index, options, main, onSlot, onCost, clearable }: Props) {
  const slot = set[index] ?? null
  return (
    <div className={slot === null ? 'echo-box is-empty' : 'echo-box'}>
      <CostRow set={set} index={index} onCost={onCost} onClear={() => onSlot(null)} clearable={clearable} />
      {slot !== null && (
        <>
          <Sonata set={set} index={index} slot={slot} options={options} onSlot={onSlot} />
          <div className="echo-name-wrap">{main !== null && <MainName main={main} />}</div>
          <MainStat slot={slot} options={options} onSlot={onSlot} />
          <div className="echo-subs">
            {slot.substats.map((_, at) => (
              <SubstatRow key={at} slot={slot} at={at} options={options} onSlot={onSlot} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
