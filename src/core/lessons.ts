import type { AppState } from './state'

export function setLessonCard(s: AppState, moduleId: string, card: number): AppState {
  const cur = s.lessons[moduleId] ?? { card: 0, done: false }
  if (cur.card === card) return s
  return { ...s, lessons: { ...s.lessons, [moduleId]: { ...cur, card } } }
}

export function completeLesson(s: AppState, moduleId: string, now = new Date()): AppState {
  const cur = s.lessons[moduleId] ?? { card: 0, done: false }
  if (cur.done) return s
  return {
    ...s,
    lessons: { ...s.lessons, [moduleId]: { ...cur, done: true, doneAt: now.toISOString() } },
  }
}
