import type { ReactNode } from 'react'
import type { BuffDetail } from '@/lib/buffTypes'
import { Link, Tooltip } from '@/ui'

/** "buff 1502906002": the id a line names, linked to its own page */
const BUFF = /buff (\d+)/g

/** A line with each buff it names linked to that buff's page. */
function linked(line: string): ReactNode[] {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of line.matchAll(BUFF)) {
    const at = match.index
    parts.push(line.slice(last, at))
    parts.push(
      <Link key={at} href={`/admin/buffs?id=${match[1]}`}>
        {match[0]}
      </Link>,
    )
    last = at + match[0].length
  }
  parts.push(line.slice(last))
  return parts
}

/** The designers' 2.5 description, or why there is none. */
function Description({ text }: { text: string | null }) {
  return text === null ? (
    <span className="wl-mono-dim">None: added after 2.5, when the game stopped shipping them.</span>
  ) : (
    <Tooltip
      content="The designers' description (GeDesc) in 2.5, the last version with one. A hint: it may be out of date."
      hasHoverIndication={false}
    >
      <div className="bc-effect">{text}</div>
    </Tooltip>
  )
}

/** The buff in plain lines (the backend's BuffReader), a section per part: what it does, when, for how long. */
function Reads({ reads }: { reads: BuffDetail['reads'] }) {
  if (reads.length === 0) {
    return <span className="wl-mono-dim">Nothing to read: the engine has no such buff.</span>
  }
  return (
    <dl className="bc-reads">
      {reads.map((section, index) => (
        <div key={`${section.label}:${index}`} className="bc-read">
          <dt className="ce-label">{section.label}</dt>
          <dd>
            {section.lines.map((line) => (
              <div key={line}>{linked(line)}</div>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** What helps to tell what a buff is: the designers' 2.5 description, then the buff read in plain lines. */
export function BuffReads({ description, reads }: Pick<BuffDetail, 'description' | 'reads'>) {
  return (
    <>
      <section>
        <span className="ce-label">2.5 description</span>
        <Description text={description} />
      </section>
      <section>
        <span className="ce-label">Reads as</span>
        <Reads reads={reads} />
      </section>
    </>
  )
}
