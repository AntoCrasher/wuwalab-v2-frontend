import { useState } from 'react'
import { GridCheck, GridNumber, GridSelect, GridText } from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const GENRES = ['basic', 'heavy', 'skill', 'liberation', 'intro', 'outro'].map((genre) => ({
  value: genre,
  label: genre,
}))

/** Inline row fields, from src/ui. */
export function RowFieldsSection() {
  const [name, setName] = useState('Intro: First Bloom')
  const [frames, setFrames] = useState(44)
  const [genre, setGenre] = useState('intro')
  const [isCastable, setIsCastable] = useState(true)
  return (
    <Section
      title="Row fields"
      note="GridText, GridNumber, GridSelect and GridCheck fill a grid cell, label hidden, for edit rows in the editors' grids."
    >
      <Specimen label="Row fields">
        <span className="sg-cell sg-cell--text">
          <GridText label="Name" value={name} onChange={setName} />
        </span>
        <span className="sg-cell sg-cell--number">
          <GridNumber label="Frames" value={frames} onChange={setFrames} />
        </span>
        <span className="sg-cell sg-cell--select">
          <GridSelect label="Genre" value={genre} options={GENRES} onChange={setGenre} />
        </span>
        <span className="sg-cell">
          <GridCheck label="Castable" value={isCastable} onChange={setIsCastable} />
        </span>
      </Specimen>
    </Section>
  )
}
