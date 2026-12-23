import { Link, useParams } from 'react-router-dom'
import Resume from '../Resume.jsx'
import { useResumes } from '../lib/store.js'
import { usePageTitle } from '../lib/title.js'
import { Logo, Sheet } from '../ui.jsx'

export function Missing() {
  return (
    <div className="shelf"><header className="bar"><Logo /></header>
      <h1>This résumé isn’t in this browser</h1>
      <p className="empty">Résumés are kept only on the computer where they were written.</p>
      <Link className="button coral" to="/app">My résumés</Link>
    </div>
  )
}

export default function Preview() {
  const { resumeId } = useParams()
  const resume = useResumes().find((r) => r._id === resumeId)
  usePageTitle(resume)
  if (!resume) return <Missing />
  return (
    <>
      <div className="viewer screen-only">
        <header className="bar"><Logo /><div className="row">
          <Link className="button plain" to={`/app/builder/${resume._id}`}>Edit</Link>
          <button className="button coral" onClick={() => window.print()}>Save as PDF</button>
        </div></header>
        <div className="viewer-sheet"><Sheet data={resume} /></div>
      </div>
      <div className="print-only"><Resume data={resume} /></div>
    </>
  )
}
