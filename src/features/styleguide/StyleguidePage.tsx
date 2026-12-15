import { AdminBack, PageHeader, VStack } from '@/ui'
import { ButtonsSection } from './ButtonsSection'
import { ChipsSection } from './ChipsSection'
import { EditorKitSection } from './EditorKitSection'
import { FeedbackSection } from './FeedbackSection'
import { FormsSection } from './FormsSection'
import { RowFieldsSection } from './RowFieldsSection'
import { TableSection } from './TableSection'
import { TermsSection } from './TermsSection'
import { TypeSection } from './TypeSection'
import './styleguide.css'

/** v1's styleguide: every src/ui control in its variants, sizes and states. A new control is added here first. */
export function StyleguidePage() {
  return (
    <div className="container">
      <VStack gap={8} paddingBlock={6}>
        <AdminBack />
        <PageHeader kicker="Admin · Design" title="Styleguide">
          Every control from src/ui, the game-term badges and the editors' kit. A page uses only what is shown
          here; a new control is added here first.
        </PageHeader>
        <ButtonsSection />
        <ChipsSection />
        <FormsSection />
        <RowFieldsSection />
        <TermsSection />
        <EditorKitSection />
        <TableSection />
        <FeedbackSection />
        <TypeSection />
      </VStack>
    </div>
  )
}
