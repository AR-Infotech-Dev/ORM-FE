function SpinnerIllustration ({ title = null, msg = null }) {
  return (
    <div
      className='flyout-loading-illustration'
      role='status'
      aria-live='polite'
    >
      <img src={'./svg/loading.svg'} width='200' height='150' alt='' />
      {/* {title || (
        <h3 className=''>Please wait a moment</h3>
      )} */}
      {msg ? (
        <p className='flyout-loading-description'>{msg}</p>
      ) : (
        <p className='flyout-loading-description'>Please wait a moment</p>
      )}
    </div>
  )
}

export default SpinnerIllustration
