import type { ReactNode } from 'react'

/** The column of admin rows (`EditorCard`s) every admin page lists its entities in: one gap between them, one above. */
export function EditorList({ children }: { children: ReactNode }) {
  return <div className="ce-list">{children}</div>
}

/**
 * A tag in a fixed column of an `EditorCard` row (v1's editor-kit `.ce-slot`), so the rows' badges line up: `attr` an
 * element or rarity, `weapon` a weapon type.
 */
export function EditorSlot({ kind, children }: { kind: 'attr' | 'weapon'; children: ReactNode }) {
  return <span className={kind === 'attr' ? 'ce-slot ce-slot-attr' : 'ce-slot ce-slot-wpn'}>{children}</span>
}
