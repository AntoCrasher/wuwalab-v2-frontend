import type { AirSpanDraft } from '@/lib/abilityDraft'
import { Button } from '@/ui'
import { AirSpanEditor } from './AirSpanEditor'
import { newSpan } from './airFormat'
import './airSpans.css'

const HEADERS = ['Air', 'Takeoff', '(s)', 'Landing', '(s)', 'Roll', 'Roll freeze', '(s)', '']

type Props = { spans: AirSpanDraft[]; steps: number; onChange: (spans: AirSpanDraft[]) => void }

export function AirSpansEditor({ spans, steps, onChange }: Props) {
  return (
    <div className="edit-air">
      <div className="edit-air-row">
        {HEADERS.map((label, at) => (
          <span key={at} className="panel-head">
            {label}
          </span>
        ))}
      </div>
      {spans.map((span, index) => (
        <AirSpanEditor
          key={index}
          index={index}
          span={span}
          steps={steps}
          onChange={(next) => onChange(spans.map((old, at) => (at === index ? next : old)))}
          onRemove={() => onChange(spans.filter((_, at) => at !== index))}
        />
      ))}
      <div>
        <Button
          variant="ghost"
          size="sm"
          label="+ Air span"
          onClick={() => onChange([...spans, newSpan(spans)])}
        />
      </div>
    </div>
  )
}
