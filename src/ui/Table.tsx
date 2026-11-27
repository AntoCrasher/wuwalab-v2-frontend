import { Table as AstryxTable, type TableColumn, type TableProps } from '@astryxdesign/core/Table'

/**
 * Astryx's Table without its native header tooltips: a header given as plain text gets `title` set to it (BaseTable.js,
 * `headerTitleProp`), and a native tooltip is not allowed here. The same text in a span is not plain text, so it gets
 * none. Import Table from src/ui, never from Astryx (the tooltip check says so).
 */
export function Table<T extends Record<string, unknown>>(props: TableProps<T>) {
  const columns = props.columns?.map((column): TableColumn<T> =>
    typeof column.header === 'string' ? { ...column, header: <span>{column.header}</span> } : column,
  )
  return <AstryxTable {...props} {...(columns === undefined ? {} : { columns })} />
}
