import { Mail, MessageCircle, Phone, UserRound } from 'lucide-react'

function internationalNumber (value, countryCode) {
  const raw = String(value || '').trim()
  const code = String(countryCode || '').replace(/\D/g, '') || '91'
  let digits = raw.replace(/\D/g, '')
  if (raw.startsWith('00')) digits = digits.slice(2)
  else if (!raw.startsWith('+')) {
    digits = digits.replace(/^0/, '')
    if (digits.length === 10 || !digits.startsWith(code)) digits = code + digits
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : ''
}

export default function MySalesman ({ salesman }) {
  const { name, phone, whatsapp, email, country_code } = salesman || {}
  const call = internationalNumber(phone, country_code)
  const chat = internationalNumber(whatsapp || phone, country_code)
  const initials = name?.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()

  return (
    <section className='rounded-lg border border-slate-100 bg-white p-4 shadow-sm'>
      <h3 className='text-sm font-semibold text-slate-900'>My Salesman</h3>
      <div className='mt-4 flex items-center gap-3'>
        <span aria-hidden='true' className='grid size-12 shrink-0 place-items-center rounded-full bg-blue-50 font-semibold text-blue-700'>
          {initials || <UserRound size={22} />}
        </span>
        <div className='min-w-0'>
          <p className='break-words text-sm font-semibold text-slate-800'>{name || 'No salesman assigned'}</p>
          {call && <p className='mt-1 text-xs text-slate-600'>+{call}</p>}
          {email && (
            <a href={`mailto:${email}`} className='mt-1 flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600'>
              <Mail size={13} className='shrink-0' /><span className='truncate'>{email}</span>
            </a>
          )}
          {salesman && !call && !chat && !email && <p className='text-xs text-slate-500'>Contact details unavailable</p>}
        </div>
      </div>
      {(call || chat) && (
        <div className='mt-4 flex gap-2 border-t border-slate-100 pt-3 text-xs font-semibold'>
          {call && (
            <a href={`tel:+${call}`} className='flex flex-1 items-center justify-center gap-2 rounded-md bg-blue-600 py-2.5 text-white transition-colors hover:bg-blue-700'>
              <Phone size={15} /> Call
            </a>
          )}
          {chat && (
            <a href={`https://wa.me/${chat}`} target='_blank' rel='noopener noreferrer' className='flex flex-1 items-center justify-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 py-2.5 text-emerald-700 transition-colors hover:bg-emerald-100'>
              <MessageCircle size={15} /> WhatsApp
            </a>
          )}
        </div>
      )}
    </section>
  )
}
