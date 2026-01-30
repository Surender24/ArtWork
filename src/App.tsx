import { useEffect, useRef, useState } from 'react'
import { DataTable, DataTablePageEvent } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { OverlayPanel } from 'primereact/overlaypanel'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'

type Artwork = {
  id: number
  title: string
  place_of_origin: string
  artist_display: string
  inscriptions: string
  date_start: number
  date_end: number
}

export default function App() {
  const [data, setData] = useState<Artwork[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [inputCount, setInputCount] = useState('')
  const overlay = useRef<OverlayPanel>(null)

  const rows = 12

  useEffect(() => {
    fetch(`https://api.artic.edu/api/v1/artworks?page=${page + 1}`)
      .then(r => r.json())
      .then(r => {
        setData(r.data)
        setTotal(r.pagination.total)
      })
  }, [page])

  const selection = data.filter(d => selectedIds.has(d.id))

  return (
    <div className="app-container">
      <div className="top-bar">
        <span>Selected: {selectedIds.size}</span>
        <Button label="Custom Select" onClick={(e) => overlay.current?.toggle(e)} />
      </div>

      <OverlayPanel ref={overlay}>
        <div className="overlay-content">
          <InputText value={inputCount} onChange={e => setInputCount(e.target.value)} />
          <Button onClick={() => {
            const n = parseInt(inputCount)
            if (n > 0) {
              const ids = new Set(selectedIds)
              data.slice(0, n).forEach(d => ids.add(d.id))
              setSelectedIds(ids)
            }
            setInputCount('')
            overlay.current?.hide()
          }} label="Apply" />
        </div>
      </OverlayPanel>

      <DataTable
        value={data}
        paginator
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
        rows={rows}
        totalRecords={total}
        first={page * rows}
        onPage={(e: DataTablePageEvent) => setPage(e.page ?? 0)}
        selection={selection}
        selectionMode="checkbox"
        dataKey="id"
        onSelectionChange={(e) => {
          const ids = new Set(selectedIds)
          e.value.forEach((row: Artwork) => ids.add(row.id))
          data.forEach(d => {
            if (!e.value.find((r: Artwork) => r.id === d.id)) ids.delete(d.id)
          })
          setSelectedIds(ids)
        }}
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>
    </div>
  )
}