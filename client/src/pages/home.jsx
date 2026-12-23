import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { COLORS, TEMPLATES, newId } from '../lib/resume.js'
import { sample } from '../lib/sample.js'
import { save, useResumes } from '../lib/store.js'
import { Logo, Sheet } from '../ui.jsx'
import Fluid from '../Fluid.jsx'

/** Five light tints around a résumé colour, so the page wears the colour being tried. */
function tints(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  const hue = !d ? 225 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4)
  const full = d < .06 ? .22 : 1
  return [[0, .85, .84], [28, .95, .85], [-38, .8, .87], [150, .55, .87], [42, .9, .88]].map(([turn, s, l]) => {
    const a = s * full * (1 - l), f = (n) => { const k = (n + (hue + turn + 360) / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }
    return `#${f(0)}${f(8)}${f(4)}`
  })
}

export default function Home() {
  const [template, setTemplate] = useState('modern')
  const [color, setColor] = useState(sample.accent_color)
  const resumes = useResumes()
  const navigate = useNavigate()
  const shown = { ...sample, template, accent_color: color }
  const tryIt = () => navigate(`/app/builder/${save({ ...structuredClone(shown), _id: newId() })._id}`)
  return (
    <div className="home">
      <div className="hero">
        <Fluid colors={tints(color)} />
        <nav><Logo /><Link className="nav-link" to="/app">{resumes.length ? 'My résumés' : 'Start'}</Link></nav>
        <div className="hero-body">
          <div className="hero-words">
            <h1>A résumé you’ll love sending.</h1>
            <p>Fill in the boxes, watch the page take shape, and save it as a PDF. Free, with no account.</p>
            <div className="row">
              <Link className="button coral big" to="/app/new">Write my résumé</Link>
              <button className="button outline big" onClick={tryIt}>Edit this example</button>
            </div>
            <fieldset className="hero-pick">
              <legend>Try a layout</legend>
              <div className="row">{TEMPLATES.filter((t) => t.id !== 'minimal-image').map((t) => (
                <button key={t.id} className="pill" aria-pressed={template === t.id} onClick={() => setTemplate(t.id)}>{t.name}</button>
              ))}</div>
            </fieldset>
            <Swatches value={color} onChange={setColor} />
          </div>
          <div className="hero-sheet" aria-label="Example résumé"><Sheet data={shown} crop /></div>
        </div>
      </div>
      <div className="promise">
        <div><h2>It checks your work as you write</h2>
        <p>Missing dates, vague openings, a summary that runs on: each gets a short note beside the page.</p></div>
        <div><h2>Paste the job advert</h2>
        <p>See which of its words your résumé already uses and which are missing. Add only the ones that are true.</p></div>
        <div><h2>It stays on your computer</h2>
        <p>Your résumés are saved in this browser and sent nowhere. Export a copy if you change computers.</p></div>
      </div>
    </div>
  )
}

export function Swatches({ value, onChange }) {
  return (
    <div className="swatches" role="group" aria-label="Colour">
      {COLORS.map((c) => (
        <button key={c.value} type="button" style={{ background: c.value }} aria-label={c.name} title={c.name} aria-pressed={value === c.value} onClick={() => onChange(c.value)} />
      ))}
    </div>
  )
}
