import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { EchoSet } from '@/lib/echo/echoSet'
import { EchoSetEditor, type MainEcho } from '@/ui'

type Props = {
  set: EchoSet | null
  options: EchoOptions
  main: MainEcho
  color: string
  onChange: (set: EchoSet) => void
}

/** v1's echo panel under the echo row: the character's five echoes (`EchoSetEditor`), the first one the main echo. */
export function EchoPanel({ set, options, main, color, onChange }: Props) {
  return (
    <div className="team-slot-echo-panel">
      <EchoSetEditor set={set} options={options} main={main} color={color} onChange={onChange} />
    </div>
  )
}
