import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { parseImport } from '../lib/resume.js'
import { duplicate, remove, save, useResumes } from '../lib/store.js'
import { Logo, Sheet } from '../ui.jsx'

export default function Dashboard() {
  const resumes = useResumes()
  const navigate = useNavigate()
  const picker = useRef(null)
  const [error, setError] = useState('')
  const [deleted, setDeleted] = useState(null)
  const ordered = [...resumes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  async function openFile(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try { navigate(`/app/builder/${save(parseImport(await file.text()))._id}`) } catch (problem) { setError(problem.message) }
  }

  return (
    <div className="shelf">
      <header className="bar"><Logo /></header>
      <div className="shelf-head">
        <h1>My résumés</h1>
        <div className="row">
          <button className="button plain" onClick={() => picker.current.click()}>Open a saved file</button>
          <Link className="button coral" to="/app/new">New résumé</Link>
          <input ref={picker} type="file" accept=".json,application/json" hidden onChange={openFile} />
        </div>
      </div>
      {error && <p className="notice" role="alert">{error}<button onClick={() => setError('')}>Close</button></p>}
      {deleted && <p className="notice" role="status">Deleted “{deleted.title}”.<button onClick={() => { save(deleted); setDeleted(null) }}>Undo</button></p>}
      {ordered.length === 0 && <p className="empty">Nothing here yet. Your résumés will be kept in this browser.</p>}
      <ul className="cards">
        {ordered.map((resume) => (
          <li key={resume._id}>
            <Link to={`/app/builder/${resume._id}`} aria-label={`Edit ${resume.title}`}><div className="card-page" inert><Sheet data={resume} crop /></div></Link>
            <h2>{resume.title}</h2>
            <p>Changed {new Date(resume.updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            <div className="card-actions">
              <button onClick={() => duplicate(resume)}>Copy</button>
              <Link to={`/view/${resume._id}`}>View</Link>
              <button onClick={() => { setDeleted(resume); remove(resume._id) }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
