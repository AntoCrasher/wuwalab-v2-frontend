import { Heading, Text, Tooltip } from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const COLORS = [
  '--bg',
  '--surface',
  '--surface-2',
  '--surface-3',
  '--border',
  '--border-light',
  '--text',
  '--text-muted',
  '--text-dim',
  '--accent',
  '--green',
  '--red',
  '--yellow',
  '--cyan',
  '--orange',
  '--purple',
  '--pink',
  '--blue',
]

export function TypeSection() {
  return (
    <Section
      title="Colors and type"
      note="theme.css tokens; the theme maps Astryx's colors onto them. Body Albert Sans, numbers and labels IBM Plex Mono."
    >
      <Specimen label="Colors">
        {COLORS.map((color) => (
          <Tooltip key={color} content={color}>
            <span className="wl-sg-swatch" style={{ background: `var(${color})` }} />
          </Tooltip>
        ))}
      </Specimen>
      <Specimen label="Headings">
        <Heading level={1}>Title</Heading>
        <Heading level={2}>Section</Heading>
        <Heading level={3}>Card</Heading>
      </Specimen>
      <Specimen label="Text">
        <Text>Body</Text>
        <Text color="secondary">Secondary</Text>
        <Text type="supporting">Supporting</Text>
        <Text type="code">12,408,453</Text>
        <span className="wl-kicker">Kicker</span>
      </Specimen>
    </Section>
  )
}
