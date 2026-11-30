import type { CharacterFrames } from '@/lib/frameTypes'
import { EmptyNote } from '@/ui'
import { hitValues, textValues, unmatched } from './echoTextFormat'
import './echoSkillText.css'

type Props = { texts: string[]; frames: CharacterFrames | null }

function Values({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="echo-skilltext-line">
      <span className="ce-label">{label}</span>
      {values.length === 0 ? (
        <span className="echo-skilltext-none">none</span>
      ) : (
        values.map((value, index) => (
          <span key={`${value}-${index}`} className="echo-skilltext-value">
            {value}%
          </span>
        ))
      )}
    </div>
  )
}

/**
 * The echo's skill text as the game shows it at the highest rank (the rank the frame data is simulated at), and how
 * its percentages line up with the simulated hits' motion values: what the text names that no hit has (a buff's
 * amount, or a hit the sim lacks) and what the hits have that the text does not name.
 */
export function EchoSkillText({ texts, frames }: Props) {
  const text = texts.at(-1)
  if (text === undefined) {
    return <EmptyNote>No skill text imported: import the echo roster again.</EmptyNote>
  }
  const named = textValues(text)
  const hit = frames === null ? null : hitValues(frames)
  return (
    <div className="echo-skilltext">
      <div className="ce-label">Skill text · rank {texts.length}</div>
      <p className="echo-skilltext-body">{text}</p>
      {hit !== null && (
        <>
          <Values label="In the text, not among the hits" values={unmatched(named, hit)} />
          <Values label="Among the hits, not in the text" values={unmatched(hit, named)} />
        </>
      )}
    </div>
  )
}
