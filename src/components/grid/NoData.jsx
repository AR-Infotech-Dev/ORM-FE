import React from 'react'

function NoData ({ msg, label, size }) {
  return (
    <div className='table-empty-state'>
      <div className='table-empty-copy'>
        <img src={import.meta.env.BASE_URL + 'svg/no_data.svg'} className={`${size}`} alt='' />
        {label || <h3>No Data Found</h3>}
        {msg || (
          <p>
            No records match the current view. Try adjusting filters, search, or
            visible columns.
          </p>
        )}
      </div>
    </div>
  )
}

export default NoData
