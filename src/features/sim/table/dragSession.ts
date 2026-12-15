import { openSpan } from './revealRows'

/** Pointer travel that makes a press a drag, v1's. */
const SLACK = 4
/** v1's edge scrolling: how near the edge of the open rows it starts, and its pixels a second at the edge. */
const ZONE = 120
const SPEED = 1200

const LINES = '.rot-table-wrap > .rot-row[data-row], .rot-table-wrap > .rot-row[data-marker]'

/** A gap between the table's lines: right above the line `at`, or right under it. */
export type DropPlace = { at: HTMLElement; side: 'above' | 'below' }

type Session = {
  /** the line pressed, shown faded under the pointer */
  line: HTMLElement
  /** whether a line is one of those dragged */
  isDragged: (line: HTMLElement) => boolean
  onDrop: (place: DropPlace) => void
}

const linesNow = () => [...document.querySelectorAll<HTMLElement>(LINES)]

/** The gap nearest the height: over or under the line it is on, by its halves. Nothing goes under the last, empty row. */
function placeAt(y: number): { place: DropPlace; shown: HTMLElement } | null {
  const lines = linesNow()
  let low = 0
  let high = lines.length - 1
  while (low < high) {
    const middle = (low + high + 1) >> 1
    if ((lines[middle]?.getBoundingClientRect().top ?? 0) <= y) {
      low = middle
    } else {
      high = middle - 1
    }
  }
  const at = lines[low]
  if (at === undefined) {
    return null
  }
  const box = at.getBoundingClientRect()
  const next = lines[low + 1]
  return next !== undefined && y >= box.top + box.height / 2
    ? { place: { at, side: 'below' }, shown: next }
    : { place: { at, side: 'above' }, shown: at }
}

/** The pixels to scroll this frame: faster the nearer the pointer is to the edge of the open rows. */
function scrollStep(y: number, { top, bottom }: ReturnType<typeof openSpan>, ms: number): number {
  const zone = Math.min(ZONE, (bottom - top) / 4)
  const up = Math.min(1, (top + zone - y) / zone)
  const down = Math.min(1, (y - bottom + zone) / zone)
  const push = up > 0 ? -up : Math.max(0, down)
  return (push * SPEED * ms) / 1000
}

/** The pressed line's copy under the pointer; lengths are in the page's own zoom (`useFitToWidth`). */
function ghostOf(line: HTMLElement, x: number, y: number) {
  const zoom = Number(document.documentElement.style.zoom) || 1
  const box = line.getBoundingClientRect()
  const ghost = line.cloneNode(true) as HTMLElement
  ghost.removeAttribute('data-row')
  ghost.removeAttribute('data-marker')
  ghost.classList.add('rot-row--ghost')
  ghost.style.width = `${box.width / zoom}px`
  // beside the rows, not among them: no row query finds it
  line.parentElement?.parentElement?.append(ghost)
  return {
    move: (toX: number, toY: number) => {
      ghost.style.transform = `translate(${(box.left + toX - x) / zoom}px, ${(box.top + toY - y) / zoom}px)`
    },
    remove: () => ghost.remove(),
  }
}

/** Over the page while a row is dragged: nothing under the pointer reacts, and the wheel still scrolls the page. */
function coverPage(): HTMLElement {
  const cover = document.createElement('div')
  cover.className = 'row-drag-cover'
  document.body.append(cover)
  return cover
}

/** A running drag, all on the page itself: the table is drawn again only once, by the drop. */
function running({ line, isDragged }: Session, start: MouseEvent) {
  const pointer = { x: start.clientX, y: start.clientY }
  const ghost = ghostOf(line, pointer.x, pointer.y)
  let found = placeAt(pointer.y)
  let last = performance.now()
  let frame = 0
  const step = (now: number) => {
    const span = openSpan()
    const by = scrollStep(pointer.y, span, now - last)
    last = now
    if (by !== 0) {
      window.scrollBy({ top: by, behavior: 'instant' })
    }
    ghost.move(pointer.x, pointer.y)
    const next = placeAt(Math.min(Math.max(pointer.y, span.top), span.bottom - 1))
    if (next?.shown !== found?.shown || found?.shown.dataset.drop === undefined) {
      found?.shown.removeAttribute('data-drop')
      next?.shown.setAttribute('data-drop', '')
    }
    found = next
    frame = requestAnimationFrame(step)
  }
  linesNow()
    .filter(isDragged)
    .forEach((one) => one.setAttribute('data-dragging', ''))
  const cover = coverPage()
  frame = requestAnimationFrame(step)
  return {
    move: (event: MouseEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
    },
    /** Ends it and gives the gap its line was last drawn at. */
    stop: (): DropPlace | null => {
      cancelAnimationFrame(frame)
      ghost.remove()
      cover.remove()
      for (const one of linesNow()) {
        one.removeAttribute('data-drop')
        one.removeAttribute('data-dragging')
      }
      return found?.place ?? null
    },
  }
}

/** Follows a press on a line's handle: past the slack it drags; let go, it drops; Escape gives it up. Returns that. */
export function followDrag(session: Session, pressed: MouseEvent): () => void {
  const listening = new AbortController()
  const { signal } = listening
  let drag: ReturnType<typeof running> | null = null
  const end = () => {
    listening.abort()
    const place = drag?.stop() ?? null
    drag = null
    return place
  }
  const onMove = (event: MouseEvent) => {
    if (event.buttons === 0) {
      // let go outside the window: the mouse up never reached the page
      end()
      return
    }
    const travel = Math.max(
      Math.abs(event.clientX - pressed.clientX),
      Math.abs(event.clientY - pressed.clientY),
    )
    if (drag === null && travel >= SLACK) {
      drag = running(session, pressed)
    }
    drag?.move(event)
  }
  const onUp = () => {
    const place = end()
    if (place !== null) {
      session.onDrop(place)
    }
  }
  document.addEventListener('mousemove', onMove, { signal })
  document.addEventListener('mouseup', onUp, { signal })
  document.addEventListener('selectstart', (event) => event.preventDefault(), { signal })
  document.addEventListener('keydown', (event) => event.key === 'Escape' && end(), { signal })
  return end
}
