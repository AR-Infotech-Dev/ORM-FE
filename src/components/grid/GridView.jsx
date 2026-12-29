import Spinner from '@components/ui/Spinner'
import NoData from './NoData'
import SpinnerIllustration from '../ui/SpinnerIllustration'

function GridView ({
  rows = [],
  loading = false,
  CardComponent,
  rowKey = 'id',
  cardProps = {},
  minWidth = 220
}) {
  if (loading) {
    return (
      <div className='grid h-full w-full place-items-center'>
        <SpinnerIllustration />
      </div>
    )
  }

  if (!rows.length) {
    return (
      <div className='grid h-full w-full place-items-center'>
        <NoData />
      </div>
    )
  }

  return (
    <div className='h-full w-full overflow-y-auto scrollbar-thin p-3'>
      <div
        className='grid gap-3'
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(min(${minWidth}px, 100%), 1fr))`
        }}
      >
        {rows.map((row, index) => (
          <CardComponent
            key={row[rowKey]}
            row={row}
            index={index}
            {...cardProps}
          />
        ))}
      </div>
    </div>
  )
}

export default GridView
