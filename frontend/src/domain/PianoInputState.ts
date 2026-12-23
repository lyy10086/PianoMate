import type { PianoEvent } from './PianoEvent'

export class PianoInputState {
  private sourcesByNote = new Map<number, Set<string>>()

  handle(event: PianoEvent): 'start' | 'stop' | null {
    const source = event.pointerId === undefined ? event.source : 'pointer-' + event.pointerId
    const sources = this.sourcesByNote.get(event.note)

    if (event.eventType === 'note-on') {
      if (sources?.has(source)) return null

      if (sources) {
        sources.add(source)
        return null
      }

      this.sourcesByNote.set(event.note, new Set([source]))
      return 'start'
    }

    if (!sources?.delete(source)) return null
    if (sources.size > 0) return null

    this.sourcesByNote.delete(event.note)
    return 'stop'
  }

  getPressedNotes(): ReadonlySet<number> {
    return new Set(this.sourcesByNote.keys())
  }

  clear(): void {
    this.sourcesByNote.clear()
  }
}