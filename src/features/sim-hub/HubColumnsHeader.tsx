import { TextInput } from '@/ui'

type Props = {
  query: string
  onQuery: (next: string) => void
  /** what the date column tells */
  date?: string
}

export function HubColumnsHeader({ query, onQuery, date = 'Edited' }: Props) {
  return (
    <div className="hubr-cols">
      <span className="hubr-search">
        <TextInput
          label="Search rotations"
          isLabelHidden
          placeholder="Search id, name, author, character"
          value={query}
          hasClear
          onChange={onQuery}
        />
      </span>
      <span className="hubr-cols-spacer" />
      <span className="hubr-time">Time</span>
      <span className="hubr-date">{date}</span>
      <span className="hubr-dps">DPS</span>
    </div>
  )
}
