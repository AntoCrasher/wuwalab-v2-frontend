/**
 * A buff's effect text (the backend's `BuffEffectText`): plain words, with a value that changes in braces, written as
 * arithmetic over `stacks` and `max` (its stack limit), or `X` for a value the sim does not work out yet.
 */
const VALUE = /\{([^{}]*)\}/g
const TOKEN = /\s*(\d+(?:\.\d+)?|stacks|max|[-+*/()])/y

type Vars = { stacks: number; max: number }

/** Recursive descent over + - * / ( ) and the two names; null when the text is not one. */
function evaluate(text: string, vars: Vars): number | null {
  const tokens: string[] = []
  TOKEN.lastIndex = 0
  while (TOKEN.lastIndex < text.trimEnd().length) {
    const match = TOKEN.exec(text)
    if (match === null) {
      return null
    }
    tokens.push(match[1] ?? '')
  }
  let at = 0
  const atom = (): number | null => {
    const token = tokens[at++]
    if (token === '(') {
      const value = sum()
      return tokens[at++] === ')' ? value : null
    }
    if (token === '-') {
      const value = atom()
      return value === null ? null : -value
    }
    if (token === 'stacks' || token === 'max') {
      return vars[token]
    }
    return token !== undefined && /^\d/.test(token) ? Number(token) : null
  }
  const product = (): number | null => {
    let value = atom()
    while (value !== null && (tokens[at] === '*' || tokens[at] === '/')) {
      const op = tokens[at++]
      const right = atom()
      value = right === null ? null : op === '*' ? value * right : value / right
    }
    return value
  }
  const sum = (): number | null => {
    let value = product()
    while (value !== null && (tokens[at] === '+' || tokens[at] === '-')) {
      const op = tokens[at++]
      const right = product()
      value = right === null ? null : op === '+' ? value + right : value - right
    }
    return value
  }
  const value = sum()
  return at === tokens.length ? value : null
}

function format(value: number): string {
  return String(Math.round(value * 100) / 100)
}

/** The effect with its values filled in at these stacks; `X` is `x` once the sim has it, a value that does not read stays as written. */
export function renderEffect(effect: string, stacks: number, max: number, x: number | null = null): string {
  return effect.replace(VALUE, (whole, inner: string) => {
    if (inner.trim() === 'X') {
      return x === null ? 'X' : format(x)
    }
    const value = evaluate(inner, { stacks, max })
    return value === null || !Number.isFinite(value) ? whole : format(value)
  })
}

/** Whether the effect's text changes with its stacks. */
export function readsStacks(effect: string): boolean {
  return [...effect.matchAll(VALUE)].some((match) => /\bstacks\b/.test(match[1] ?? ''))
}
