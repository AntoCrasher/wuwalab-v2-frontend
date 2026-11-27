// Native browser tooltips (a `title` attribute on a DOM element) are not allowed: every hover hint is Astryx's
// `Tooltip` from src/ui. A component's own `title` prop (PageHeader, CharTooltip) is not a tooltip and passes.
// Astryx's Badge and Table set a native title themselves (a text label, a text header): they are imported from
// src/ui, whose wrappers turn it off, never from Astryx.
// Run on its own it checks all of src (npm run check:tooltips); the edit hook checks the file just edited.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

/** Astryx components that set a native title themselves, and the src/ui file that wraps each */
const WRAPPED = { Badge: 'src/ui/Badge.tsx', Table: 'src/ui/Table.tsx' }

/** `file:line` messages for an import that takes a wrapped component straight from Astryx (types and helpers pass) */
function astryxImports(path, node, source) {
  // an import, or a re-export (`export { Badge } from '@astryxdesign/core/Badge'`)
  const imports = ts.isImportDeclaration(node)
  const exports = ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined
  const module = imports || exports ? node.moduleSpecifier.getText(source).slice(1, -1) : ''
  const name = Object.keys(WRAPPED).find((one) => module === `@astryxdesign/core/${one}`)
  const named = imports ? node.importClause?.namedBindings : node.exportClause
  const typeOnly = imports ? node.importClause?.isTypeOnly : node.isTypeOnly
  if (
    name === undefined ||
    named === undefined ||
    typeOnly ||
    !(ts.isNamedImports(named) || ts.isNamedExports(named))
  ) {
    return []
  }
  const takes = named.elements.some(
    (element) => !element.isTypeOnly && (element.propertyName ?? element.name).getText(source) === name,
  )
  if (!takes || path.replaceAll('\\', '/').endsWith(WRAPPED[name])) {
    return []
  }
  const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
  return [`${path}:${line + 1} ${name} from Astryx (it sets a native title): import ${name} from src/ui`]
}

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
    found.push(...astryxImports(path, node, source))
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

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? sourceFiles(path) : /\.tsx?$/.test(entry.name) ? [path] : []
  })
}

if (import.meta.url === `file:///${process.argv[1]?.replaceAll('\\', '/')}`) {
  const found = sourceFiles('src').flatMap(nativeTooltips)
  if (found.length > 0) {
    console.error(
      `Native tooltips found: use Tooltip from src/ui instead of a title attribute.\n${found.join('\n')}`,
    )
    process.exit(1)
  }
}
