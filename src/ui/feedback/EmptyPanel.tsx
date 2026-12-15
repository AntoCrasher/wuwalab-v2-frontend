import type { ReactNode } from 'react'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Diamond } from '../Diamond'
import './emptyPanel.css'

type Props = {
  title: string
  /** why it is empty, or what fills it */
  detail?: string
  /** a button that gets out of it */
  action?: ReactNode
}

/** What a page's list shows in its place when it has nothing; a small panel inside a page says it with EmptyNote. */
export function EmptyPanel({ title, detail, action }: Props) {
  return (
    <EmptyState
      className="wl-empty-panel"
      icon={<Diamond className="wl-empty-panel-mark" />}
      title={title}
      {...(detail === undefined ? {} : { description: detail })}
      actions={action}
    />
  )
}
