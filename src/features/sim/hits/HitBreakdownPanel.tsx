import { useContext, type CSSProperties } from 'react'
import type { SimHit } from '@/lib/sim/simTypes'
import { findTerm } from '@/lib/terms'
import { Button, useBuffNames, useTerms } from '@/ui'
import { AvgCritContext } from '../table/avgCrit'
import { HitBreakdownBlock } from './HitBreakdownBlock'
import { blocksOf, resultOf } from './hitBreakdownFormat'
import './hitBreakdown.css'

type Props = {
  hit: SimHit
  /** which of its cell's hits it is, and how many the cell has */
  index: number
  count: number
  character: { label: string; color: string }
  /** the row's skill, or its sub-row's name */
  name: string
  locked: boolean
  onClose: () => void
}

function Result({ hit }: { hit: SimHit }) {
  const { headline, all } = resultOf(hit, useContext(AvgCritContext))
  return (
    <div className="hi-result-block">
      <div className="hi-result">
        <span className="hi-result-label">Result · {headline.label}</span>
        <span className="hi-result-val">{headline.value}</span>
      </div>
      <div className="hi-result-split">
        {all.map((line) => (
          <div
            key={line.label}
            className={line === headline ? 'hi-result-cell is-headline' : 'hi-result-cell'}
          >
            <span className="hi-result-cell-label">{line.label}</span>
            <span className="hi-result-cell-val">{line.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * v1's hit inspector: one hit's damage block by block, fixed at the right of the page and framed in its character's
 * color. A pinned one takes the pointer (it scrolls, its text selects).
 */
export function HitBreakdownPanel({ hit, index, count, character, name, locked, onClose }: Props) {
  const names = useBuffNames()
  const nameOf = (buff: number) => names[buff]?.name ?? `Buff ${buff}`
  const { lists } = useTerms()
  const statNameOf = (attribute: number | null) =>
    (attribute === null ? null : findTerm(lists, 'scaling', attribute)?.name) ?? 'Scaling Stat'
  const style = { '--hi-char': character.color } as CSSProperties

  return (
    <div className={locked ? 'hit-inspector is-locked' : 'hit-inspector'} style={style}>
      <div className="hi-header">
        <div className="hi-title-wrap">
          <span className="hi-title">
            <span className="hi-char">{character.label}</span>
            <span className="hi-move">{name}</span>
          </span>
          <span className="hi-count">
            {count > 1 ? `Hit ${index + 1} / ${count}  ·  ` : ''}
            {locked ? `${count > 1 ? 'scroll to browse  ·  ' : ''}click the cell to unpin` : 'click to pin'}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          label="Close"
          tooltip="Close"
          isIconOnly
          icon="✕"
          onClick={onClose}
        />
      </div>
      <div className="hi-body">
        {hit.breakdown === undefined ? (
          <div className="hi-none">No breakdown for this hit.</div>
        ) : (
          blocksOf(
            hit.breakdown,
            nameOf,
            statNameOf(hit.breakdown.status === undefined ? hit.breakdown.stat.attribute : null),
          ).map((block) => <HitBreakdownBlock key={block.key} block={block} />)
        )}
        <Result hit={hit} />
      </div>
    </div>
  )
}
