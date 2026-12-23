const degrees = ['1', '♯1', '2', '♯2', '3', '4', '♯4', '5', '♯5', '6', '♯6', '7']

export default function NumberLabel({ midi }: { midi: number }) {
  // 以中央 C 为中音 1，每相差一个八度增加一个上点或下点。
  const octave = Math.floor((midi - 60) / 12)
  return (
    <svg className="number-label" viewBox="0 0 24 44" aria-hidden="true">
      <text x="12" y="27" textAnchor="middle">{degrees[midi % 12]}</text>
      {Array.from({ length: Math.abs(octave) }, (_, index) => (
        <circle key={index} cx="12" cy={octave > 0 ? 13 - index * 3.5 : 31 + index * 3.5} r="1.25" />
      ))}
    </svg>
  )
}
