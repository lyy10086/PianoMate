type PianoKeyProps = {
    note: string
}

function PianoKey({note}: PianoKeyProps){
    return(
        <button type='button' className="piano-key">
            <span>{note}</span>
        </button>
    )
}

export default PianoKey