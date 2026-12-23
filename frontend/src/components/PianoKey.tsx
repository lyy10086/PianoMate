import NumberLabel from './NumberLabel'
import { noteNumbers } from '../domain/notes'


type PianoKeyProps = {
    shortcut?: string | undefined
  showNotation: boolean
  note: string
    isPressed: boolean

  }

function PianoKey({note, showNotation, shortcut, isPressed}: PianoKeyProps){
    const noteNumber = noteNumbers[note]
  return (
    <button
        data-midi={noteNumber} type="button" aria-label={note} title={note}
        className={`piano-key${isPressed ? ' is-pressed' : ''}`}
        onMouseDown={(event) => event.preventDefault()}
        >
            {note.startsWith('C') && <span>{note}</span>}
          {showNotation && <NumberLabel midi={noteNumber} />}
      {shortcut && <kbd className="key-shortcut">{shortcut}</kbd>}
    </button>
    )
}

export default PianoKey