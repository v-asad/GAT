import { EXAMS, examOf, type ExamId } from '../core/exam'
import type { Settings } from '../core/state'
import { store, useStore } from '../core/store'

const set = (patch: Partial<Settings>) =>
  store.set((s) => ({ ...s, settings: { ...s.settings, ...patch } }))

/** Chooses the exam to train for. Progress is kept when switching. */
export function ExamPicker() {
  const exam = useStore((s) => examOf(s).id)
  const gatType = useStore((s) => s.settings.gatType)
  return (
    <>
      <label className="field">
        <span>Exam</span>
        <select value={exam} onChange={(e) => set({ exam: e.target.value as ExamId })}>
          {Object.values(EXAMS).map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {exam === 'gat' && (
        <label className="field">
          <span>GAT type</span>
          <select
            value={gatType}
            onChange={(e) => set({ gatType: e.target.value as Settings['gatType'] })}
          >
            <option value="A">GAT-A (engineering, IT, computing)</option>
            <option value="B">GAT-B (management, social sciences)</option>
            <option value="C">GAT-C (business, economics)</option>
          </select>
        </label>
      )}
    </>
  )
}
