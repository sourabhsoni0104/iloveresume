import { FONTS, dateRange, formatDate, lines, safeLink, shortLink } from './lib/resume.js'
import './resume.css'

const Bullets = ({ text }) => {
  const items = lines(text)
  if (items.length === 1) return <p>{items[0]}</p>
  return items.length ? <ul>{items.map((line, i) => <li key={i}>{line}</li>)}</ul> : null
}

function Contact({ person }) {
  const link = (value) => {
    const href = safeLink(value)
    return href ? <a key={value} href={href} target="_blank" rel="noreferrer">{shortLink(value)}</a> : value
  }
  const parts = [
    person.email && <a key="email" href={`mailto:${person.email.trim()}`}>{person.email}</a>,
    person.phone, person.location, person.linkedin && link(person.linkedin), person.website && link(person.website),
  ].filter(Boolean)
  return parts.length ? <ul className="r-contact">{parts.map((part, i) => <li key={i}>{part}</li>)}</ul> : null
}

const Section = ({ title, children }) => <section><h2>{title}</h2>{children}</section>

const Item = ({ title, place, when, children }) => (
  <article>
    <div className="r-line"><h3>{title || place}</h3>{when && <span className="r-when">{when}</span>}</div>
    {title && place && <p className="r-place">{place}</p>}
    {children}
  </article>
)

const Summary = ({ data }) => data.professional_summary.trim() && <Section title="Summary"><p>{data.professional_summary}</p></Section>

const Experience = ({ data }) => data.experience.length > 0 && (
  <Section title="Experience">
    {data.experience.map((job) => (
      <Item key={job._id} title={job.position} place={job.company} when={dateRange(job)}><Bullets text={job.description} /></Item>
    ))}
  </Section>
)

const Projects = ({ data }) => data.project.length > 0 && (
  <Section title="Projects">
    {data.project.map((project) => {
      const href = safeLink(project.link)
      return (
        <Item key={project._id} title={project.name} place={project.type} when={href && <a href={href} target="_blank" rel="noreferrer">{shortLink(project.link)}</a>}>
          <Bullets text={project.description} />
        </Item>
      )
    })}
  </Section>
)

const Education = ({ data }) => data.education.length > 0 && (
  <Section title="Education">
    {data.education.map((school) => (
      <Item key={school._id} title={[school.degree, school.field].filter(Boolean).join(', ')} place={school.institution} when={formatDate(school.graduation_date)}>
        {school.gpa && <p>Grade: {school.gpa}</p>}
      </Item>
    ))}
  </Section>
)

const Skills = ({ data }) => data.skills.length > 0 && (
  <Section title="Skills"><ul className="r-skills">{data.skills.map((skill, i) => <li key={i}>{skill}</li>)}</ul></Section>
)

const Name = ({ person }) => (
  <div>
    <h1>{person.full_name || 'Your name'}</h1>
    {person.profession && <p className="r-job">{person.profession}</p>}
  </div>
)

export default function Resume({ data }) {
  const person = data.personal_info
  const style = { '--accent': data.accent_color, fontFamily: FONTS.find((f) => f.id === data.font)?.css }
  const split = data.template === 'minimal-image' || data.template === 'modern'
  return (
    <div className={`resume r-${data.template}`} style={style}>
      <header>
        {data.template === 'minimal-image' && person.image && <img src={person.image} alt="" />}
        <Name person={person} />
        {data.template !== 'minimal-image' && <Contact person={person} />}
      </header>
      {split ? (
        <div className="r-split">
          <main><Summary data={data} /><Experience data={data} /><Projects data={data} /></main>
          <aside>
            {data.template === 'minimal-image' && <Section title="Contact"><Contact person={person} /></Section>}
            <Skills data={data} /><Education data={data} />
          </aside>
        </div>
      ) : (
        <main><Summary data={data} /><Experience data={data} /><Projects data={data} /><Education data={data} /><Skills data={data} /></main>
      )}
    </div>
  )
}
