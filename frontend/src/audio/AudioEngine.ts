import { attackOffset, pianoSample, preloadPiano } from './pianoSamples'

type ActiveVoice = {
  source?: AudioScheduledSourceNode
  gain: GainNode
}

export class AudioEngine {
  private context: AudioContext | null = null
  private activeVoices = new Map<number, ActiveVoice>()
  private masterGain: GainNode | null = null
  private compressor: DynamicsCompressorNode | null = null
  private pedal = false
  private sustained = new Set<number>()
  private volume = 0.7

  preload(): void { preloadPiano() }

  private getContext(): AudioContext {
      if (!this.context) {
        this.context = new AudioContext({ latencyHint: 'interactive' })

        this.masterGain = this.context.createGain()
        this.compressor = this.context.createDynamicsCompressor()

        this.masterGain.gain.value = this.volume

        this.compressor.threshold.value = -12
        this.compressor.knee.value = 12
        this.compressor.ratio.value = 6
        this.compressor.attack.value = 0.003
        this.compressor.release.value = 0.25

        this.masterGain.connect(this.compressor)
        this.compressor.connect(this.context.destination)
      }

      return this.context
    }

    setVolume(value: number): void {
      this.volume = Math.max(0, Math.min(1, value))

      if (this.masterGain && this.context) {
        this.masterGain.gain.setTargetAtTime(
          this.volume,
          this.context.currentTime,
          0.015,
        )
      }
    }

  noteOn(note: number, velocity: number): void {
    const context = this.getContext()

    if (context.state === 'suspended') {
      void context.resume()
    }

    this.releaseVoice(note)

    this.preload()
    const voice: ActiveVoice = { gain: context.createGain() }
    this.activeVoices.set(note, voice)
    const { buffer, rate } = pianoSample(note)

    void Promise.resolve(buffer).then(sample => {
      if (this.activeVoices.get(note) !== voice) return
      const now = context.currentTime
      const level = Math.sqrt(Math.min(1, Math.max(0, velocity))) * 1.45
      let source: AudioScheduledSourceNode
      if (sample) {
        const player = context.createBufferSource()
        player.buffer = sample
        player.playbackRate.value = rate
        source = player
        voice.gain.gain.value = level
      } else {
        const fallback = context.createOscillator()
        fallback.frequency.value = 440 * 2 ** ((note - 69) / 12)
        source = fallback
        voice.gain.gain.value = level * 0.25
      }

      voice.source = source
      source.connect(voice.gain)
      if (this.masterGain) voice.gain.connect(this.masterGain)
      source.onended = () => {
        source.disconnect()
        voice.gain.disconnect()
        if (this.activeVoices.get(note) === voice) this.activeVoices.delete(note)
      }
      if (sample && source instanceof AudioBufferSourceNode) source.start(now, attackOffset(sample))
      else source.start(now)
    })
  }

  unlock() {
    void this.getContext().resume()
  }

  setSustain(down: boolean) {
    this.pedal = down
    if (!down) {
      for (const note of this.sustained) this.releaseVoice(note)
    }
  }

  noteOff(note: number) {
    if (this.pedal && this.activeVoices.has(note)) this.sustained.add(note)
    else this.releaseVoice(note)
  }

  private releaseVoice(note: number) {
    this.sustained.delete(note)
    const voice = this.activeVoices.get(note)
    if (!voice || !this.context) return
    this.activeVoices.delete(note)
    if (!voice.source) return

    const now = this.context.currentTime
    voice.gain.gain.setTargetAtTime(0, now, 0.065)
    voice.source.stop(now + 0.4)
  }

  allNotesOff(): void {
    this.setSustain(false)
    for (const note of this.activeVoices.keys()) {
      this.releaseVoice(note)
    }
  }

  dispose(): void {
      this.allNotesOff()

      this.masterGain?.disconnect()
      this.compressor?.disconnect()

      this.masterGain = null
      this.compressor = null

      if (this.context) {
        void this.context.close()
        this.context = null
      }
    }
}