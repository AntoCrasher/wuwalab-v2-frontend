/**
 * A rotation's description as its author writes it (v1's lib/rotationDescription), read into blocks: # ## ### headings,
 * - and 1. lists, > callouts, paragraphs.
 */
export type Block =
  | { kind: 'heading'; level: 1 | 2 | 3; text: string }
  | { kind: 'paragraph' | 'callout' | 'bullets' | 'numbered'; lines: string[] }

/** A block's text in pieces: plain, styled, a team member's name, a number, or a link to rows (`to` null: one row). */
export type Piece =
  | { kind: 'text' | 'number'; text: string }
  | { kind: 'name'; text: string; color: string }
  | { kind: 'bold' | 'italic' | 'boldItalic'; pieces: Piece[] }
  | { kind: 'rows'; from: number; to: number | null }

export type NamedColor = { name: string; color: string }

type Lines = Extract<Block, { lines: string[] }>

const LINE_KINDS: [Lines['kind'], RegExp][] = [
  ['callout', /^>\s?(.*)$/],
  ['bullets', /^\s*[-*•]\s+(.+)$/],
  ['numbered', /^\s*\d+[.)]\s+(.+)$/],
]

function lineOf(line: string): { kind: Lines['kind']; text: string } {
  for (const [kind, pattern] of LINE_KINDS) {
    const text = pattern.exec(line)?.[1]
    if (text !== undefined) {
      return { kind, text }
    }
  }
  return { kind: 'paragraph', text: line.trim() }
}

export function blocksOf(text: string): Block[] {
  const blocks: Block[] = []
  let open = null as Lines | null
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd()
    const heading = /^(#{1,3})\s+(.+)$/.exec(line)
    if (line.trim() === '') {
      open = null
    } else if (heading !== null) {
      blocks.push({
        kind: 'heading',
        level: (heading[1] ?? '').length as 1 | 2 | 3,
        text: heading[2] ?? '',
      })
      open = null
    } else {
      const read = lineOf(line)
      if (open?.kind !== read.kind) {
        open = { kind: read.kind, lines: [] }
        blocks.push(open)
      }
      open.lines.push(read.text)
    }
  }
  return blocks
}

const NUMBER = String.raw`(?<![\w.])\d+(?:[.,]\d+)*(?:f|%|s|k|m|x)?(?!\w)`
// the triple first: read as bold, ***both*** would take "*both" and leave a stray asterisk
const STYLED = /\*\*\*(?!\s)(.+?)(?<!\s)\*\*\*|\*\*(.+?)\*\*|\*(?!\s)(.+?)(?<!\s)\*|#(\d+)(?:[-–]#?(\d+))?/g

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)

/** Plain text with the team's names and the numbers picked out. */
function plainPieces(text: string, names: NamedColor[]): Piece[] {
  const known = new Map(names.map((one) => [one.name.toLowerCase(), one.color]))
  const longestFirst = [...known.keys()].filter((name) => name.length > 1).sort((a, b) => b.length - a.length)
  const named = longestFirst.map((name) => String.raw`(?<!\w)${escaped(name)}(?!\w)`)
  const pieces: Piece[] = []
  let at = 0
  for (const match of text.matchAll(new RegExp([...named, NUMBER].join('|'), 'gi'))) {
    const [found] = match
    const color = known.get(found.toLowerCase())
    pieces.push({ kind: 'text', text: text.slice(at, match.index) })
    pieces.push(color === undefined ? { kind: 'number', text: found } : { kind: 'name', text: found, color })
    at = match.index + found.length
  }
  return [...pieces, { kind: 'text', text: text.slice(at) }]
}

export function piecesOf(text: string, names: NamedColor[]): Piece[] {
  const pieces: Piece[] = []
  let at = 0
  for (const match of text.matchAll(STYLED)) {
    const [whole, boldItalic, bold, italic, from, to] = match
    pieces.push(...plainPieces(text.slice(at, match.index), names))
    const inner = boldItalic ?? bold ?? italic
    if (inner === undefined) {
      pieces.push(...rowPieces(whole, Number(from), to === undefined ? null : Number(to)))
    } else {
      const kind = boldItalic !== undefined ? 'boldItalic' : bold !== undefined ? 'bold' : 'italic'
      pieces.push({ kind, pieces: piecesOf(inner, names) })
    }
    at = match.index + whole.length
  }
  return [...pieces, ...plainPieces(text.slice(at), names)]
}

/** A stretch that runs backwards (#12-3) links its first row only. */
function rowPieces(whole: string, from: number, to: number | null): Piece[] {
  return to !== null && to <= from
    ? [
        { kind: 'rows', from, to: null },
        { kind: 'text', text: whole.slice(`#${from}`.length) },
      ]
    : [{ kind: 'rows', from, to }]
}
