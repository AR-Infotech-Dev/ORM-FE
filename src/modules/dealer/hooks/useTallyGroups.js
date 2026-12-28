import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { syncDealerGroups } from '../data/dealer.service'

export function useTallyGroups (onClose) {
  const [groups, setGroups] = useState([])
  const [source, setSource] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [collapsed, setCollapsed] = useState(new Set())
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function refresh () {
    setLoading(true)
    setError('')
    setGroups([])
    setSelected(new Set())
    setCollapsed(new Set())
    setSearch('')
    try {
      const res = await syncDealerGroups()
      if (!res.success) throw new Error(res.message)
      setGroups(res.data)
      setSource(res.source)
    } catch (err) {
      setError(err.message || 'Could not load Tally groups.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const query = search.trim().toLowerCase()
  const parents = new Set(groups.map(group => group.parent))
  const matches = new Set(
    groups
      .filter(group => group.name.toLowerCase().includes(query))
      .flatMap(group => [...group.path, group.name])
  )
  const visible = groups.filter(group =>
    query
      ? matches.has(group.name)
      : !group.path.some(name => collapsed.has(name))
  )

  function toggleGroup ({ name, path }, checked) {
    const next = new Set(selected)
    if (checked) path.forEach(parent => next.add(parent))
    groups.forEach(group => {
      if (group.name === name || group.path.includes(name)) {
        if (checked) next.add(group.name)
        else next.delete(group.name)
      }
    })
    setSelected(next)
  }

  function toggleBranch (name) {
    const next = new Set(collapsed)
    if (next.has(name)) next.delete(name)
    else next.add(name)
    setCollapsed(next)
  }

  async function save () {
    setSaving(true)
    setError('')
    try {
      const rows = groups
        .filter(group => selected.has(group.name))
        .map(({ name, parent }) => ({ name, parent }))
      const res = await syncDealerGroups({ selected: rows, source })
      if (!res.success) throw new Error(res.message)
      toast.success(res.message)
      onClose()
    } catch (err) {
      setError(err.message || 'Unable to sync selected groups.')
    } finally {
      setSaving(false)
    }
  }

  return {
    groups,
    visible,
    parents,
    selected,
    setSelected,
    collapsed,
    toggleBranch,
    toggleGroup,
    search,
    setSearch,
    loading,
    saving,
    error,
    refresh,
    save,
    source
  }
}
