import type { MockResult } from '../../core/mock'

/**
 * Time per question as thin bars, coloured by result (pass/fail) with a legend and a hover
 * title on every bar. The slowest-10 list below it doubles as the table view.
 */
export function TimeChart({ items, avgMs }: { items: MockResult['items']; avgMs: number }) {
  const max = Math.max(1, ...items.map((x) => x.ms))
  const W = Math.max(320, items.length * 6)
  const H = 140
  const bw = W / items.length
  const avgY = H - (avgMs / max) * (H - 8)
  return (
    <figure className="tchart">
      <figcaption className="tchart__legend">
        <span data-k="right">✓ correct</span>
        <span data-k="wrong">✗ missed or blank</span>
        <span data-k="avg">avg {(avgMs / 1000).toFixed(0)}s</span>
      </figcaption>
      <div className="tchart__scroll">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height={H}
          preserveAspectRatio="none"
          role="img"
          aria-label={`Time per question. Average ${(avgMs / 1000).toFixed(0)} seconds; longest ${(max / 1000).toFixed(0)} seconds.`}
        >
          {items.map((x, i) => {
            const h = Math.max(2, (x.ms / max) * (H - 8))
            return (
              <rect
                key={x.qid}
                x={i * bw + 1}
                y={H - h}
                width={Math.max(1, bw - 2)}
                height={h}
                className={x.correct ? 'tbar tbar--right' : 'tbar tbar--wrong'}
              >
                <title>
                  Q{i + 1}: {(x.ms / 1000).toFixed(0)}s, {x.correct ? 'correct' : 'missed'}
                  {x.flagged ? ', flagged' : ''}
                </title>
              </rect>
            )
          })}
          <line x1="0" x2={W} y1={avgY} y2={avgY} className="tchart__avg" />
        </svg>
      </div>
    </figure>
  )
}
