import { Fragment, type ReactNode } from 'react'
import { blocksOf, piecesOf, type Block, type NamedColor, type Piece } from '@/lib/descriptionText'
import { RowLink, type DescriptionRows } from './RowLink'

export type DescriptionContext = DescriptionRows & { names: NamedColor[] }

function PieceView({ piece, context }: { piece: Piece; context: DescriptionContext }): ReactNode {
  switch (piece.kind) {
    case 'text':
      return piece.text
    case 'number':
      return <span className="desc-num">{piece.text}</span>
    case 'name':
      return (
        <span className="desc-char" style={{ color: piece.color }}>
          {piece.text}
        </span>
      )
    case 'rows':
      return <RowLink from={piece.from} to={piece.to} rows={context} />
    default: {
      const inner = <Pieces pieces={piece.pieces} context={context} />
      const slanted = piece.kind === 'bold' ? inner : <em>{inner}</em>
      return piece.kind === 'italic' ? slanted : <strong>{slanted}</strong>
    }
  }
}

function Pieces({ pieces, context }: { pieces: Piece[]; context: DescriptionContext }) {
  return pieces.map((piece, at) => <PieceView key={at} piece={piece} context={context} />)
}

function Line({ text, context }: { text: string; context: DescriptionContext }) {
  return <Pieces pieces={piecesOf(text, context.names)} context={context} />
}

const HEADINGS = { 1: 'h3', 2: 'h4', 3: 'h5' } as const

/** `lead`: the opening paragraph, before anything else, reads a size up. */
function BlockView({ block, lead, context }: { block: Block; lead: boolean; context: DescriptionContext }) {
  if (block.kind === 'heading') {
    const Heading = HEADINGS[block.level]
    return (
      <Heading className={`desc-h${block.level}`}>
        <Line text={block.text} context={context} />
      </Heading>
    )
  }
  if (block.kind === 'bullets' || block.kind === 'numbered') {
    const List = block.kind === 'bullets' ? 'ul' : 'ol'
    return (
      <List className="desc-list">
        {block.lines.map((line, at) => (
          <li key={at}>
            <Line text={line} context={context} />
          </li>
        ))}
      </List>
    )
  }
  const lines = block.lines.map((line, at) => (
    <Fragment key={at}>
      {at > 0 && <br />}
      <Line text={line} context={context} />
    </Fragment>
  ))
  return block.kind === 'callout' ? (
    <blockquote className="desc-callout">{lines}</blockquote>
  ) : (
    <div className={lead ? 'desc-p desc-lead' : 'desc-p'}>{lines}</div>
  )
}

/** The author's text drawn (v1's descriptionHtml); only elements are built from it, never markup. */
export function DescriptionText({ text, context }: { text: string; context: DescriptionContext }) {
  return blocksOf(text).map((block, at) => (
    <BlockView key={at} block={block} lead={at === 0} context={context} />
  ))
}
