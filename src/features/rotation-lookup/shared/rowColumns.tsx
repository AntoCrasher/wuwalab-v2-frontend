import type { TableColumn } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import type { Cast } from './cast'
import { RowTags } from './RowTags'
import { teamColumns } from './teamColumns'

/** The team columns of the lookup's own tabs: every tag a rotation has. */
export const rowColumns = <Row extends LookupRow>(
  cast: Cast,
  onOpen: (id: number) => void,
): TableColumn<Row>[] => teamColumns<Row>(cast, onOpen, (row) => <RowTags row={row} cast={cast} />)
