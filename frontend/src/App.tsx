import './App.css'
import PianoKeyboard from './components/PianoKeyboard'

function App(){
  return (
    <main className='app'>
      <header className='app-header'>
        <h1>PianoMate</h1>
        <p>让每一次练习都有进步</p>
        <section className='piano-container'>
          <PianoKeyboard/>
        </section>
      </header>
    </main>
  )
}

export default App