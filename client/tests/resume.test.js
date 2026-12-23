import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blankResume, compareWithJob, dateRange, formatDate, lines, move, normalize, parseImport, review, safeLink } from '../src/lib/resume.js'
import { sample } from '../src/lib/sample.js'

test('a damaged or hostile file still gives a résumé that can be drawn', () => {
  const made = normalize({ skills: 'no', experience: [null, { position: 5, is_current: 'yes' }], accent_color: 'red;}', template: '../x', font: 1, personal_info: { image: 'https://tracker.example/x.png' }, extra: 1 })
  assert.deepEqual(made.skills, [])
  assert.equal(made.experience.length, 1)
  assert.equal(made.experience[0].position, '5')
  assert.equal(made.experience[0].is_current, false)
  assert.equal(made.accent_color, '#1F2E50')
  assert.equal(made.template, 'classic')
  assert.equal(made.personal_info.image, '')
  assert.ok(!('extra' in made))
})

test('an exported résumé comes back the same, under a new id', () => {
  const back = parseImport(JSON.stringify(sample))
  assert.notEqual(back._id, sample._id)
  assert.deepEqual({ ...back, _id: 0, updatedAt: 0 }, { ...sample, _id: 0, updatedAt: 0 })
  for (const bad of ['', '[]', 'null', '{"a":1}']) assert.throws(() => parseImport(bad), /not a résumé/)
})

test('dates are months, and anything else is left out', () => {
  assert.equal(formatDate('2023-06'), 'Jun 2023')
  for (const bad of ['', 'Present', '2023-13', undefined]) assert.equal(formatDate(bad), '')
  assert.equal(dateRange({ start_date: '2023-06', is_current: true }), 'Jun 2023 to Present')
  assert.equal(dateRange({ start_date: '', end_date: '2024-01' }), 'Jan 2024')
})

test('pasted bullets are cleaned without touching hyphens in words', () => {
  assert.deepEqual(lines('• One\n- Two\n\n -5 degrees\nco-led'), ['One', 'Two', '-5 degrees', 'co-led'])
})

test('only web links become links', () => {
  assert.equal(safeLink('example.com/me'), 'https://example.com/me')
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'hello', 'a b.com', '']) assert.equal(safeLink(bad), null)
})

test('the example has nothing left to fix, a blank one says what is missing', () => {
  assert.deepEqual(review(sample), [])
  const notes = review(blankResume()).map((n) => n.message)
  assert.ok(notes.includes('Add your name.'))
  assert.ok(notes.includes('Add a job or a project.'))
})

test('review spots impossible dates, vague openings and missing numbers', () => {
  const messages = review(normalize({ experience: [{ position: 'Clerk', start_date: '2024-05', end_date: '2023-01', description: 'Responsible for filing\nWrote letters\nAnswered phones' }] })).map((n) => n.message).join('\n')
  assert.match(messages, /Clerk: it ends before it starts/)
  assert.match(messages, /"Responsible for filing…" is vague/)
  assert.match(messages, /Add a number/)
})

test('job match finds shared words in any form and lists the rest', () => {
  const advert = 'We are looking for a manager with SQL, Power BI and forklift experience. Forklift licence required. Managing rosters and stock control. C++ a plus.'
  const { found, missing } = compareWithJob(sample, advert)
  for (const word of ['SQL', 'manager', 'rosters', 'stock']) assert.ok(found.includes(word), word)
  assert.ok(missing.some((w) => w.toLowerCase() === 'forklift') && missing.includes('BI') && missing.includes('C++'))
  assert.ok(![...found, ...missing].some((w) => /^(we|looking|experience|required)$/i.test(w)))
  assert.deepEqual(compareWithJob(sample, ''), { found: [], missing: [] })
})

test('Hindi words survive matching', () => {
  const hindi = normalize({ skills: ['प्रबंधन'] })
  assert.deepEqual(compareWithJob(hindi, 'प्रबंधन और बिक्री').found, ['प्रबंधन'])
})

test('moving past either end changes nothing', () => {
  const list = ['a', 'b', 'c']
  assert.deepEqual(move(list, 0, 1), ['b', 'a', 'c'])
  assert.equal(move(list, 0, -1), list)
  assert.equal(move(list, 2, 1), list)
})

test('job match treats plurals and verb endings as the same word', () => {
  const mine = normalize({ skills: ['customer service', 'database', 'manage', 'process', 'plan', 'analysis'] })
  assert.deepEqual(compareWithJob(mine, 'services databases managed processes planning analysis').missing, [])
  assert.deepEqual(compareWithJob(mine, 'forklift').missing, ['forklift'])
})
