import { useSyncExternalStore } from 'react'
import { newId, normalize } from './resume.js'

/** Résumés live in this browser and nowhere else. */
const KEY = 'iloveresume.v1'
const listeners = new Set()
let failed = false
let resumes = read()

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.map(normalize) : []
  } catch { return [] }
}

function commit(next) {
  resumes = next
  try { localStorage.setItem(KEY, JSON.stringify(next)); failed = false } catch { failed = true }
  listeners.forEach((tell) => tell())
}

// A second tab must not overwrite what the first one saved.
globalThis.addEventListener?.('storage', (event) => {
  if (event.key !== KEY) return
  resumes = read()
  listeners.forEach((tell) => tell())
})

const subscribe = (tell) => { listeners.add(tell); return () => listeners.delete(tell) }
export const useResumes = () => useSyncExternalStore(subscribe, () => resumes)
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => failed)

export function save(resume) {
  const next = { ...resume, updatedAt: new Date().toISOString() }
  commit(resumes.some((r) => r._id === next._id) ? resumes.map((r) => (r._id === next._id ? next : r)) : [next, ...resumes])
  return next
}

export function duplicate(resume) {
  return save({ ...structuredClone(resume), _id: newId(), title: `${resume.title} (copy)` })
}

export const remove = (id) => commit(resumes.filter((r) => r._id !== id))
