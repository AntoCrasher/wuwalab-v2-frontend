import {
  BodySizeBadge,
  CharacterIcon,
  Diamond,
  GenderBadge,
  RarityBadge,
  TermBadge,
  UserAvatar,
  useSession,
  useTerms,
} from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const BODY_TYPES = ['FemaleS', 'FemaleMS', 'FemaleM', 'FemaleXL', 'MaleS', 'MaleMS', 'MaleM', 'MaleXL']
const SAMPLE_ICON = 'IconRoleHead256/T_IconRoleHead256_45_UI'

/** Game terms as every page draws them: the lists and colors of the color admin, never a page's own copy. */
export function TermsSection() {
  const { lists } = useTerms()
  const { user } = useSession()
  return (
    <Section
      title="Game terms and entities"
      note="TermBadge shows an element, weapon type, damage type, subtype, scaling, genre or buff source by its number, in the color set on the Colors page. Body type, rarity, icons and avatars have their own pieces."
    >
      {lists.map((group) => (
        <Specimen key={group.list} label={group.name}>
          {group.terms.map((term) =>
            group.list === 'weapon_rarity' ? (
              <RarityBadge key={term.id} rarity={term.id} />
            ) : (
              <TermBadge key={term.id} list={group.list} id={term.id} />
            ),
          )}
        </Specimen>
      ))}
      <Specimen label="Body type: gender, size">
        {BODY_TYPES.map((bodyType) => (
          <span key={bodyType} className="sg-pair">
            <GenderBadge bodyType={bodyType} />
            <BodySizeBadge bodyType={bodyType} />
          </span>
        ))}
      </Specimen>
      <Specimen label="Icon: boxed, bare, no image yet">
        <CharacterIcon icon={SAMPLE_ICON} name="Sample" />
        <CharacterIcon icon={SAMPLE_ICON} name="Sample" bare />
        <CharacterIcon icon={null} name="Sample" />
      </Specimen>
      <Specimen label="Avatar: picture, initials; the diamond">
        {user !== null && (
          <UserAvatar avatarUrl={user.avatarUrl} displayName={user.displayName} className="sg-avatar" />
        )}
        <UserAvatar avatarUrl={null} displayName="Sample User" className="sg-avatar" />
        <Diamond />
      </Specimen>
    </Section>
  )
}
