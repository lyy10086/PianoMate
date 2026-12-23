import { useEffect, useRef, useState } from 'react'
import type { PianoEventHandler } from '../domain/input'

// C 调单声部练习片段，短横线将前一个音延长一拍。
const pieces = [
  ['小星星','1155665-4433221-5544332-5544332-1155665-4433221-'],
  ['欢乐颂','3345543211233-2-3345543211232-1-'],
  ['玛丽有只小羊羔','3212333-222-355-3212333322321---'],
  ['两只老虎','12311231345-345-565431565431151-151-'],
  ['铃儿响叮当','333-333-35123---4444433332232-5-'],
  ['划小船','1-1-123-32345---5553331115554321---'],
  ['伦敦桥','5654345-234-345-5654345-2531---'],
  ['热十字面包','321-321-11112222321-'],
  ['轻轻划桨','12345432-12345431-'],
  ['清晨音阶','12345678-87654321-'],
  ['跳房子','1324354657688-1-'],
  ['和弦小径','1358531-2468642-1358531-'],
  ['雨滴','35352321-46463531-'],
  ['晚风','5653212-3432121-'],
  ['八度回声','1818585363621---'],
  ['星光练习','13565321-24675432-1358531-'],
].map(([title, score]) => ({title, beats: score.match(/[1-8]-*/g)!}))

const midi = [0,60,62,64,65,67,69,71,72]

// 每个延音符也占一拍。跨小节时保持同一音符的播放索引。
function formatScore(beats: string[]) {
  let position = 0
  return beats.map(beat => Array.from(beat, symbol => {
    const bar = position > 0 && position % 4 === 0
    position++
    return { bar, symbol: symbol.replace('8', '1̇') }
  }))
}

export default function Songbook({emit, unlock}: {emit: PianoEventHandler, unlock: () => void}) {
  const [index, select] = useState(0)
  const [cursor, step] = useState(-1)
  const [playing, play] = useState(false)
  const piece = pieces[index]
  const strip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing) return
    let i = 0
    let active = 0
    let timer = 0
    let deadline = performance.now()
    function off() {
      if (active) emit({source:'playback',note:active,velocity:0,eventType:'note-off',timestamp:performance.now()})
      active = 0
    }
    function tick() {
      if (i === piece.beats.length) {
        play(false)
        step(-1)
        return
      }
      const beat = piece.beats[i]
      step(i)
      const row = strip.current
      const cell = row?.children[i] as HTMLElement | undefined
      if (row && cell) row.scrollLeft = cell.offsetLeft - row.clientWidth / 2
      active = midi[Number(beat[0])]
      emit({source:'playback',note:active,velocity:0.78,eventType:'note-on',timestamp:performance.now()})
      deadline += beat.length * 480
      i++
      timer = window.setTimeout(() => {
        off()
        timer = window.setTimeout(tick, Math.max(0, deadline - performance.now()))
      }, Math.max(0, deadline - performance.now() - 70))
    }
    function stop() { play(false); step(-1) }
    tick()
    window.addEventListener('blur',stop)
    document.addEventListener('visibilitychange',stop)
    return () => {
      window.clearTimeout(timer)
      off()
      window.removeEventListener('blur',stop)
      document.removeEventListener('visibilitychange',stop)
    }
  }, [playing, piece, emit])

  return <section className="songs">
    <select aria-label="练习曲" value={index} onChange={e => {
      play(false); step(-1); select(+e.target.value); e.target.blur()
      if (strip.current) strip.current.scrollLeft = 0
    }}>
      {pieces.map((p,i) => <option key={p.title} value={i}>{p.title}</option>)}
    </select>
    <button onClick={() => { unlock(); step(-1); play(!playing) }}>{playing ? '停止' : '▶ 示范'}</button>
    <div ref={strip} className="beats">
      {formatScore(piece.beats).map((parts, i) => (
        <span key={i} aria-current={cursor === i}>
          {parts.map(({bar, symbol}, j) => (
            <b key={j}>{bar && <i aria-hidden="true">|</i>}{symbol}</b>
          ))}
        </span>
      ))}
    </div>
  </section>
}
