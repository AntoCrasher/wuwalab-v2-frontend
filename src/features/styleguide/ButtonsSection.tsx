import { Button } from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const VARIANTS = [
  ['secondary', 'Default: outlined. Most buttons.'],
  ['ghost', 'Quiet: a darker edge. An action repeated on every row (Simulate, Delete).'],
  ['primary', 'Primary: solid gold. The one main action of a page or bar.'],
  ['destructive', 'Danger: removes or discards something.'],
  ['success', 'Success: green. Stores a new result.'],
  ['info', 'Info: blue. Republishes.'],
  ['inspect', 'Inspect: purple. Opens something to look at.'],
  ['accent', 'Accent: gold outline.'],
  ['discord', 'Discord: the sign-in and server buttons.'],
  ['support', 'Support: the Patreon button.'],
] as const

export function ButtonsSection() {
  return (
    <Section
      title="Buttons"
      note="Astryx Button in the site's button language: outlined, mono caps. Sizes sm (tables, dense bars), md (default), lg (a page's main call to action)."
    >
      {VARIANTS.map(([variant, what]) => (
        <Specimen key={variant} label={what}>
          <Button variant={variant} size="sm" label="Small" />
          <Button variant={variant} label="Medium" />
          <Button variant={variant} size="lg" label="Large" />
          <Button variant={variant} label="Disabled" isDisabled />
        </Specimen>
      ))}
    </Section>
  )
}
