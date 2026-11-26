/** Frame data numbers: 60 fps frames, always with one decimal (16.0f), as everywhere on the site. */
export function frames(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return '—'
  }
  return `${value.toFixed(1)}f`
}

export function span([start, end]: [number, number]): string {
  return `${frames(start)} → ${frames(end)}`
}

export function spans(list: [number, number][] | undefined): string {
  return list === undefined || list.length === 0 ? '—' : list.map(span).join(', ')
}

/** A game-unit number with thousands separators; dimmed by the caller when zero. */
export function units(value: number | null | undefined): string {
  return value === null || value === undefined
    ? '—'
    : value.toLocaleString('en-US', { maximumFractionDigits: 2 })
}
