/** The shape of a résumé, and everything that can be worked out from one without a screen. */

export const TEMPLATES = [
  { id: 'classic', name: 'Classic' },
  { id: 'modern', name: 'Modern' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'minimal-image', name: 'With photo' },
]

export const COLORS = [
  { value: '#1F2E50', name: 'Navy' },
  { value: '#B3372B', name: 'Brick' },
  { value: '#0F6B5C', name: 'Pine' },
  { value: '#6B3FA0', name: 'Plum' },
  { value: '#8A5300', name: 'Bronze' },
  { value: '#222222', name: 'Black' },
]

export const FONTS = [
  { id: 'sans', name: 'Sans', css: "'Source Sans 3 Variable', 'Noto Sans Devanagari', sans-serif" },
  { id: 'serif', name: 'Serif', css: "'Source Serif 4 Variable', 'Noto Serif Devanagari', serif" },
]

const PERSONAL = ['full_name', 'profession', 'email', 'phone', 'location', 'linkedin', 'website', 'image']
const LISTS = {
  experience: { company: '', position: '', start_date: '', end_date: '', is_current: false, description: '' },
  education: { institution: '', degree: '', field: '', graduation_date: '', gpa: '' },
  project: { name: '', type: '', link: '', description: '' },
}

export const newId = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`
export const blankItem = (list) => ({ ...LISTS[list], _id: newId() })

export function blankResume(title = 'Untitled résumé') {
  return normalize({ title })
}

const text = (value) => (typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '')

/** Makes any saved or imported object safe to edit and draw. Unknown fields are dropped. */
export function normalize(raw = {}) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const person = source.personal_info && typeof source.personal_info === 'object' ? source.personal_info : {}
  const lists = Object.fromEntries(Object.entries(LISTS).map(([key, blank]) => [
    key,
    (Array.isArray(source[key]) ? source[key] : []).filter((item) => item && typeof item === 'object').map((item) => {
      const clean = { _id: text(item._id) || newId() }
      for (const field of Object.keys(blank)) clean[field] = typeof blank[field] === 'boolean' ? item[field] === true : text(item[field])
      return clean
    }),
  ]))
  const personal_info = Object.fromEntries(PERSONAL.map((field) => [field, text(person[field])]))
  if (!/^data:image\/(png|jpeg|webp);base64,/.test(personal_info.image)) personal_info.image = ''
  return {
    _id: text(source._id) || newId(),
    title: text(source.title) || 'Untitled résumé',
    personal_info,
    professional_summary: text(source.professional_summary),
    skills: (Array.isArray(source.skills) ? source.skills : []).map(text).map((s) => s.trim()).filter(Boolean),
    ...lists,
    template: TEMPLATES.some((t) => t.id === source.template) ? source.template : 'classic',
    accent_color: /^#[0-9a-f]{6}$/i.test(source.accent_color) ? source.accent_color : COLORS[0].value,
    font: FONTS.some((f) => f.id === source.font) ? source.font : 'sans',
    updatedAt: text(source.updatedAt) || new Date().toISOString(),
  }
}

/** Reads a file exported from here. Throws a message fit to show. */
export function parseImport(content) {
  let raw
  try { raw = JSON.parse(content) } catch { throw new Error('That file is not a résumé saved from here.') }
  if (!raw || typeof raw !== 'object' || !raw.personal_info) throw new Error('That file is not a résumé saved from here.')
  return { ...normalize(raw), _id: newId(), updatedAt: new Date().toISOString() }
}

/** "2023-06" becomes "Jun 2023". Anything that is not a month is left out. */
export function formatDate(value) {
  const match = /^(\d{4})-(\d{2})/.exec(value ?? '')
  if (!match || match[2] < '01' || match[2] > '12') return ''
  return new Date(Date.UTC(+match[1], +match[2] - 1)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })
}

export function dateRange(item) {
  return [formatDate(item.start_date), item.is_current ? 'Present' : formatDate(item.end_date)].filter(Boolean).join(' to ')
}

/** Each line is a bullet; bullets typed or pasted at the start of a line are removed. */
export const lines = (value) => (value ?? '').split('\n').map((line) => line.replace(/^\s*[•*–-]\s+/, '').trim()).filter(Boolean)

export function safeLink(value) {
  const link = (value ?? '').trim()
  if (!link || /\s/.test(link)) return null
  const full = /^https?:\/\//i.test(link) ? link : /^[a-z][a-z0-9+.-]*:/i.test(link) ? null : `https://${link}`
  try { return full && new URL(full).hostname.includes('.') ? full : null } catch { return null }
}

export const shortLink = (value) => (value ?? '').trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

const everyBullet = (resume) => [...resume.experience, ...resume.project].flatMap((item) => lines(item.description))

/** Things worth fixing, most important first. Each names the section it belongs to. */
export function review(resume) {
  const found = []
  const add = (section, message) => found.push({ section, message })
  const person = resume.personal_info
  if (!person.full_name.trim()) add('personal', 'Add your name.')
  if (!person.email.trim() && !person.phone.trim()) add('personal', 'Add an email or phone number so people can reach you.')
  else if (person.email.trim() && !/^\S+@\S+\.\S+$/.test(person.email.trim())) add('personal', 'Check your email address: it does not look complete.')
  if (!resume.experience.length && !resume.project.length) add('experience', 'Add a job or a project.')
  for (const job of resume.experience) {
    const name = job.position || job.company || 'One job'
    if (!formatDate(job.start_date)) add('experience', `${name}: add a start date.`)
    else if (!job.is_current && !formatDate(job.end_date)) add('experience', `${name}: add an end date, or tick that you still work there.`)
    else if (!job.is_current && job.end_date < job.start_date) add('experience', `${name}: it ends before it starts.`)
    if (!lines(job.description).length) add('experience', `${name}: say what you did there.`)
  }
  if (resume.professional_summary.trim().split(/\s+/).length > 70) add('summary', 'Shorten the summary to three or four sentences.')
  const bullets = everyBullet(resume)
  if (bullets.length >= 3 && !bullets.some((line) => /\d/.test(line))) add('experience', 'Add a number somewhere: how many, how much, how often.')
  const vague = bullets.find((line) => /^(responsible for|worked on|helped( with)?|duties included|tasked with)\b/i.test(line))
  if (vague) add('experience', `"${vague.split(/\s+/).slice(0, 4).join(' ')}…" is vague. Start with what you did: built, led, wrote, cut.`)
  const long = bullets.find((line) => line.split(/\s+/).length > 38)
  if (long) add('experience', `"${long.split(/\s+/).slice(0, 4).join(' ')}…" is long. Split it into two lines.`)
  if (resume.skills.length < 3) add('skills', 'List at least three skills.')
  return found
}

const COMMON = new Set(`a about above across after again all along also an and any are as at based be been being below best between both but by can
candidate candidates company day days do does each either end etc every excellent experience experienced for from full get good great had has have having help
high how if in including into is it its job join knowledge looking may more most must need needs new not of on one or other our out over own part per plus
position preferred required requirements responsibilities responsible role salary seeking should skill skills so some strong such team teams than that the
their them then there these they this those through time to together too under up us use used using very was we well were what when where which while who
will willing with within without work working would year years you your ability able apply benefits environment ideal ideally understanding proven minimum
opportunity offer offers across day-to-day understand like make making want ensure support key fast paced wanted daily weekly plus must-have nice full-time part-time join joining`.split(/\s+/))

const words = (value) => (value ?? '').toLowerCase().match(/[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}+#./-]*/gu)?.map((w) => w.replace(/[./-]+$/, '')) ?? []
// Endings go so that service, services and serviced meet; then planning's doubled n goes too.
const stem = (word) => (/^[a-z]{5,}$/.test(word) ? word.replace(/(ing|ed|es|([^s])s|e)$/, '$2').replace(/([bdgkmnprt])\1$/, '$1') : word)

export function resumeText(resume) {
  const parts = [resume.personal_info.profession, resume.professional_summary, ...resume.skills]
  for (const list of Object.keys(LISTS)) for (const item of resume[list]) parts.push(...Object.keys(LISTS[list]).map((f) => (typeof item[f] === 'string' ? item[f] : '')))
  return parts.join('\n')
}

/** Words the advert uses, split by whether the résumé has them too. Repeated and named words come first. */
export function compareWithJob(resume, advert, limit = 24) {
  const mine = new Set(words(resumeText(resume)).flatMap((w) => [w, ...w.split(/[./-]/)]).map(stem))
  const seen = new Map()
  const original = new Map()
  for (const token of (advert ?? '').match(/[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}+#./-]*/gu) ?? []) {
    const word = token.replace(/[./-]+$/, '')
    const lower = word.toLowerCase()
    if (COMMON.has(lower) || /^[\d.,/-]+$/.test(lower) || (lower.length < 3 && !/^(c|r|go|ai|ml|ui|ux|qa|hr|c#|bi|sql)$/i.test(lower))) continue
    const key = stem(lower)
    const named = /[A-Z].*[A-Z]|[+#.\d]/.test(word) ? 2 : /^[A-Z]/.test(word) ? 0.5 : 0
    const entry = seen.get(key) ?? { count: 0, named: 0 }
    seen.set(key, { count: entry.count + 1, named: Math.max(entry.named, named) })
    if (!original.has(key) || named > 1) original.set(key, word)
  }
  const ranked = [...seen].sort((a, b) => b[1].count + b[1].named - a[1].count - a[1].named).slice(0, limit)
  const has = ([key]) => mine.has(key) || key.split(/[./-]/).every((part) => part && mine.has(stem(part)))
  return { found: ranked.filter(has).map(([key]) => original.get(key)), missing: ranked.filter((r) => !has(r)).map(([key]) => original.get(key)) }
}

export function move(list, index, by) {
  const to = index + by
  if (to < 0 || to >= list.length) return list
  const next = [...list]
  ;[next[index], next[to]] = [next[to], next[index]]
  return next
}
