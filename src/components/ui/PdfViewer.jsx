import { useEffect, useRef, useState } from 'react'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

async function openPdf (blob) {
  const [pdfjs, data] = await Promise.all([
    import('pdfjs-dist'),
    blob.arrayBuffer()
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  return pdfjs.getDocument({ data, isEvalSupported: false })
}

export function PdfErrorState ({ message, children }) {
  return (
    <div className='flex min-h-full w-full flex-col items-center justify-center gap-3 p-4 text-center'>
      <img
        src={import.meta.env.BASE_URL + 'svg/broken-pdf-preview.svg'}
        alt=''
        className='h-[220px] w-[350px] max-w-full object-contain'
      />
      <p role='alert' className='text-sm text-red-600'>
        {message}
      </p>
      {children}
    </div>
  )
}
export function PdfLoadingState ({ message, children }) {
  return (
    <div className='flex min-h-full w-full flex-col items-center justify-center gap-3 p-4 text-center'>
      <img
        src={import.meta.env.BASE_URL + 'svg/loading_pdf.svg'}
        alt=''
        className='h-[220px] w-[350px] max-w-full object-contain'
      />
      <p className='text-sm text-slate-600'>{message}</p>
      {children}
    </div>
  )
}

function PdfPage ({ pdf, number, width }) {
  const canvas = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = canvas.current
    let active = true
    let render
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || !active) return
        observer.disconnect()
        try {
          const page = await pdf.getPage(number)
          if (!active) return
          const ratio = Math.min(window.devicePixelRatio || 1, 2)
          const scale = (width * ratio) / page.getViewport({ scale: 1 }).width
          const viewport = page.getViewport({ scale })
          element.width = Math.ceil(viewport.width)
          element.height = Math.ceil(viewport.height)
          render = page.render({
            canvas: element,
            viewport,
            background: '#fff'
          })
          await render.promise
        } catch {
          if (active) setFailed(true)
        }
      },
      { rootMargin: '600px' }
    )
    observer.observe(element)
    return () => {
      active = false
      observer.disconnect()
      render?.cancel()
    }
  }, [pdf, number, width])

  return (
    <>
      {failed && (
        <PdfErrorState
          message={`Unable to display page ${number}. Please download the PDF.`}
        />
      )}
      <canvas
        ref={canvas}
        aria-label={`Page ${number}`}
        width={600}
        height={849}
        className={failed ? 'hidden' : 'block h-auto w-full bg-white'}
      />
    </>
  )
}

export default function PdfViewer ({ blob, url, title }) {
  const container = useRef(null)
  const [width, setWidth] = useState(0)
  const [pdf, setPdf] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width))
    )
    setWidth(container.current.clientWidth || 800)
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true
    let task
    setPdf(null)
    setError(false)
    const timer = window.setTimeout(() => {
      active = false
      task?.destroy()
      setError(true)
    }, 10000)
    openPdf(blob)
      .then(async loading => {
        if (!active) return loading.destroy()
        task = loading
        const document = await task.promise
        clearTimeout(timer)
        if (active) setPdf(document)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
      clearTimeout(timer)
      task?.destroy()
    }
  }, [blob])

  return (
    <section
      ref={container}
      aria-label={title}
      className='h-full w-full bg-white'
    >
      {error ? (
        <PdfErrorState message='Preview unavailable. Please download the PDF.' />
      ) : pdf && width ? (
        Array.from({ length: pdf.numPages }, (_, index) => (
          <PdfPage key={index} pdf={pdf} number={index + 1} width={width} />
        ))
      ) : (
        <PdfLoadingState message='Loading PDF...' />
      )}
    </section>
  )
}
