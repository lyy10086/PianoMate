import PianoKey from './PianoKey.tsx'

const whiteKeys = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']

function PianoKeyboard(){
    return(
        <div className='piano-keyboard' aria-label='虚拟钢琴键盘'>
            {whiteKeys.map((note) =>(<PianoKey key={note} note={note}/>))}
        </div>
    )
}

export default PianoKeyboard