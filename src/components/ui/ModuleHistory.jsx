import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, History, LoaderCircle, RefreshCw } from 'lucide-react'
import { makeRequest } from '@/api/httpClient'
import { capitalize, formatString } from '@/utils/common'
const EMPTY_CONTEXT = Object.freeze({})

const getValue = (source, path) => {
  if (!path) return undefined
  return String(path)
    .split('.')
    .reduce((value, key) => value?.[key], source)
}

const getHistoryRows = (response, responsePath) => {
  const result = responsePath
    ? getValue(response, responsePath)
    : response?.data?.history ?? response?.data?.data ?? response?.data

  if (Array.isArray(result)) return result
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result?.history)) return result.history
  return []
}

const formatValue = (value, format) => {
  if (value === null || value === undefined || value === '') return '—'

  if (format === 'date' || format === 'datetime') {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      ...(format === 'datetime' ? { timeStyle: 'short' } : {})
    }).format(date)
  }

  if (format === 'currency') {
    const amount = Number(value)
    if (!Number.isFinite(amount)) return String(value)
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount)
  }

  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const buildEndpoint = (endpoint, recordId, context) => {
  if (typeof endpoint === 'function') return endpoint({ recordId, context })
  return String(endpoint || '').replaceAll(
    ':id',
    encodeURIComponent(recordId ?? '')
  )
}

function ModuleHistory ({
  config,
  recordId,
  context = EMPTY_CONTEXT,
  enabled = true,
  refreshKey = 0,
  className = ''
}) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const requestIdRef = useRef(0)

  const loadHistory = useCallback(async () => {
    const requestId = ++requestIdRef.current
    if (
      !enabled ||
      !config?.api?.endpoint ||
      recordId === null ||
      recordId === undefined ||
      recordId === ''
    ) {
      setRows([])
      setLoading(false)
      setError('')
      return
    }

    setLoading(true)
    setError('')

    try {
      const { api = {} } = config
      const response = await makeRequest(
        buildEndpoint(api.endpoint, recordId, context),
        {
          method: api.method || 'GET',
          params:
            typeof api.params === 'function'
              ? api.params({ recordId, context })
              : api.params,
          body:
            typeof api.body === 'function'
              ? api.body({ recordId, context })
              : api.body
        }
      )

      if (
        response?.success === false ||
        (response?.status && response.status >= 400)
      ) {
        throw new Error(response.message || 'History could not be loaded')
      }

      if (requestId === requestIdRef.current) {
        setRows(getHistoryRows(response, api.responsePath))
      }
    } catch (requestError) {
      if (requestId === requestIdRef.current) {
        setRows([])
        setError(requestError?.message || 'History could not be loaded')
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false)
    }
  }, [config, context, enabled, recordId])

  useEffect(() => {
    loadHistory()
    return () => {
      requestIdRef.current += 1
    }
  }, [loadHistory, refreshKey])

  const rowConfig = config?.row || {}
  const fields = config?.fields || []
  const title = config?.title || 'History'

  return (
    <section
      className={`flex min-h-0 flex-col rounded-xs border-l border-l-slate-200 bg-white ${className}`}
    >
      <header className='flex items-center justify-between border-b border-slate-100 px-3 py-2.5'>
        <div className='flex items-center gap-2'>
          <History size={16} className='text-slate-500' />
          <h3 className='text-sm font-semibold text-slate-800'>{title}</h3>
          {!loading && (
            <span className='text-xs text-slate-400'>({rows.length})</span>
          )}
        </div>
        <button
          type='button'
          onClick={loadHistory}
          disabled={loading}
          className='rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50'
          aria-label='Refresh history'
          title='Refresh history'
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </header>

      <div className='min-h-0 flex-1 space-y-3 overflow-y-auto p-3 scrollbar-thin'>
        {loading && rows.length === 0 && (
          <div className='flex items-center justify-center gap-2 py-8 text-sm text-slate-500'>
            <LoaderCircle size={16} className='animate-spin' />
            Loading history...
          </div>
        )}

        {!loading && error && (
          <div className='flex items-start gap-2 rounded-md border border-red-100 bg-red-50 p-3 text-sm text-red-700'>
            <AlertCircle size={16} className='mt-0.5 shrink-0' />
            <div>
              <p>{error}</p>
              <button
                type='button'
                className='mt-1 font-medium underline'
                onClick={loadHistory}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {!loading && !error && rows.length === 0 && (
          <p className='py-8 text-center text-sm text-slate-500'>
            {config?.emptyMessage || 'No history found'}
          </p>
        )}

        {rows.map((item, index) => {
          const titleText = capitalize(`${getValue(item, rowConfig.titleKey)}`)
          const actor = getValue(item, rowConfig.actorKey)
          const date = getValue(item, rowConfig.dateKey)
          const description = `${formatString(item.field_name)} \n${
            item.old_label || ''
          }   to ${item.new_label}`
          const itemKey =
            getValue(item, rowConfig.idKey) ||
            `${recordId}-${date || 'history'}-${index}`

          return (
            <article
              key={itemKey}
              className='relative border-l-2 border-slate-200 pb-1 pl-4 last:border-transparent'
            >
              <span className='absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white' />
              <div className='flex flex-wrap items-start justify-between gap-x-2 gap-y-1'>
                <h4 className='text-sm font-semibold text-slate-800'>
                  {formatValue(titleText)}
                </h4>
                {date && (
                  <time className='text-xs text-slate-500'>
                    {formatValue(date, rowConfig.dateFormat || 'datetime')}
                  </time>
                )}
              </div>
              {actor && (
                <p className='mt-0.5 text-xs text-slate-500'>
                  By {formatValue(actor)}
                </p>
              )}
              {description && (
                <p className='mt-1 whitespace-pre-wrap text-justify text-sm text-slate-700 bg-gray-50 p-1 rounded-sm'>
                  <span>{formatString(item.field_name)}</span>
                  <br />
                  <span className='line-through bg-orange-100'>
                    {formatString(item.old_label)}
                  </span>
                  {item.new_label && ' to '}
                  <span className='bg-green-100'>
                    {formatString(item.new_label)}
                  </span>
                </p>
              )}

              {fields.length > 0 && (
                <dl className='mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2'>
                  {fields.map(field => {
                    const fromValue = field.fromKey
                      ? getValue(item, field.fromKey)
                      : undefined
                    const toValue = field.toKey
                      ? getValue(item, field.toKey)
                      : undefined
                    const value = field.key
                      ? getValue(item, field.key)
                      : undefined
                    const hasValue =
                      field.fromKey || field.toKey
                        ? fromValue !== undefined || toValue !== undefined
                        : value !== undefined

                    if (!hasValue) return null

                    return (
                      <div
                        key={field.label}
                        className='rounded bg-slate-50 px-2 py-1.5'
                      >
                        <dt className='text-[11px] font-medium text-slate-500'>
                          {field.label}
                        </dt>
                        <dd className='mt-0.5 break-words text-xs text-slate-800'>
                          {field.fromKey || field.toKey ? (
                            <>
                              {formatValue(fromValue, field.format)}{' '}
                              <span className='px-1 text-slate-400'>
                                {'\u2192'}
                              </span>{' '}
                              {formatValue(toValue, field.format)}
                            </>
                          ) : (
                            formatValue(value, field.format)
                          )}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ModuleHistory
