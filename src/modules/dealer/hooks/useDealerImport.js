import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { importTallyDealers, syncDealerCreditLimits } from '../data/dealer.service'

export function useDealerImport (onImported, creditOnly) {
  const request = creditOnly ? syncDealerCreditLimits : importTallyDealers
  const [rows, setRows] = useState([])
  const [source, setSource] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('')
  const [tab, setTab] = useState('All')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function refresh () {
    setLoading(true)
    setError('')
    setRows([])
    setSelected(new Set())
    setGroup('')
    setTab('All')
    setSearch('')
    try {
      const res = await request()
      if (!res.success) throw new Error(res.message)
      setSource(res.source)
      setRows(res.data.map(row => ({
        ...row,
        status: creditOnly ? (!row.issue ? 'Changed' : row.issue === 'Unchanged' ? 'Unchanged' : 'Conflict')
          : row.issue ? (row.issue === 'Existing' ? 'Existing' : 'Conflict')
          : row.data.assigned_salesman ? 'Mapped' : 'Unassigned'
      })))
    } catch (err) {
      setError(err.message || 'Unable to load Tally dealers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  const groups = [...new Set(rows.map(row => row.group))].sort()
  const query = search.trim().toLowerCase()
  const filtered = rows.filter(row =>
    (!group || row.group === group) &&
    [row.data.name, row.data.code, row.group, row.salesman].join(' ').toLowerCase().includes(query)
  )
  const visible = filtered.filter(row => tab === 'All' || row.status === tab)
  const eligible = visible.filter(row => !row.issue)
  const unassigned = rows.filter(row => selected.has(row.id) && !row.data.assigned_salesman).length

  function toggle (items, checked) {
    const next = new Set(selected)
    for (const row of items) {
      if (checked) next.add(row.id)
      else next.delete(row.id)
    }
    setSelected(next)
  }

  async function save () {
    if (saving || !selected.size) return
    setSaving(true)
    setError('')
    try {
      const res = await request({ selected: [...selected] })
      if (!res.success) throw new Error(res.message)
      toast.success(res.message)
      onImported()
    } catch (err) {
      setError(err.message || 'Unable to import dealers.')
    } finally {
      setSaving(false)
    }
  }

  return {
    source, groups, group, setGroup, search, setSearch, tab, setTab,
    filtered, visible, eligible, selected, unassigned, toggle, save,
    loading, saving, error, refresh
  }
}
