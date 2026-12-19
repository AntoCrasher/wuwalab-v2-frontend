import type { ReactNode } from 'react'

type Props = {
  name: string
  hint: string
  /** beside the name: how many sub-settings there are, or how many are set apart */
  note: string
  open: boolean
  onOpen: (open: boolean) => void
  /** the main setting's control, on the right */
  control: ReactNode
  /** the sub-settings, shown indented under the row while it is open */
  children: ReactNode
}

/** A setting with sub-settings under it: its name opens them (a chevron), and they sit indented beneath it. */
export function SettingFold({ name, hint, note, open, onOpen, control, children }: Props) {
  return (
    <div className={open ? 'side-settings-fold is-open' : 'side-settings-fold'}>
      <div className="side-settings-row">
        <span className="side-settings-text">
          <button
            type="button"
            className="side-settings-fold-name"
            aria-expanded={open}
            onClick={() => onOpen(!open)}
          >
            <span className="side-settings-chevron" aria-hidden="true">
              ▸
            </span>
            <span className="side-settings-name">{name}</span>
            <span className="side-settings-fold-note">{note}</span>
          </button>
          <span className="side-settings-hint">{hint}</span>
        </span>
        <span className="side-settings-control">{control}</span>
      </div>
      {open && <div className="side-settings-sub">{children}</div>}
    </div>
  )
}
