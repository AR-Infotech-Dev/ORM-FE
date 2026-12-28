import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, Folder, FolderOpen } from 'lucide-react'

function buildTree (options, parentKey) {
  const nodes = new Map(options.map(item => [
    String(item.value), { item, children: [] }
  ]))
  const roots = []
  for (const node of nodes.values()) {
    const { item } = node
    const parentId = item[parentKey] ?? item.original?.[parentKey]
    const parent = parentId == null ? null : nodes.get(String(parentId))
    if (parent && parent !== node) {
      node.parent = parent
      parent.children.push(node)
    } else roots.push(node)
  }
  return { nodes, roots }
}

export default function TreeOptions ({
  options, matches, parentKey, selected, multi, onSelect
}) {
  const { nodes, roots } = useMemo(() => buildTree(options, parentKey), [options, parentKey])
  const selectedIds = new Set(selected.map(item => String(item.value)))
  const searching = matches !== options
  const visible = new Set()
  if (searching) {
    for (const item of matches) {
      let node = nodes.get(String(item.value))
      while (node && !visible.has(node)) {
        visible.add(node)
        node = node.parent
      }
    }
  }

  const [expanded, setExpanded] = useState(() => {
    const ids = new Set(roots.map(node => node.item.value))
    for (const id of selectedIds) {
      let parent = nodes.get(id)?.parent
      while (parent && !ids.has(parent.item.value)) {
        ids.add(parent.item.value)
        parent = parent.parent
      }
    }
    return ids
  })

  function toggle (id) {
    const next = new Set(expanded)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setExpanded(next)
  }

  function renderNode (node) {
    if (searching && !visible.has(node)) return null
    const { item, children } = node
    const branch = children.length > 0
    const open = branch && (searching || expanded.has(item.value))
    const checked = selectedIds.has(String(item.value))
    const Arrow = open ? ChevronDown : ChevronRight
    const Icon = open ? FolderOpen : Folder
    return (
      <li key={item.value}>
        <div className={checked ? 'flex items-center bg-blue-50' : 'flex items-center hover:bg-slate-50'}>
          {branch ? (
            <button type='button' aria-expanded={open} aria-label={item.treeLabel || item.label}
              disabled={searching} onClick={() => toggle(item.value)}
              className='grid size-8 shrink-0 place-items-center text-slate-600'>
              <Arrow size={15} />
            </button>
          ) : <span className='w-8 shrink-0' />}
          <label title={item.label} className={`flex min-w-0 flex-1 items-center gap-2 py-2 pr-2 ${item.disabled ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer text-slate-700'}`}>
            <input type={multi ? 'checkbox' : 'radio'} checked={checked}
              disabled={item.disabled} onChange={() => onSelect(item)} className='accent-blue-600' />
            <Icon size={15} className='shrink-0 text-blue-500' />
            <span className='break-words'>{item.treeLabel || item.label}</span>
          </label>
        </div>
        {open && <ul className='ml-4 border-l border-slate-100'>{children.map(renderNode)}</ul>}
      </li>
    )
  }

  return <ul className='max-h-[198px] overflow-auto py-1'>{roots.map(renderNode)}</ul>
}
