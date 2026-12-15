import { STICKERS } from '../../core/stickers'
import { useStore } from '../../core/store'
import { StickerArt } from '../../pixel/StickerArt'
import './stickers.css'

/** The laptop lid: unlocked stickers slapped on at an angle, locked ones as hints. */
export function Stickers() {
  const got = useStore((s) => s.stickers)
  const n = STICKERS.filter((s) => got[s.id]).length
  return (
    <div>
      <header className="screen-head">
        <h1>Sticker board</h1>
        <p>
          {n} of {STICKERS.length} stickers on your laptop lid.
        </p>
      </header>
      <div className="lid">
        <div className="lid__logo" aria-hidden="true">
          ◆
        </div>
        <ul className="lid__grid">
          {STICKERS.map((st, i) => {
            const at = got[st.id]
            return (
              <li
                key={st.id}
                className="sticker"
                data-locked={!at}
                style={{ rotate: at ? `${((i * 37) % 17) - 8}deg` : '0deg' }}
              >
                <StickerArt sticker={st} locked={!at} />
                <span className="sticker__name">{at ? st.name : st.hint}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
