import NumberLabel from './NumberLabel'
import { noteNumbers } from '../domain/notes'


type BlackKeyProps = {
  shortcut?: string | undefined
  showNotation: boolean
  note: string
  isPressed: boolean

}

function BlackKey({ note, showNotation, shortcut, isPressed }: BlackKeyProps) {
  const noteNumber = noteNumbers[note]

  return (
    <button
      data-midi={noteNumber} type="button" aria-label={note} title={note}
      className={`black-key${isPressed ? ' is-pressed' : ''}`}
      onMouseDown={(event) => event.preventDefault()}
    >

      {showNotation && <NumberLabel midi={noteNumber} />}
      {shortcut && <kbd className="key-shortcut">{shortcut}</kbd>}
    </button>
  )
}

export default BlackKey