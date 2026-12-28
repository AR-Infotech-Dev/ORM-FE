import { useEffect, useMemo, useState } from 'react'
import { getUserGroups } from '../data/users.service'
import { usersModuleSchema } from '../data/module.schema'

export function useUserGroups (form, userId, setFormData) {
  const { company_id, roleID, reference_module } = form
  const [groups, setGroups] = useState(null)
  const [managers, setManagers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const refresh = () => setRevision(n => n + 1)

  useEffect(() => {
    let active = true
    setGroups(null)
    setError('')
    if (!company_id || !roleID || reference_module === 'dealer') {
      setLoading(false)
      return
    }
    setLoading(true)
    getUserGroups({ company_id, roleID, user_id: userId })
      .then(res => {
        if (!active) return
        if (!res.success) throw new Error(res.message)
        setManagers(res.managers || [])
        setGroups(res.data)
      })
      .catch(err => {
        if (active) setError(err.message || 'Could not load groups.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [company_id, roleID, userId, reference_module, revision])

  const managerOptions = useMemo(() => managers.map(manager => ({
    value: manager.user_id,
    label: manager.name
  })), [managers])

  const options = useMemo(() => {
    if (!groups) return []
    const byId = new Map(groups.map(group => [group.group_id, group]))
    return groups.map(group => {
      const names = []
      const seen = new Set()
      let current = group
      while (current && !seen.has(current.group_id)) {
        seen.add(current.group_id)
        names.unshift(current.group_name)
        current = byId.get(current.parent_group_id)
      }
      const disabled = !!group.assigned_user_id && Number(group.assigned_user_id) !== Number(userId)
      const owner = disabled ? ' - Assigned to ' + (group.assigned_name || 'another user') : ''
      return {
        value: group.group_id,
        parent_group_id: group.parent_group_id,
        treeLabel: group.group_name + owner,
        label: names.join(' \u203a ') + owner,
        disabled
      }
    }).sort((a, b) => a.label.localeCompare(b.label))
  }, [groups, userId])

  useEffect(() => {
    if (!groups || !userId) return
    const ids = groups
      .filter(group => Number(group.assigned_user_id) === Number(userId))
      .map(group => group.group_id)
    setFormData(current => ({ ...current, tally_group: ids.join(',') }))
  }, [groups, userId, setFormData])

  const waiting = !company_id || !roleID
  const placeholder = waiting
    ? 'Select company and user role first'
    : loading
    ? 'Loading Tally groups...'
    : options.length
    ? 'Search by group or area'
    : 'Sync groups from Dealers first'
  const sections = usersModuleSchema.form.sections.map(section => ({
    ...section,
    fields: section.fields.map(field =>
      field.name === 'reporting_to' && groups
        ? {
            ...field,
            config: { ...field.config, remoteSearch: false, localOptions: managerOptions, onRefresh: refresh }
          }
        : field.name !== 'tally_group'
        ? field
        : {
            ...field,
            visibleWhen: () => !!groups || (!userId && (waiting || loading)),
            disabled: waiting || loading || !options.length || (!!userId && form.status !== 'active' && !form.tally_group),
            config: {
              ...field.config,
              localOptions: options,
              onRefresh: refresh,
              placeholder
            }
          }
    )
  }))
  return { sections, loading, error, refresh, enabled: !!groups }
}
