import type { ReactNode } from 'react'

type Props = { name: string; desc: ReactNode; control: ReactNode; children?: ReactNode }

/** v1's site setting: its name and what it does on the left, its control on the right, details underneath. */
export function SettingRow({ name, desc, control, children }: Props) {
  return (
    <section className="ss-row">
      <div className="ss-head">
        <div>
          <div className="ss-name">{name}</div>
          <p className="ss-desc">{desc}</p>
        </div>
        {control}
      </div>
      {children}
    </section>
  )
}
