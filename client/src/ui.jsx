import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Resume from './Resume.jsx'

const PAGE_WIDTH = 793.7
const PAGE_HEIGHT = 1122.5

/** A résumé at true size, scaled to the room it has. */
export function Sheet({ data, crop = false, onPages }) {
  const frame = useRef(null)
  const page = useRef(null)
  const [scale, setScale] = useState(0)
  const [height, setHeight] = useState(PAGE_HEIGHT)
  useEffect(() => {
    const measure = () => {
      if (!frame.current || !page.current) return // the page can close before the observer does
      setScale(frame.current.clientWidth / PAGE_WIDTH)
      setHeight(page.current.offsetHeight)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(frame.current)
    observer.observe(page.current)
    return () => observer.disconnect()
  }, [])
  const pages = Math.max(1, Math.ceil((height - 4) / PAGE_HEIGHT))
  useEffect(() => { onPages?.(pages) }, [pages, onPages])
  return (
    <div ref={frame} className="sheet" style={{ height: scale * (crop ? PAGE_HEIGHT : height) }}>
      <div ref={page} className="sheet-page" style={{ transform: `scale(${scale})` }}><Resume data={data} /></div>
      {!crop && Array.from({ length: pages - 1 }, (_, i) => (
        <div key={i} className="page-break" style={{ top: scale * PAGE_HEIGHT * (i + 1) }}><span>About here: page {i + 2}</span></div>
      ))}
    </div>
  )
}

export const Logo = ({ light }) => (
  <Link to="/" className={`logo${light ? ' light' : ''}`}>
    <svg viewBox="0 0 46 58" aria-hidden="true">
      <path className="logo-doc" d="M6 0h25l15 15v37a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V6a6 6 0 0 1 6-6Z" />
      <path className="logo-line" d="M31 0v9a6 6 0 0 0 6 6h9ZM8 41h30M8 48h19" />
      <path className="logo-heart" d="M18 34C8 27 7 23 7 20.500a5.700 5.700 0 0 1 11-2 5.700 5.700 0 0 1 11 2C29 23 28 27 18 34Z" />
    </svg>
    <span>I<b>Love</b>Resume</span>
  </Link>
)
