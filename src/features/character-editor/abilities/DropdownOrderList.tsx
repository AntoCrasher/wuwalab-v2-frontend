import { EmptyNote, LoadGate } from '@/ui'
import './dropdownOrder.css'
import { useDropdownOrder, type DropdownItem } from './useDropdownOrder'
import { useReorder } from './useReorder'

/** The entry that is no ability: where the main echo's rows go, whichever echo is on. */
const ECHO_ENTRY = 0

/**
 * The ability list's Dropdown order page: the abilities the sim's skill dropdown lists (a swap-in version another
 * attack names is not), in its order, and the main echo's place among them; drag a row to move it. Jump, Dash and
 * Dodge always come last there.
 */
export function DropdownOrderList({ characterId }: { characterId: number }) {
  const url = `/api/admin/characters/${characterId}/dropdown-order`
  const { loaded, reload } = useDropdownOrder(url)
  return (
    <LoadGate inline loaded={loaded}>
      {(items) => <OrderRows items={items} url={url} onSaved={reload} />}
    </LoadGate>
  )
}

function OrderRows({ items, url, onSaved }: { items: DropdownItem[]; url: string; onSaved: () => void }) {
  const { rowDrag, dropOf } = useReorder(
    items.map((item) => item.id),
    url,
    onSaved,
  )
  return (
    <div className="dropdown-order">
      {items.map((item, index) => {
        const drop = dropOf(item.id)
        return (
          <div
            key={item.id}
            className={drop === null ? 'dropdown-order-row' : `dropdown-order-row is-drop-${drop}`}
            {...rowDrag(item.id)}
          >
            <span className="dropdown-order-grip" aria-hidden="true">
              ⋮⋮
            </span>
            <span className="dropdown-order-place">{index + 1}</span>
            <span className={item.id === ECHO_ENTRY ? 'dropdown-order-echo' : undefined}>{item.name}</span>
          </div>
        )
      })}
      {items.length === 0 && <EmptyNote>The dropdown lists none of this character's abilities.</EmptyNote>}
    </div>
  )
}
