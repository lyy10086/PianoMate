export type PianoEventType = 'note-on' | 'note-off'

export type InputSource = 'playback' | 'pointer' | 'keyboard' | 'midi'

export type PianoEvent = {
  pointerId?: number
  note: number
  velocity: number
  timestamp: number
  eventType: PianoEventType
  source: InputSource
}