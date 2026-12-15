import { useState, type ReactNode } from 'react'
import { isTouchDevice } from '@/lib/touchDevice'
import { StatusPage } from '@/ui'

/** v1's rule: the simulator is refused on phones and tablets, never on a narrow desktop window. */
export function DesktopOnly({ children }: { children: ReactNode }) {
  const [refused] = useState(isTouchDevice)
  if (!refused) {
    return children
  }
  return (
    <StatusPage
      mark="Desktop"
      kicker="Simulator"
      headline="The simulator requires a desktop."
      detail="It's an editor designed for mouse and keyboard."
      actions={[{ label: 'Characters', to: '/characters' }]}
    />
  )
}
