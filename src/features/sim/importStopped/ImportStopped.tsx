import { cancelColor } from '@/lib/sim/cancelNames'
import type { ImportedMember } from '@/lib/sim/runImport'
import { Button, Dialog, Heading, HStack, Text, VStack } from '@/ui'
import { CaseBar } from './CaseBar'
import { casesOf, typeLine, whyStopped, type StoppedCase, type StoppedImport } from './stoppedCases'
import './importStopped.css'

const WIDTH = 620

function nameOf(team: ImportedMember[], character: number): string {
  return team.find((member) => member.character === character)?.name ?? String(character)
}

type CaseProps = { one: StoppedCase; team: ImportedMember[]; clock: (frame: number) => number }

function Case({ one, team, clock }: CaseProps) {
  const { character, ability, type, cut } = one
  return (
    <li className="stopped-case">
      <div className="stopped-head">
        <span className="stopped-name">
          {nameOf(team, character)} · {ability}
        </span>
        <span className="stopped-type" style={{ color: cancelColor(type) }}>
          {typeLine(type)}
        </span>
      </div>
      <p className="stopped-line">
        Canceled by <strong>{cut.by.ability}</strong> at <strong>{cut.next.toFixed(2)}f</strong>.{' '}
        {whyStopped(one)}
      </p>
      <CaseBar cut={cut} />
      <p className="stopped-when">
        Recording: {clock(cut.start).toFixed(2)}f to {clock(cut.start + cut.next).toFixed(2)}f on the local
        game clock · {cut.start.toFixed(2)}f real time
      </p>
    </li>
  )
}

/** Where the cuts are turned on: each character's cancels, and its abilities for a JCC. */
function pagesOf(cases: StoppedCase[]): { character: number; jcc: boolean }[] {
  const pages = cases.map(({ character, type }) => ({ character, jcc: type === 'jcc' }))
  return pages.filter(
    (one, index) =>
      pages.findIndex((other) => other.character === one.character && other.jcc === one.jcc) === index,
  )
}

/** Why an import stopped: every recorded cancel whose type is turned off, what cut it, and when. */
export function ImportStopped({ blocked, team, clock, onClose }: StoppedImport & { onClose: () => void }) {
  const cases = casesOf(blocked)
  const pages = pagesOf(cases)
  return (
    <Dialog isOpen onOpenChange={(open) => (open ? undefined : onClose())} width={WIDTH} padding={5}>
      <VStack gap={3}>
        <Heading level={3}>Import stopped</Heading>
        <Text type="supporting">
          {cases.length === 1
            ? 'The recording has a cancel that is turned off for the ability. Turn it on, then import again.'
            : `The recording has ${cases.length} cancels that are turned off for their ability. Turn them on, then import again.`}
        </Text>
        <ul className="stopped-cases">
          {cases.map((one) => (
            <Case key={`${one.cut.row}:${one.type}`} one={one} team={team} clock={clock} />
          ))}
        </ul>
        <HStack gap={3} justify="between" align="center">
          <span className="stopped-links">
            {pages.map(({ character, jcc }) => (
              <a
                key={`${character}:${jcc}`}
                href={`/admin/${jcc ? 'abilities' : 'cancels'}?c=${character}`}
                target="_blank"
                rel="noreferrer"
              >
                {nameOf(team, character)}&apos;s {jcc ? 'abilities' : 'cancels'} ↗
              </a>
            ))}
          </span>
          <Button variant="primary" size="sm" label="Close" onClick={onClose} />
        </HStack>
      </VStack>
    </Dialog>
  )
}
