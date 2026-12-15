import {
  CharacterIcon,
  EditorCard,
  EditorList,
  EditorSlot,
  EditorStat,
  Facts,
  TermBadge,
  useTerms,
} from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const COLOR = '#cea0f2'
const FACTS = [
  { label: 'ID', value: '1512' },
  { label: 'Base ATK', value: '287.5' },
  { label: 'Base HP', value: '16712.5' },
]

/** The admin editors' shared pieces: the card every admin page lists its entities in, and the facts list. */
export function EditorKitSection() {
  const { lists } = useTerms()
  const first = (list: string) => lists.find((group) => group.list === list)?.terms[0]?.id
  return (
    <Section
      title="Editor kit"
      note="A card per item: a header in the item's color with its icon, name, tags in aligned columns and a count; opened, a strip of figures, then the item's own sections."
    >
      <div className="sg-wide">
        <EditorList>
          <EditorCard
            color={COLOR}
            name="Sample"
            icon={<CharacterIcon icon={null} name="Sample" size={22} />}
            tags={
              <>
                <EditorSlot kind="attr">
                  <TermBadge list="element" id={first('element')} />
                </EditorSlot>
                <EditorSlot kind="weapon">
                  <TermBadge list="weapon_type" id={first('weapon_type')} />
                </EditorSlot>
              </>
            }
            count="18 abilities"
          >
            <div className="ce-summary">
              <EditorStat label="ID">1512</EditorStat>
              <EditorStat label="ATK">287.5</EditorStat>
              <EditorStat label="HP">16712.5</EditorStat>
            </div>
          </EditorCard>
        </EditorList>
      </div>
      <Specimen label="Facts">
        <Facts facts={FACTS} />
      </Specimen>
    </Section>
  )
}
