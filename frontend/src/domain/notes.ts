const pitchNames = [
    'C', 'C#', 'D', 'D#', 'E', 'F',
    'F#', 'G', 'G#', 'A', 'A#', 'B',
  ]
  
  export type KeyGroup = {
    white: string
    black?: string
  }
  
  export const noteNumbers: Record<string, number> = {}
  export const pianoKeyGroups: KeyGroup[] = []
  
  for (let midi = 21; midi <= 108; midi += 1) {
    const pitch = pitchNames[midi % 12]
    const octave = Math.floor(midi / 12) - 1
    const name = `${pitch}${octave}`
  
    noteNumbers[name] = midi
  
    if (pitch.includes('#')) {
      const previousGroup = pianoKeyGroups[pianoKeyGroups.length - 1]
      previousGroup.black = name
    } else {
      pianoKeyGroups.push({ white: name })
    }
  }