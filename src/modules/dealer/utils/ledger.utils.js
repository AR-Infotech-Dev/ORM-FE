export const iso = date => date.toISOString().slice(0, 10)
export const todayIST = () => iso(new Date(Date.now() + 330 * 60000))
export const formatDate = date => date ? new Date(date).toLocaleDateString('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC'
}) : 'No due date set'
export const amount = n => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const money = n => '₹' + amount(n).replace(/\.00$/, '')
export const balance = b => money(b?.amount) + (b?.type ? ' ' + b.type : '')

export function periods (today) {
  const date = new Date(today)
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth()
  const fy = y - Number(m < 3)
  const day = (month, day) => iso(new Date(Date.UTC(y, month, day)))
  return {
    'This month': { from_date: day(m, 1), to_date: today },
    'Last month': { from_date: day(m - 1, 1), to_date: day(m, 0) },
    'This FY': { from_date: fy + '-04-01', to_date: today },
    'Last FY': { from_date: (fy - 1) + '-04-01', to_date: fy + '-03-31' }
  }
}

export function dueDate (date, term) {
  if (/^\d{4}-\d\d-\d\d$/.test(term)) return term
  const days = /^(\d+)\s*days?$/i.exec(term?.trim?.())
  return days ? iso(new Date(Date.parse(date) + Number(days[1]) * 86400000)) : ''
}

export function analyseBills (data) {
  const refs = new Map()
  for (const entry of data.entries) {
    for (const bill of entry.bill_allocations || []) {
      if (!bill.reference) continue
      const row = refs.get(bill.reference) || { value: 0 }
      if (bill.type === 'New Ref') {
        row.date = entry.date
        row.due = dueDate(entry.date, bill.due_date)
      }
      const sign = (bill.direction || (entry.credit ? 'Cr' : 'Dr')) === 'Cr' ? -1 : 1
      row.value += sign * Math.round(Math.abs(bill.amount) * 100)
      refs.set(bill.reference, row)
    }
  }
  const groups = new Map()
  const ages = [0, 0, 0, 0]
  let overdue = 0
  let total = 0
  for (const { value, date, due } of refs.values()) {
    if (!date || value <= 0) continue
    const sum = value / 100
    total += sum
    const group = groups.get(due) || { due, count: 0, sum: 0 }
    group.sum += sum
    group.count++
    groups.set(due, group)
    if (due && due < data.to_date) overdue += sum
    const age = (Date.parse(data.to_date) - Date.parse(date)) / 86400000
    ages[age <= 30 ? 0 : age <= 60 ? 1 : age <= 90 ? 2 : 3] += sum
  }
  const outstanding = data.closing_balance.type === 'Cr' ? 0 : Number(data.closing_balance.amount)
  return { groups: [...groups.values()].sort((a, b) => a.due.localeCompare(b.due)),
    ages, overdue, total, outstanding, matched: Math.abs(total - outstanding) < 0.005 }
}
