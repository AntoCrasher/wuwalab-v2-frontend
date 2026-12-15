const REVEALED = 'data-revealed'

const rowAt = (number: number): HTMLElement | null =>
  document.querySelector(`.rot-table-wrap [data-row="${number - 1}"]`)

/** The window's height the rows can be seen in: under the stuck table head, above the docked timeline. */
export function openSpan(): { top: number; bottom: number } {
  const head = document.querySelector<HTMLElement>('.rot-header')
  const dock = document.querySelector('.sim-dock')?.getBoundingClientRect()
  const box = head?.getBoundingClientRect()
  // where the head sits once stuck, not where it is now: scrolling moves it
  const scale =
    head === null || box === undefined || head.offsetHeight === 0 ? 1 : box.height / head.offsetHeight
  const stuck = head === null ? 0 : Number.parseFloat(getComputedStyle(head).top) || 0
  return { top: stuck * scale + (box?.height ?? 0), bottom: dock?.top ?? window.innerHeight }
}

/** Scrolls the rows (the table's numbers) to the middle of what is seen of the table and pulses them, as v1. */
export function revealRows(from: number, to: number = from) {
  const rows = Array.from({ length: to - from + 1 }, (_, at) => rowAt(from + at)).filter(
    (row) => row !== null,
  )
  const start = rows[0]?.getBoundingClientRect().top
  const end = rows.at(-1)?.getBoundingClientRect().bottom
  if (start === undefined || end === undefined) {
    return
  }
  const { top, bottom } = openSpan()
  // a stretch taller than the view starts at its first row
  const off = end - start <= bottom - top ? (start + end) / 2 - (top + bottom) / 2 : start - top
  window.scrollBy({ top: off, behavior: 'smooth' })
  for (const row of rows) {
    row.setAttribute(REVEALED, '')
    row.addEventListener('animationend', () => row.removeAttribute(REVEALED), { once: true })
  }
}
