import { keyboardMapping } from './keyboardMapping'
import type { PianoEventHandler } from '../domain/input'

export class KeyboardAdapter {
  private pressedKeys = new Map<string, number>()
  private onPianoEvent: PianoEventHandler

  private octaveOffset = 0
  private onOctaveChange: (offset: number) => void

  private space = false
  private onPedal: (down: boolean) => void

  constructor(onPianoEvent: PianoEventHandler, onOctaveChange: (offset: number) => void, onPedal: (down: boolean) => void) {
    this.onPedal = onPedal
    this.onOctaveChange = onOctaveChange
    this.onPianoEvent = onPianoEvent
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.altKey || event.metaKey) return

    if (event.code === 'Space' && !event.isComposing &&
        !(event.target instanceof HTMLElement && event.target.closest('input,select,textarea,button,[contenteditable]'))) {
      event.preventDefault()
      if (!this.space) this.onPedal(true)
      this.space = true
      return
    }

    if (event.repeat || this.pressedKeys.has(event.code)) return

    if (event.isComposing || event.shiftKey) return
    if (event.target instanceof HTMLElement &&
        event.target.closest('input, textarea, select, [contenteditable="true"]')) return

    if (event.code === 'KeyL' || event.code === 'Semicolon') {
      event.preventDefault()
      const delta = event.code === 'KeyL' ? -1 : 1
      const next = Math.max(-4, Math.min(3, this.octaveOffset + delta))
      if (next === this.octaveOffset) return
      this.releaseAll()
      this.octaveOffset = next
      this.onOctaveChange(next)
      return
    }

    const base = keyboardMapping[event.code]
    if (base === undefined) return
    const note = base + 12 * this.octaveOffset
    if (note < 21 || note > 108) return
    event.preventDefault()

    this.pressedKeys.set(event.code, note)

    this.onPianoEvent({
      note,
      velocity: 0.8,
      timestamp: performance.now(),
      eventType: 'note-on',
      source: 'keyboard',
    })
  }

  private handleKeyUp = (event: KeyboardEvent): void => {
    if (event.code === 'Space' && this.space) {
      this.space = false
      this.onPedal(false)
      return
    }
    const note = this.pressedKeys.get(event.code)

    if (note === undefined) return

    this.pressedKeys.delete(event.code)

    this.onPianoEvent({
      note,
      velocity: 0,
      timestamp: performance.now(),
      eventType: 'note-off',
      source: 'keyboard',
    })
  }

  private releaseAll = (): void => {
    if (this.space) this.onPedal(false)
    this.space = false
    for (const note of this.pressedKeys.values()) {
      this.onPianoEvent({
        note,
        velocity: 0,
        timestamp: performance.now(),
        eventType: 'note-off',
        source: 'keyboard',
      })
    }

    this.pressedKeys.clear()
  }

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.releaseAll()
    }
  }

  start(): void {
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('blur', this.releaseAll)

    document.addEventListener(
      'visibilitychange',
      this.handleVisibilityChange,
    )
  }

  stop(): void {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('blur', this.releaseAll)

    document.removeEventListener(
      'visibilitychange',
      this.handleVisibilityChange,
    )

    this.releaseAll()
  }
}