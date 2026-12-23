const roots = ['A', 'C', 'Ds', 'Fs']
// Skip leading silence once per recording. Keep 2 ms before the first audible attack.
const attacks = new WeakMap<AudioBuffer, number>()
export function attackOffset(buffer: AudioBuffer) {
  const cached = attacks.get(buffer)
  if (cached !== undefined) return cached
  const data = buffer.getChannelData(0)
  let i = 0
  while (i < Math.min(data.length, buffer.sampleRate * .08) && Math.abs(data[i]) < .001) i++
  const offset = Math.max(0, i / buffer.sampleRate - .002)
  attacks.set(buffer, offset)
  return offset
}

const buffers = new Map<number, Promise<AudioBuffer | null>>()

export function pianoSample(note: number) {
  const root = Math.round(note / 3) * 3
  const rate = 2 ** ((note - root) / 12)
  return { buffer: buffers.get(root), rate }
}

export function preloadPiano() {
  if (buffers.size) return
  const decoder = new OfflineAudioContext(2, 1, 44100)
  for (let root = 21; root <= 108; root += 3) {
    const name = roots[((root - 21) / 3) % 4] + (Math.floor(root / 12) - 1)
    const url = import.meta.env.BASE_URL + 'piano/' + name + '.mp3'
    const buffer = fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(url)
        return response.arrayBuffer()
      })
      .then(bytes => decoder.decodeAudioData(bytes))
      .catch(error => {
        console.warn('钢琴采样加载失败', name, error)
        return null
      })
    buffers.set(root, buffer)
  }
}
