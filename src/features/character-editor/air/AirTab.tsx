import { Fragment } from 'react'
import type { AirSpan } from '@/lib/adminTypes'
import { EmptyNote } from '@/ui'
import { point, rollText, swallowedText } from './airFormat'
import './airSpans.css'

const HEADERS = ['#', 'Takeoff', 'Landing', 'Land roll', 'Jump swallowed']

export function AirTab({ spans }: { spans: AirSpan[] }) {
  if (spans.length === 0) {
    return <EmptyNote>Never in the air.</EmptyNote>
  }
  return (
    <div className="panel-grid panel-air">
      {HEADERS.map((label) => (
        <span key={label} className="panel-head">
          {label}
        </span>
      ))}
      {spans.map((span) => (
        <Fragment key={span.position}>
          <span>{span.position + 1}</span>
          <span>{point(span.fromStep, span.fromTime)}</span>
          <span>{point(span.toStep, span.toTime)}</span>
          <span>{rollText(span.landsInRoll, span.rollFreezeTime)}</span>
          <span>{swallowedText(span.jumpSwallowed)}</span>
        </Fragment>
      ))}
    </div>
  )
}
