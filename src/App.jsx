import { useState } from 'react'
import Home from './pages/Home'
import DeckView from './pages/DeckView'
import StudyMode from './pages/StudyMode'

export default function App() {
  const [view, setView] = useState('home')
  const [selectedDeck, setSelectedDeck] = useState(null)

  function goHome() {
    setView('home')
    setSelectedDeck(null)
  }

  function openDeck(deck) {
    setSelectedDeck(deck)
    setView('deck')
  }

  function openStudy(deck) {
    setSelectedDeck(deck)
    setView('study')
  }

  if (view === 'study' && selectedDeck) {
    return <StudyMode deck={selectedDeck} onBack={() => openDeck(selectedDeck)} />
  }
  if (view === 'deck' && selectedDeck) {
    return (
      <DeckView
        deck={selectedDeck}
        onBack={goHome}
        onStudy={() => openStudy(selectedDeck)}
      />
    )
  }
  return <Home onOpenDeck={openDeck} />
}
