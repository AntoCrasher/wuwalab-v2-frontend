import { termNamed } from '@/lib/terms'
import { useTerms } from '@/ui'
import type { CSSProperties } from 'react'
import { useBuffColor } from './buffColors'
import type { Block } from './hitBreakdownFormat'

/**
 * One block of the formula (v1's hi-section): its name and factor in its color, then its sources, each marked in the
 * color of the character whose buff it is (`holder`: the hit's owner; its own sources in its own color).
 */
export function HitBreakdownBlock({ block, holder }: { block: Block; holder: number }) {
  const buffColor = useBuffColor()
  const markOf = (buff: number | undefined) => {
    const color = buff === undefined ? undefined : buffColor(holder, buff)
    return color === undefined ? undefined : ({ '--hi-src': color } as CSSProperties)
  }
  const { lists } = useTerms()
  const colorOf = (tag: string) =>
    (termNamed(lists, 'element', tag) ?? termNamed(lists, 'damage_type', tag))?.color

  return (
    <div className={`hi-section hi-section--${block.key}`}>
      <div className="hi-section-head">
        <span className="hi-label">{block.label}</span>
        <span className="hi-val">{block.total}</span>
      </div>
      {block.lines.map((line, index) => (
        <div
          key={`${index} ${line.label}`}
          className={line.muted ? 'hi-source hi-source--muted' : 'hi-source'}
          style={markOf(line.buff)}
        >
          <span className="hi-src-label">{line.label}</span>
          {line.tag !== '' && (
            <span className="hi-src-type" style={{ color: colorOf(line.tag) }}>
              {line.tag}
            </span>
          )}
          <span className="hi-src-val">{line.value}</span>
        </div>
      ))}
    </div>
  )
}
