import { useEffect, useState } from 'react'
import {
  saveTallyItemCode,
  getTallyStockPreview,
  importTallyProducts
} from '../data/products.service'

export function useTallyImport (isOpen, companyId) {
  const [state, setState] = useState({
    loading: false,
    result: null,
    error: ''
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isOpen) {
      setState({ loading: false, result: null, error: '' })
      return
    }
    let active = true
    setState({ loading: true, result: null, error: '' })

    async function load () {
      try {
        const result = await getTallyStockPreview()
        if (!active) return
        if (!result?.success || !Array.isArray(result.data)) {
          throw new Error(result?.message || 'Unable to load stock items.')
        }
        setState({ loading: false, result, error: '' })
      } catch (error) {
        if (active)
          setState({ loading: false, result: null, error: error.message })
      }
    }
    load()
    return () => {
      active = false
    }
  }, [isOpen, companyId, attempt])

  const [saving, setSaving] = useState(false)
  async function saveCode (key) {
    setSaving(true)
    try {
      const response = await saveTallyItemCode(key)
      if (!response?.success) throw new Error(response?.message || 'Unable to save item code.')
      setState(current => ({
        ...current,
        error: '',
        result: {
          ...current.result,
          data: current.result.data.map(item =>
            item.key === key ? { ...item, canSaveCode: false } : item
          )
        }
      }))
      return true
    } catch (error) {
      setState(current => ({ ...current, error: error.message }))
      return false
    } finally {
      setSaving(false)
    }
  }

  async function save (selected, assignments) {
    setSaving(true)
    try {
      const result = await importTallyProducts({
        items: [...selected].map(key => ({
          key,
          product_type: Number(assignments[key].product_type),
          product_unit: Number(assignments[key].product_unit)
        }))
      })
      if (!result?.success)
        throw new Error(result?.message || 'Unable to import products.')
      return true
    } catch (error) {
      setState(current => ({ ...current, error: error.message }))
      return false
    } finally {
      setSaving(false)
    }
  }

  return {
    ...state,
    saving,
    saveCode,
    save,
    reload: () => setAttempt(current => current + 1)
  }
}
