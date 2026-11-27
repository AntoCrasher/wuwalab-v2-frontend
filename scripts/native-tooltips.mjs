// Native browser tooltips (a `title` attribute on a DOM element) are not allowed: every hover hint is Astryx's
// `Tooltip` from src/ui. A component's own `title` prop (PageHeader, CharTooltip) is not a tooltip and passes.
// Run on its own it checks all of src (npm run check:tooltips); the edit hook checks the file just edited.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

/** @returns {string[]} `file:line <tag title=...>` for each native tooltip in the file */
export function nativeTooltips(path) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const found = []
  const visit = (node) => {
    if (ts.isJsxAttribute(node) && node.name.getText(source) === 'title') {
      const tag = node.parent.parent.tagName.getText(source)
      // an intrinsic element starts lower case (div, a, button, svg); a component upper case
      if (/^[a-z]/.test(tag)) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
        found.push(`${path}:${line + 1} <${tag} title=...>`)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

function tsxFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? tsxFiles(path) : entry.name.endsWith('.tsx') ? [path] : []
  })
}

if (import.meta.url === `file:///${process.argv[1]?.replaceAll('\\', '/')}`) {
  const found = tsxFiles('src').flatMap(nativeTooltips)
  if (found.length > 0) {
    console.error(
      `Native tooltips found: use Tooltip from src/ui instead of a title attribute.\n${found.join('\n')}`,
    )
    process.exit(1)
  }
}
