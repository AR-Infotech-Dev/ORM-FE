import {
  Boxes,
  PlusCircle,
  PackageCheck,
  ClipboardList,
  AlertTriangle
} from 'lucide-react'

const cards = [
  {
    key: 'total',
    label: 'Total Items',
    icon: Boxes,
    color: 'border-blue-200 bg-blue-50 text-blue-700'
  },
  {
    key: 'new',
    label: 'New Products',
    icon: PlusCircle,
    color: 'border-emerald-200 bg-emerald-50 text-emerald-700'
  },
  {
    key: 'existing',
    label: 'Existing',
    icon: PackageCheck,
    color: 'border-violet-200 bg-violet-50 text-violet-700'
  },
  {
    key: 'review',
    label: 'Review Required',
    icon: ClipboardList,
    color: 'border-amber-200 bg-amber-50 text-amber-800'
  },
  {
    key: 'conflicts',
    label: 'Conflicts',
    icon: AlertTriangle,
    color: 'border-red-200 bg-red-50 text-red-700'
  }
]

export default function TallySyncSummary ({ summary }) {
  return (
    <dl
      aria-label='Tally import summary'
      className='grid grid-cols-2 gap-2 px-4 py-3 md:grid-cols-5'
    >
      {cards.map(({ key, label, icon: Icon, color }) => (
        <div key={key} className={`rounded-md border px-3 py-2 ${color}`}>
          <dt className='flex items-center justify-between gap-1 text-xs font-medium'>
            {label}
            <Icon size={16} className='shrink-0' aria-hidden='true' />
          </dt>
          <dd className='mt-1 text-xl font-semibold tabular-nums'>
            {summary?.[key]?.toLocaleString('en-IN') ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
