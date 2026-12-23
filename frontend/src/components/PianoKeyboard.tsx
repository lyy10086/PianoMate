import { useRef, type PointerEvent } from 'react'
import { shortcutFor, type Layout } from '../input/keyboardMapping'
import BlackKey from './BlackKey'
import PianoKey from './PianoKey'
import type { PianoEvent } from '../domain/PianoEvent'
import { noteNumbers, pianoKeyGroups } from '../domain/notes'

type PianoKeyboardProps = {
  onPianoEvent: (event: PianoEvent) => void
  layout: Layout
  centerOffset: number
  octaveOffset: number
  showNotation: boolean
  keyboardSize: number
  pressedNotes: ReadonlySet<number>
}

function PianoKeyboard({
  onPianoEvent,
  layout,
  centerOffset,
  pressedNotes,
  octaveOffset,
  keyboardSize,
  showNotation,
}: PianoKeyboardProps) {
  const anchor = layout === 'fourRows' && keyboardSize === 49 ? 72 : 60
  const start = keyboardSize === 88 ? 21 : Math.max(24, Math.min(108 - keyboardSize + 1,
    anchor + centerOffset * 12 - Math.floor((keyboardSize - 1) / 24) * 12))
  const end = start + keyboardSize - 1
  const visibleGroups = pianoKeyGroups.filter(({white}) => noteNumbers[white] >= start && noteNumbers[white] <= end)
  const touches = useRef(new Map<number, number>())

  function move(e: PointerEvent<HTMLDivElement>, release = false) {
    const id = e.pointerId
    const old = touches.current.get(id)
    const key = release ? null : document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-midi]')
    const note = key ? Number(key.dataset.midi) : undefined
    if (old === note) return
    const shared = { source: 'pointer' as const, pointerId: id, timestamp: performance.now() }
    touches.current.delete(id)
    if (old !== undefined) onPianoEvent({...shared, note: old, velocity: 0, eventType: 'note-off'})
    if (note !== undefined) {
      touches.current.set(id, note)
      const pressure = e.pointerType === 'pen' && e.pressure ? Math.max(.45, e.pressure) : 1
      onPianoEvent({...shared, note, velocity: pressure, eventType: 'note-on'})
    }
  }

  return (
    <div
      className={keyboardSize <= 49 ? "piano-keyboard compact" : "piano-keyboard"}
      onPointerDown={e => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e) }}
      onPointerUp={e => move(e, true)}
      onPointerCancel={e => move(e, true)}
      onLostPointerCapture={e => move(e, true)}
      role="group"
      aria-label={keyboardSize + ' 键钢琴'}
    >
      {visibleGroups.map(({ white, black }) => (
        <div className="key-group" key={white}>
          <PianoKey
            showNotation={showNotation}
            note={white} shortcut={shortcutFor(noteNumbers[white], octaveOffset, layout)}
            isPressed={pressedNotes.has(noteNumbers[white])}
          />
          {black && noteNumbers[black] <= end && (
            <BlackKey
              showNotation={showNotation}
              note={black} shortcut={shortcutFor(noteNumbers[black], octaveOffset, layout)}
              isPressed={pressedNotes.has(noteNumbers[black])}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default PianoKeyboard
