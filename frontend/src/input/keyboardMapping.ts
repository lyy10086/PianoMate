// 两层均按半音排序。白键横向排列，黑键位于相邻白键的上一排。
const stacked = [
  'Z','S','X','D','C','V','G','B','H','N','J','M',
  'Q','2','W','3','E','R','5','T','6','Y','7','U','I',
]

export type Layout = 'stacked' | 'extended'

// 每一排从 C 开始，空位为使用 Shift 弹奏的黑键。
const extended = ['ZXCVBNM', 'ASDFGHJ', 'QWERTYU'].flatMap(row => [
  row[0], '', row[1], '', row[2], row[3], '', row[4], '', row[5], '', row[6],
]).concat('I')

export const octaveKeys = { down: 'KeyL', up: 'Semicolon', labels: ['L', ';'] }

function buildMapping(keys: string[]): Readonly<Record<string, number>> {
  return Object.fromEntries(keys.flatMap((label, index) => {
    if (!label) return []
    const code = (/^[0-9]$/.test(label) ? 'Digit' : 'Key') + label
    return [[code, 48 + index]]
  }))
}

export const mappings = { stacked: buildMapping(stacked), extended: buildMapping(extended) }

export function shortcutFor(midi: number, offset: number, layout: Layout): string | undefined {
  const keys = layout === 'stacked' ? stacked : extended
  const i = midi - 12 * offset - 48
  return keys[i] === '' ? '♯' + keys[i - 1] : keys[i]
}
