import { useEffect, useRef, type ReactNode } from 'react'
import { href } from '../../app/router'
import type { CardKind, Module } from '../../content/types'
import { setLessonCard } from '../../core/lessons'
import { store, useStore } from '../../core/store'
import { Button, Chip } from '../../ui'
import { useScrollTop } from '../../lib/useScrollTop'
import { Prose } from './Prose'

const KIND: Record<CardKind, { label: string; tone: 'learn' | 'review' | 'xp' | 'fail' }> = {
  concept: { label: 'concept', tone: 'learn' },
  example: { label: 'worked example', tone: 'review' },
  shortcut: { label: 'shortcut', tone: 'xp' },
  trap: { label: 'the trap', tone: 'fail' },
}

function goTo(moduleId: string, total: number, i: number) {
  const next = Math.max(0, Math.min(total - 1, i))
  store.set((s) => setLessonCard(s, moduleId, next))
}

/**
 * Card-by-card lesson. Swipe, buttons or arrow keys move between cards; position is saved
 * so the learner resumes where they left off. `end` renders after the last card.
 */
export function LessonPlayer({ module: m, end }: { module: Module; end: ReactNode }) {
  const saved = useStore((s) => s.lessons[m.id]?.card ?? 0)
  const total = m.cards.length + 1 // last step is the quick-check stage
  const idx = Math.min(saved, total - 1)
  useScrollTop(idx)
  const go = (i: number) => goTo(m.id, total, i)

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return
      if (e.key === 'ArrowRight') goTo(m.id, total, idx + 1)
      if (e.key === 'ArrowLeft') goTo(m.id, total, idx - 1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [m.id, total, idx])

  const startX = useRef<number | null>(null)
  const card = m.cards[idx]

  return (
    <div className="lesson">
      <header className="lesson__head">
        <a href={href('learn')} className="lesson__back">
          ← Modules
        </a>
        <h1>{m.title}</h1>
      </header>
      <div className="dots" role="tablist" aria-label="Lesson steps">
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === idx}
            aria-label={i < m.cards.length ? `Card ${i + 1}: ${m.cards[i].title}` : 'Quick check'}
            className="dot"
            data-done={i < idx}
            onClick={() => go(i)}
          />
        ))}
      </div>
      {card ? (
        <article
          key={idx}
          className="lcard card card--lg"
          data-kind={card.kind}
          aria-live="polite"
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            if (startX.current === null) return
            const dx = e.clientX - startX.current
            startX.current = null
            if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1))
          }}
        >
          <Chip tone={KIND[card.kind].tone}>{KIND[card.kind].label}</Chip>
          <h2>{card.title}</h2>
          <Prose text={card.body} />
        </article>
      ) : (
        end
      )}
      <nav className="lesson__nav" aria-label="Lesson navigation">
        <Button variant="secondary" onClick={() => go(idx - 1)} disabled={idx === 0}>
          ← Back
        </Button>
        <span className="lesson__count">
          {Math.min(idx + 1, total)} / {total}
        </span>
        {idx < total - 1 && <Button onClick={() => go(idx + 1)}>Next →</Button>}
      </nav>
    </div>
  )
}
