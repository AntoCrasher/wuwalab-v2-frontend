import { Tab, TabList, TextArea, useUrlParam } from '@/ui'
import type { RotationInfo } from '../save/rotationInfo'
import { DescriptionHelp } from './DescriptionHelp'
import { DescriptionPreview, type DescribedRotation } from './DescriptionPreview'
import './description.css'

const DESCRIPTION_MAX = 20_000

type Mode = 'write' | 'preview'
const MODES: readonly Mode[] = ['write', 'preview']

type Props = DescribedRotation & { info: RotationInfo; onChange: (description: string) => void }

/** v1's description: written as plain text with a little formatting, or previewed (`?desc=preview`). */
export function DescriptionField({ onChange, ...shown }: Props) {
  const [mode, setMode] = useUrlParam<Mode>('desc', 'write', MODES)
  return (
    <section>
      <div className="desc-tabs">
        <span className="field-label">Description</span>
        <TabList value={mode} onChange={(next) => setMode(next as Mode)} size="sm" hasDivider={false}>
          <Tab value="write" label="Write" />
          <Tab value="preview" label="Preview" />
        </TabList>
        <DescriptionHelp />
      </div>
      {mode === 'preview' ? (
        <DescriptionPreview {...shown} />
      ) : (
        <div className="desc-input">
          <TextArea
            label="Description"
            isLabelHidden
            width="100%"
            rows={14}
            maxLength={DESCRIPTION_MAX}
            htmlMaxLength={DESCRIPTION_MAX}
            placeholder="Explain the rotation. A blank line starts a new paragraph; #12 links row 12."
            value={shown.info.description}
            onChange={onChange}
          />
        </div>
      )}
    </section>
  )
}
