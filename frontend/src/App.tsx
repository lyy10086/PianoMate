import { octaveKeys, type Layout } from './input/keyboardMapping'
import Songbook from './components/Songbook'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioEngine } from './audio/AudioEngine'
import { KeyboardAdapter } from './input/KeyboardAdapter'
import PianoKeyboard from './components/PianoKeyboard'
import type { PianoEvent } from './domain/PianoEvent'
import { PianoInputState } from './domain/PianoInputState'
import './App.css'

function App() {
  const [audioEngine] = useState(() => new AudioEngine())
  const [inputState] = useState(() => new PianoInputState())
  const [pressedNotes, setPressedNotes] =
    useState<ReadonlySet<number>>(() => new Set())
  const [keyboardSize, setKeyboardSize] = useState(() => innerWidth < 600 ? 13 : 37)
  const [layout, setLayout] = useState<Layout>('extended')
  const [downKey, upKey] = octaveKeys.labels
  const adapter = useRef<KeyboardAdapter | null>(null)
  function chooseLayout(next: Layout) {
    if (adapter.current) adapter.current.layout = next
    setLayout(next)
    setKeyboardSize({ stacked: 25, extended: 37, fourRows: 49 }[next])
  }

  const [songs, setSongs] = useState(false)
  const [wide, setWide] = useState(false)
  const [pedal, setPedal] = useState(false)
  const pedalSources = useRef(new Set<string>())
  const [strength, setStrength] = useState(100)
  const force = useRef(1)

  const changePedal = useCallback((source: string, down: boolean) => {
    const held = pedalSources.current
    if (down) held.add(source)
    else held.delete(source)
    audioEngine.setSustain(held.size > 0)
    setPedal(held.size > 0)
  }, [audioEngine])

  async function landscape() {
    setWide(!wide)
    if (wide) {
      try { screen.orientation?.unlock?.() } catch { /* No native lock */ }
      if (document.fullscreenElement) await document.exitFullscreen()
      return
    }
    try {
      await document.documentElement.requestFullscreen?.()
      const orientation = screen.orientation as ScreenOrientation & {lock?: (mode: string) => Promise<void>}
      await orientation?.lock?.('landscape')
    } catch { /* CSS handles portrait browsers without orientation lock. */ }
  }
  const [octaveOffset, setOctaveOffset] = useState(0)
  const [showNotation, setShowNotation] = useState(false)
  const [volume, setVolume] = useState(70)

  const handlePianoEvent = useCallback(
    (event: PianoEvent) => {
      const action = inputState.handle(event)

      if (action === 'start') {
        audioEngine.noteOn(event.note, event.velocity * (event.source === 'playback' ? 1 : force.current))
      } else if (action === 'stop') {
        audioEngine.noteOff(event.note)
      }

      setPressedNotes(inputState.getPressedNotes())
    },
    [audioEngine, inputState],
  )

  useEffect(() => {
    const keyboardAdapter = new KeyboardAdapter(handlePianoEvent, offset => {
      setOctaveOffset(offset)
      if (offset <= -3 || offset === 3) setKeyboardSize(88)
    }, down => changePedal('space', down))

    function releaseAll() {
      pedalSources.current.clear()
      setPedal(false)
      inputState.clear()
      audioEngine.allNotesOff()
      setPressedNotes(new Set())
    }

    function handleVisibilityChange() {
      if (document.hidden) releaseAll()
    }

    audioEngine.preload()
    adapter.current = keyboardAdapter
    keyboardAdapter.start()
    window.addEventListener('blur', releaseAll)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      adapter.current = null
      keyboardAdapter.stop()
      window.removeEventListener('blur', releaseAll)
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      )
      inputState.clear()
      audioEngine.dispose()
    }
  }, [audioEngine, inputState, handlePianoEvent, changePedal])

  useEffect(() => {
    audioEngine.setVolume(volume / 100)
  }, [audioEngine, volume])

  return (
    <main onClick={e => { if (e.detail && e.target instanceof HTMLElement) e.target.closest("button")?.blur() }} className={wide ? "app landscape" : "app"}>
      <header className="app-header">
        <h1>PianoMate</h1>
        <button aria-pressed={songs} onClick={() => {
          if (!songs) setShowNotation(true)
          setSongs(!songs)
        }}>♫ 曲谱 · 16</button>
        <button aria-pressed={wide} onClick={landscape}>{wide ? '退出横屏' : '横屏'}</button>
      </header>
      {songs && <Songbook emit={handlePianoEvent} unlock={() => audioEngine.unlock()} />}
      <div className="piano-controls" onChange={e => { if (e.target instanceof HTMLSelectElement) e.target.blur() }}>
        <label className="keyboard-size-control">
          键盘范围
          <select value={keyboardSize}
            onChange={event => {
              const size = Number(event.target.value)
              if (size === 49) chooseLayout('fourRows')
              else if (size === 37) chooseLayout('extended')
              else setKeyboardSize(size)
            }}>
            {[13,25,37,49,61,88].map(size =>
              <option key={size} value={size}>{size} 键</option>)}
          </select>
        </label>
        <label className="keyboard-size-control">
          指法
          <select value={layout} onChange={event => chooseLayout(event.target.value as Layout)}>
            <option value="stacked">双排 · 25 音</option>
            <option value="extended">一排一八度 · 37 音</option>
            <option value="fourRows">数字行 · 49 音</option>
          </select>
        </label>
        <button
          type="button"
          role="switch"
          aria-checked={showNotation}
          className="notation-switch"
          onClick={() => setShowNotation(value => !value)}
        >
          简谱 · 1=C
        </button>
        <div className="octave-status">
          <kbd>{downKey}</kbd> 降八度 · <kbd>{upKey}</kbd> 升八度
          <output> {octaveOffset > 0 ? '+' : ''}{octaveOffset}</output>
        </div>
        <button aria-pressed={pedal} onClick={e => {
          changePedal('button', !pedalSources.current.has('button'))
          e.currentTarget.blur()
        }}>延音 {pedal ? '开' : '关'}</button>
        <label>力度 <select value={strength} onChange={e => {
          force.current = +e.target.value / 100
          setStrength(+e.target.value)
        }}>
          <option value="50">轻柔</option><option value="80">标准</option><option value="100">明亮</option>
        </select></label>
        <label className="volume-control">
          <span>音量</span>

          <input
            type="range" onPointerUp={e => e.currentTarget.blur()}
            min={0}
            max={100}
            step={1}
            value={volume}
            onChange={(event) => {
              setVolume(Number(event.target.value))
            }}
          />

          <span className="volume-value">
            {volume}%
          </span>
        </label>
      </div>
      {layout !== 'stacked' && (
        <div className="shift-guide">
          左 Shift 降半音 · 右 Shift 升半音 · ♯A = 右 Shift + A
        </div>
      )}
      <section className="piano-container">
        <PianoKeyboard
          showNotation={showNotation}
          layout={layout}
          centerOffset={songs ? 0 : octaveOffset}
          octaveOffset={octaveOffset}
          keyboardSize={keyboardSize}
          onPianoEvent={handlePianoEvent}
          pressedNotes={pressedNotes}
        />
      </section>
      <footer><a href={import.meta.env.BASE_URL + 'piano/CREDITS.txt'} target="_blank" rel="noreferrer">Salamander Grand Piano · Alexander Holm · CC BY 3.0</a></footer>
    </main>
  )
}

export default App