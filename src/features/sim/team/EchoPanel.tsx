import { EchoBox, type MainEcho } from './EchoBox'
import { SAMPLE_SET } from './echoSample'
import './echoPanel.css'

/** v1's echo panel under the echo row: five echoes in a row, the first one the main echo. */
export function EchoPanel({ main }: { main: MainEcho }) {
  return (
    <div className="team-slot-echo-panel">
      <div className="echo-boxes">
        {SAMPLE_SET.map((echo, slot) => (
          <EchoBox key={slot} echo={echo} main={slot === 0 ? main : null} />
        ))}
      </div>
    </div>
  )
}
