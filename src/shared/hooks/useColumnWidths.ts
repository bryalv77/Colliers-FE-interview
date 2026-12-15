import { useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { measureColumns, resolveColumnWidths } from '../lib/columnWidths'
import type { ColumnWidth, Measurement } from '../lib/columnWidths'

interface UseColumnWidthsResult {
  readonly containerRef: RefObject<HTMLDivElement | null>
  readonly tableRef: RefObject<HTMLTableElement | null>
  readonly widths: readonly ColumnWidth[] | null
  readonly resize: (key: string, width: number) => void
}

// `keys` and `rows` must keep their identity between renders: new ones measure again.
export function useColumnWidths(
  keys: readonly string[],
  rows: readonly unknown[],
): UseColumnWidthsResult {
  const containerRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLTableElement>(null)
  const [measurement, setMeasurement] = useState<Measurement | null>(null)
  const [chosen, setChosen] = useState<Readonly<Record<string, number | undefined>>>({})

  useLayoutEffect(() => {
    const container = containerRef.current
    const table = tableRef.current
    if (!container || !table) return

    const update = () => {
      const next = measureColumns(table, container)
      setMeasurement((current) =>
        JSON.stringify(current) === JSON.stringify(next) ? current : next,
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [keys, rows])

  return {
    containerRef,
    tableRef,
    widths: measurement && resolveColumnWidths(measurement, keys.map((key) => chosen[key])),
    resize: (key, width) => setChosen((current) => ({ ...current, [key]: width })),
  }
}
