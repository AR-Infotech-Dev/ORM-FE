import { isValidElement, useLayoutEffect, useRef } from 'react'
import './Tabs.css'

export default function Tabs ({
  tabs = [],
  activeTab,
  onChange,
  compact = false,
  ariaLabel = 'Filter options'
}) {
  const group = useRef(null)

  useLayoutEffect(() => {
    const bar = group.current
    const selected = bar?.querySelector('[aria-pressed="true"]')
    if (!selected) return

    const align = () => {
      bar.style.setProperty('--tab-left', selected.offsetLeft + 'px')
      bar.style.setProperty('--tab-width', selected.offsetWidth + 'px')
      const left = selected.offsetLeft - bar.scrollLeft
      if (left < 0) bar.scrollLeft = selected.offsetLeft - 2
      else if (left + selected.offsetWidth > bar.clientWidth)
        bar.scrollLeft += left + selected.offsetWidth - bar.clientWidth + 2
    }

    align()
    const observer = new ResizeObserver(align)
    observer.observe(bar)
    for (const button of bar.children) observer.observe(button)
    return () => observer.disconnect()
  }, [activeTab, tabs, compact])

  if (!tabs.length) return null

  return (
    <div
      ref={group}
      role='group'
      aria-label={ariaLabel}
      className={compact ? 'module-tabs is-compact' : 'module-tabs'}
    >
      {tabs.map(({ key, label, icon: Icon, count, disabled }) => (
        <button
          key={key}
          type='button'
          aria-pressed={activeTab === key}
          disabled={disabled}
          onClick={() => {
            if (!disabled && activeTab !== key) onChange?.(key)
          }}
        >
          {Icon && (isValidElement(Icon) ? Icon : <Icon size={14} aria-hidden />)}
          {label}
          {count != null && <span className='module-tab-count'>{count}</span>}
        </button>
      ))}
    </div>
  )
}
