import { useMemo, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import Resume from '../Resume.jsx'
import { FONTS, TEMPLATES, blankItem, blankResume, compareWithJob, move, review } from '../lib/resume.js'
import { save, useResumes, useSaveFailed } from '../lib/store.js'
import { usePageTitle } from '../lib/title.js'
import { Logo, Sheet } from '../ui.jsx'
import { Swatches } from './home.jsx'
import { Missing } from './preview.jsx'

const SECTIONS = [
  ['personal', 'About you'], ['summary', 'Summary'], ['experience', 'Experience'], ['project', 'Projects'],
  ['education', 'Education'], ['skills', 'Skills'], ['look', 'Look'], ['match', 'Job match'],
]

export function NewResume() {
  const [made] = useState(() => save(blankResume()))
  return <Navigate to={`/app/builder/${made._id}`} replace />
}

export default function ResumeBuilder() {
  const { resumeId } = useParams()
  const resume = useResumes().find((r) => r._id === resumeId)
  return resume ? <Editor key={resumeId} resume={resume} /> : <Missing />
}

function Editor({ resume }) {
  const [section, setSection] = useState('personal')
  const [showPage, setShowPage] = useState(false)
  const [pages, setPages] = useState(1)
  const saveFailed = useSaveFailed()
  const notes = useMemo(() => review(resume), [resume])
  usePageTitle(resume)
  const set = (change) => save({ ...resume, ...change })
  const here = notes.filter((note) => note.section === section)

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `${resume.title.replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').trim() || 'resume'}.json` })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <div className={`builder screen-only${showPage ? ' show-page' : ''}`}>
        <header className="bar">
          <Logo />
          <input className="title-input" aria-label="Name of this résumé" value={resume.title} onChange={(e) => set({ title: e.target.value })} onBlur={() => !resume.title.trim() && set({ title: 'Untitled résumé' })} />
          <div className="row">
            <button className="button plain only-small" onClick={() => setShowPage(!showPage)}>{showPage ? 'Edit' : 'See page'}</button>
            <button className="button plain" onClick={download}>Export</button>
            <button className="button coral" onClick={() => window.print()}>Save as PDF</button>
          </div>
        </header>
        <nav className="steps" aria-label="Sections">
          {SECTIONS.map(([id, name]) => {
            const count = notes.filter((n) => n.section === id).length
            return (
              <button key={id} aria-current={section === id ? 'true' : undefined} onClick={() => { setSection(id); setShowPage(false) }}>
                {name}{count > 0 && <span aria-label={`${count} to look at`}>{count}</span>}
              </button>
            )
          })}
        </nav>
        <div className="form">
          {saveFailed && <p className="notice" role="alert">This browser could not save your last change. Export a copy now, or remove the photo to free up space.</p>}
          <h1>{SECTIONS.find(([id]) => id === section)[1]}</h1>
          {here.length > 0 && <ul className="notes">{here.map((note) => <li key={note.message}>{note.message}</li>)}</ul>}
          <Panel section={section} resume={resume} set={set} />
        </div>
        <div className="page-side">
          <p className="page-count">{pages === 1 ? 'One page' : `About ${pages} pages`}</p>
          <Sheet data={resume} onPages={setPages} />
        </div>
      </div>
      <div className="print-only"><Resume data={resume} /></div>
    </>
  )
}

function Panel({ section, resume, set }) {
  if (section === 'personal') return <Personal resume={resume} set={set} />
  if (section === 'summary') {
    return <Area label="Two to four sentences: what you do, for how long, and what you are good at" rows={7} value={resume.professional_summary} onChange={(v) => set({ professional_summary: v })} />
  }
  if (section === 'skills') return <Skills resume={resume} set={set} />
  if (section === 'look') return <Look resume={resume} set={set} />
  if (section === 'match') return <Match resume={resume} />
  return <Items key={section} list={section} items={resume[section]} onChange={(items) => set({ [section]: items })} />
}

const Field = ({ label, wide, onChange, ...rest }) => (
  <label className={wide ? 'field wide' : 'field'}><span>{label}</span><input {...rest} onChange={(e) => onChange(e.target.value)} /></label>
)
const Area = ({ label, onChange, ...rest }) => (
  <label className="field wide"><span>{label}</span><textarea {...rest} onChange={(e) => onChange(e.target.value)} /></label>
)

function Personal({ resume, set }) {
  const [problem, setProblem] = useState('')
  const picker = useRef(null)
  const person = resume.personal_info
  const put = (field) => (value) => set({ personal_info: { ...person, [field]: value } })
  async function choose(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try { put('image')(await squarePhoto(file)); setProblem('') } catch { setProblem('That picture could not be read. Try a JPG or PNG.') }
  }
  return (
    <div className="fields">
      <Field label="Full name" value={person.full_name} autoComplete="name" onChange={put('full_name')} />
      <Field label="Job title" value={person.profession} autoComplete="organization-title" onChange={put('profession')} />
      <Field label="Email" type="email" value={person.email} autoComplete="email" onChange={put('email')} />
      <Field label="Phone" type="tel" value={person.phone} autoComplete="tel" onChange={put('phone')} />
      <Field label="City and country" value={person.location} onChange={put('location')} />
      <Field label="Website" value={person.website} inputMode="url" onChange={put('website')} />
      <Field label="LinkedIn" value={person.linkedin} inputMode="url" onChange={put('linkedin')} />
      <div className="field"><span>Photo</span>
        <div className="photo">
          {person.image && <img src={person.image} alt="Your photo" />}
          <button className="button plain" onClick={() => picker.current.click()}>{person.image ? 'Change' : 'Choose a photo'}</button>
          {person.image && <button className="button plain" onClick={() => put('image')('')}>Remove</button>}
          <input ref={picker} type="file" accept="image/*" hidden onChange={choose} />
        </div>
      </div>
      {problem && <p className="notice wide" role="alert">{problem}</p>}
      {resume.template !== 'minimal-image' && person.image && (
        <p className="hint wide">Only the “With photo” layout shows it. <button className="link" onClick={() => set({ template: 'minimal-image' })}>Use that layout</button></p>
      )}
    </div>
  )
}

/** Crops to a small square so it fits in browser storage. */
async function squarePhoto(file) {
  const picture = await createImageBitmap(file)
  const side = Math.min(picture.width, picture.height)
  const canvas = Object.assign(document.createElement('canvas'), { width: 420, height: 420 })
  const pen = canvas.getContext('2d')
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, 420, 420)
  pen.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 3, side, side, 0, 0, 420, 420)
  return canvas.toDataURL('image/jpeg', 0.86)
}

const NOUN = { experience: 'job', project: 'project', education: 'school or course' }

function Items({ list, items, onChange }) {
  const [undo, setUndo] = useState(null)
  const put = (index, change) => onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)))
  return (
    <>
      {undo && <p className="notice" role="status">Removed.<button onClick={() => { onChange(undo); setUndo(null) }}>Undo</button></p>}
      {items.map((item, index) => {
        const name = item.position || item.name || item.degree || item.company || item.institution || `${NOUN[list]} ${index + 1}`
        const field = (key) => ({ value: item[key], onChange: (value) => put(index, { [key]: value }) })
        return (
          <div className="item" role="group" aria-label={name} key={item._id}>
            <div className="item-head"><h2>{name}</h2><div className="item-tools">
              <button aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => onChange(move(items, index, -1))}><ArrowUp /></button>
              <button aria-label={`Move ${name} down`} disabled={index === items.length - 1} onClick={() => onChange(move(items, index, 1))}><ArrowDown /></button>
              <button aria-label={`Remove ${name}`} onClick={() => { setUndo(items); onChange(items.filter((_, i) => i !== index)) }}><Trash2 /></button>
            </div></div>
            <div className="fields">
              {list === 'experience' && <>
                <Field label="Job title" {...field('position')} />
                <Field label="Company" {...field('company')} />
                <Field label="Started" type="month" placeholder="2023-06" {...field('start_date')} />
                <Field label="Ended" type="month" placeholder="2024-05" disabled={item.is_current} {...field('end_date')} />
                <label className="check wide"><input type="checkbox" checked={item.is_current} onChange={(e) => put(index, { is_current: e.target.checked })} />I still work here</label>
                <Area label="What you did, one point on each line" rows={5} {...field('description')} />
              </>}
              {list === 'project' && <>
                <Field label="Name" {...field('name')} />
                <Field label="Kind of project" {...field('type')} />
                <Field label="Link" wide inputMode="url" {...field('link')} />
                <Area label="What it does and what you did, one point on each line" rows={4} {...field('description')} />
              </>}
              {list === 'education' && <>
                <Field label="Degree or course" {...field('degree')} />
                <Field label="Subject" {...field('field')} />
                <Field label="School or college" {...field('institution')} />
                <Field label="Finished" type="month" placeholder="2020-05" {...field('graduation_date')} />
                <Field label="Grade" {...field('gpa')} />
              </>}
            </div>
          </div>
        )
      })}
      <button className="button navy" onClick={() => { setUndo(null); onChange([...items, blankItem(list)]) }}>Add a {NOUN[list]}</button>
    </>
  )
}

function Skills({ resume, set }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const fresh = draft.split(/[,\n;]/).map((s) => s.trim()).filter(Boolean)
    const known = new Set(resume.skills.map((s) => s.toLowerCase()))
    const next = fresh.filter((s) => !known.has(s.toLowerCase()) && known.add(s.toLowerCase()))
    if (next.length) set({ skills: [...resume.skills, ...next] })
    setDraft('')
  }
  return (
    <>
      <form className="add-skill" onSubmit={(e) => { e.preventDefault(); add() }}>
        <Field label="Add skills, separated by commas" value={draft} onChange={setDraft} />
        <button className="button navy">Add</button>
      </form>
      <ul className="skill-list">{resume.skills.map((skill) => (
        <li key={skill}>{skill}<button aria-label={`Remove ${skill}`} onClick={() => set({ skills: resume.skills.filter((s) => s !== skill) })}><Trash2 /></button></li>
      ))}</ul>
    </>
  )
}

function Look({ resume, set }) {
  return (
    <>
      <div className="looks">{TEMPLATES.map((t) => (
        <button key={t.id} aria-pressed={resume.template === t.id} onClick={() => set({ template: t.id })}>
          <div inert><Sheet data={{ ...resume, template: t.id }} crop /></div>{t.name}
        </button>
      ))}</div>
      <h2>Colour</h2><Swatches value={resume.accent_color} onChange={(accent_color) => set({ accent_color })} />
      <h2>Letters</h2>
      <div className="row">{FONTS.map((f) => <button key={f.id} className="pill" style={{ fontFamily: f.css }} aria-pressed={resume.font === f.id} onClick={() => set({ font: f.id })}>{f.name}</button>)}</div>
    </>
  )
}

function Match({ resume }) {
  const [advert, setAdvert] = useState('')
  const result = useMemo(() => (advert.trim() ? compareWithJob(resume, advert) : null), [resume, advert])
  return (
    <>
      <Area label="Paste the job advert. It is not saved or sent anywhere." rows={8} value={advert} onChange={setAdvert} />
      {result && result.missing.length + result.found.length === 0 && <p className="hint">Paste a little more of the advert.</p>}
      {result?.missing.length > 0 && <><h2>Not in your résumé</h2><p className="hint">Add the ones that are true of you, in your own sentences.</p><ul className="words missing">{result.missing.map((w) => <li key={w}>{w}</li>)}</ul></>}
      {result?.found.length > 0 && <><h2>Already there</h2><ul className="words">{result.found.map((w) => <li key={w}>{w}</li>)}</ul></>}
    </>
  )
}
