import { HoverCard } from '@/ui'

/** v1's DESCRIPTION_SYNTAX and DESCRIPTION_AUTO. */
const SYNTAX: [write: string, get: string][] = [
  ['# Title', 'A heading; ## and ### for smaller ones'],
  ['**bold** *italic*', 'Bold and italic text; ***both*** for both'],
  ['- item', 'A bulleted list'],
  ['1. item', 'A numbered list'],
  ['> tip', 'A callout box'],
  ['#12', 'A link to row 12'],
  ['#12-18', 'A link to rows 12 to 18'],
  ['blank line', 'A new paragraph'],
]
const AUTOMATIC = ['Character names in their color', 'Numbers like 15f, 30%, 2.5s in the number font']

/** The "?" by the Write and Preview tabs: what can be written, and what is styled on its own. */
export function DescriptionHelp() {
  const help = (
    <span className="desc-help-pop">
      <span className="desc-help-title">Write</span>
      {SYNTAX.map(([write, get]) => (
        <span key={write} className="desc-help-row">
          <code>{write}</code>
          <span>{get}</span>
        </span>
      ))}
      <span className="desc-help-title">Automatic</span>
      {AUTOMATIC.map((line) => (
        <span key={line} className="desc-help-auto">
          {line}
        </span>
      ))}
    </span>
  )
  return (
    <HoverCard content={help}>
      <button type="button" className="desc-help" aria-label="Formatting help">
        ?
      </button>
    </HoverCard>
  )
}
