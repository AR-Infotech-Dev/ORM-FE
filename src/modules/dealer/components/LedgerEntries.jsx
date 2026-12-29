import { Fragment, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { amount, balance, dueDate, formatDate, money } from '../utils/ledger.utils'
import { card, pill, row } from '../utils/ledger.styles'

const table =
  'w-full table-fixed! border-collapse [&>thead]:table-header-group! [&>tbody]:table-row-group! [&>*>tr]:table-row! [&_th]:bg-[#edf2f8] [&_th]:font-medium [&_th]:text-[#536074] [&_:is(th,td)]:border-b [&_:is(th,td)]:border-[#f0f3f7] [&_:is(th,td)]:text-left [&_tr>:nth-last-child(-n+3):not([colspan])]:text-right'

function Details ({ entry }) {
  return (
    <div className='grid grid-cols-[minmax(0,1.8fr)_minmax(250px,1fr)] gap-[9px] border-l-[3px] border-blue-600 bg-[#f8faff] px-4 py-[11px] text-left'>
      <div className='min-w-0'>
        <strong>Items ({entry.inventory_entries?.length || 0})</strong>
        {entry.inventory_entries?.length > 0 && (
          <table
            className={
              table +
              ' min-w-0! w-full! mt-1.5 [&_th]:static! [&>thead]:static! [&_:is(td,th)]:wrap-anywhere text-[10px] [&_:is(td,th)]:px-2 [&_:is(td,th)]:py-[5px] [&_:is(td,th)]:whitespace-normal!'
            }
          >
            <colgroup>
              <col className='w-[46%]' />
              <col className='w-[14%]' />
              <col className='w-[20%]' />
              <col className='w-[20%]' />
            </colgroup>
            <thead>
              <tr className=''>
                <th>Stock item</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {entry.inventory_entries.map((item, i) => (
                <tr key={i}>
                  <td>{item.stock_item}</td>
                  <td>{item.quantity}</td>
                  <td>{item.rate}</td>
                  <td>{amount(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {entry.narration && <p>{entry.narration}</p>}
      </div>
      <div>
        {entry.bill_allocations?.map((bill, i) => (
          <div
            className='rounded-[7px] bg-white px-3 py-2 leading-[1.8] [&>div]:flex [&>div]:flex-wrap [&>div]:items-center [&>div]:justify-between [&>div]:gap-1.5 [&_b]:whitespace-normal [&_b]:wrap-anywhere'
            key={i}
          >
            <div>
              <strong>Bill details</strong>
              <span className={pill + ' text-blue-700'}>{bill.type}</span>
            </div>
            <div>
              Reference <b>{bill.reference}</b>
            </div>
            <div>
              Credit period <b>{bill.due_date || '—'}</b>
            </div>
            <div>
              Due date <b>{formatDate(dueDate(entry.date, bill.due_date))}</b>
            </div>
            <div>
              Amount{' '}
              <b>
                {money(bill.amount)} {bill.direction}
              </b>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LedgerEntries ({ data, rows, detailed }) {
  const [open, setOpen] = useState([])
  const totals = field => amount(rows.reduce((n, e) => n + Number(e[field]), 0))
  return (
    <section
      className={
        card +
        ' overflow-hidden [&>header]:px-[13px] [&>header]:py-2.5 [&>p]:px-[13px] [&>p]:py-2.5 [&_button]:mr-[7px] [&_button]:align-middle [&_button]:text-[11px]! [&_button]:text-blue-600'
      }
    >
      <header className={row}>
        <strong>
          Ledger Entries <small>{rows.length} entries</small>
        </strong>
        {detailed && (
          <div>
            <button onClick={() => setOpen(rows)}>Expand all</button>
            <button onClick={() => setOpen([])}>Collapse all</button>
          </div>
        )}
      </header>
      <div className='min-w-0 max-w-full overflow-x-auto'>
        <table
          className={
            table +
            ' min-w-[730px]! text-[11px] [&>*>tr>:is(th,td)]:px-2.5 [&>*>tr>:is(th,td)]:py-2 [&>*>tr>:is(th,td)]:whitespace-nowrap'
          }
        >
          <colgroup>
            <col className='w-[16%]' />
            <col className='w-[15%]' />
            <col className='w-[12%]' />
            <col className='w-[23%]' />
            <col className='w-[11%]' />
            <col className='w-[10%]' />
            <col className='w-[13%]' />
          </colgroup>
          <thead>
            <tr className='w-full!'>
              <th>Date</th>
              <th>Particulars</th>
              <th>Vch Type</th>
              <th>Vch No.</th>
              <th className='text-right!'>Debit</th>
              <th className='text-right!'>Credit</th>
              <th className='text-right!'>Balance</th>
            </tr>
          </thead>
          <tbody>
            {!rows.length && (
              <tr>
                <td colSpan={7}>No entries for this selection</td>
              </tr>
            )}
            {rows.map((e, i) => {
              const expanded = detailed && open.includes(e)
              const toggle = () =>
                detailed &&
                setOpen(expanded ? open.filter(r => r !== e) : [...open, e])
              return (
                <Fragment key={e.master_id || i}>
                  <tr
                    className={`w-full! ${
                      detailed ? 'cursor-pointer hover:bg-[#f8faff]' : ''
                    }`}
                    onClick={toggle}
                  >
                    <td>
                      {detailed && (
                        <button
                          aria-expanded={expanded}
                          aria-label={'Details ' + e.voucher_no}
                        >
                          <ChevronRight
                            size={13}
                            className={expanded ? 'rotate-90' : ''}
                          />
                        </button>
                      )}
                      {formatDate(e.date)}
                    </td>
                    <td>
                      {e.particulars?.join(', ') || e.voucher_type}{' '}
                      {e.inventory_entries?.length > 0 && (
                        <small>{e.inventory_entries.length} items</small>
                      )}
                    </td>
                    <td>
                      <span className={pill + ' text-blue-700'}>
                        {e.voucher_type}
                      </span>
                    </td>
                    <td>{e.voucher_no}</td>
                    <td>{e.debit ? amount(e.debit) : '–'}</td>
                    <td>{e.credit ? amount(e.credit) : '–'}</td>
                    <td>
                      <b>
                        {amount(e.balance?.amount)} {e.balance?.type}
                      </b>
                    </td>
                  </tr>
                  {expanded && (
                    <tr className='w-full!'>
                      <td
                        colSpan={7}
                        className='p-0! whitespace-normal! wrap-anywhere'
                      >
                        <Details entry={e} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
          <tfoot className='font-semibold [&>tr:last-child]:bg-amber-50 [&>tr:last-child]:text-[#a35609]'>
            <tr className='w-full!'>
              <td colSpan={4}>
                {rows.length === data.entries.length
                  ? 'Total'
                  : 'Filtered total'}
              </td>
              <td>{totals('debit')}</td>
              <td>{totals('credit')}</td>
              <td />
            </tr>
            <tr className='w-full!'>
              <td colSpan={6}>Closing balance · Full period</td>
              <td>{balance(data.closing_balance)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p>
        Amounts in INR · Tally{' '}
        {data.source === 'local_sqlite' && '(locally synced copy)'}
      </p>
    </section>
  )
}
