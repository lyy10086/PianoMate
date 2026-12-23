export const keyboardMapping: Readonly<Record<string, number>> = {
    KeyA: 60,
    KeyW: 61,
    KeyS: 62,
    KeyE: 63,
    KeyD: 64,
    KeyF: 65,
    KeyT: 66,
    KeyG: 67,
    KeyY: 68,
    KeyH: 69,
    KeyU: 70,
    KeyJ: 71,
    KeyK: 72,
  }
export function shortcutFor(midi: number, offset: number) {
  const base = midi - offset * 12
  return Object.entries(keyboardMapping).find(([, note]) => note === base)?.[0].slice(3)
}
