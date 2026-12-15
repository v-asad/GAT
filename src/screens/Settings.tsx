import { store, useStore } from '../core/store'
import { play } from '../fx/sound'
import { Card } from '../ui'
import './settings.css'

/** Settings. Grows into the full screen in v0.8.0. */
export function Settings() {
  const sound = useStore((s) => s.settings.sound)
  return (
    <div className="settings">
      <header className="screen-head">
        <h1>Settings</h1>
      </header>
      <Card className="set">
        <h2>Sound</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => {
              const on = e.target.checked
              store.set((s) => ({ ...s, settings: { ...s.settings, sound: on } }))
              if (on) play('coin')
            }}
          />
          <span>Chiptune sound effects</span>
        </label>
        <p className="set__help">
          Generated in the browser, no audio files. Off by default. Follows your device&apos;s
          silent switch where the browser supports it.
        </p>
      </Card>
    </div>
  )
}
