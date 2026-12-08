import type { RefObject } from 'react'
import { Popover } from '@/ui'
import { RowPanel, type RowPanelProps } from './RowPanel'

type Props = {
  /** the row whose Edit button was pressed (null: closed), and that button: the box opens to its right */
  popup: { index: number | null; anchor: RefObject<HTMLElement | null>; close: () => void }
  panel: RowPanelProps
}

/** The box beside a row's Edit button with every setting of that row; a click outside or Escape closes it. */
export function RowEditPopup({ popup, panel }: Props) {
  const { index, anchor, close: onClose } = popup
  return (
    <Popover
      anchorRef={anchor as RefObject<HTMLElement>}
      isOpen={index !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
      placement="end"
      alignment="start"
      width={400}
      padding={3}
      label="Row settings"
      content={index === null ? null : <RowPanel {...panel} index={index} />}
    />
  )
}
