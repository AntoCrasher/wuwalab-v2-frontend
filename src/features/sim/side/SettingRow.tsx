import type { ReactNode } from 'react'

type Props = { name: ReactNode; hint: string; children: ReactNode }

/** A setting in the side panel's Settings tab (v1's side-settings-row): what it does, its control on the right. */
export function SettingRow({ name, hint, children }: Props) {
  return (
    <div className="side-settings-row">
      <span className="side-settings-text">
        <span className="side-settings-name">{name}</span>
        <span className="side-settings-hint">{hint}</span>
      </span>
      <span className="side-settings-control">{children}</span>
    </div>
  )
}
