import { Tooltip } from '@/ui'

type Props = { frame: number | null }

/**
 * The cancel column of a row with no cancel type: blank, or the wait typed in its Edit panel (the frame of the row the
 * next one starts on). Shown, not typed here.
 */
export function WaitCell({ frame }: Props) {
  if (frame === null) {
    return <div className="rot-td rot-col-cancel" />
  }
  const tip = `The next row waits for frame ${frame} of this row. Change it in Edit.`
  return (
    <div className="rot-td rot-col-frame rot-col-cancel rot-col-wait">
      <Tooltip content={tip} hasHoverIndication={false}>
        <span>{frame}</span>
      </Tooltip>
    </div>
  )
}
