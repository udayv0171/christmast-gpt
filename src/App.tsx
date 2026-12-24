import { useState } from 'react'
import ChristmasEnvironment from "./environment/ChristmasEnvironment"
import WishCard, { type Wish } from './components/WishCard'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Greeting from './components/Greeting'
import Composer from './components/Composer'
import './styles/globals.css'

export default function App() {
  const [isChristmasMode, setIsChristmasMode] = useState(false)

  const [wish, setWish] = useState<Wish | null>(null)
  const [draft, setDraft] = useState('')

  function submit() {
    if (!isChristmasMode || wish || !draft.trim() || draft.length > 300) return
    setWish({
      text: draft,
      number: String(100000 + Math.floor(Math.random() * 900000)),
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      }).toUpperCase(),
    })
    setDraft('')
  }

  return (
    <>
      <Sidebar />
      <main>
        {isChristmasMode && <ChristmasEnvironment />}
        <Header
          isChristmasMode={isChristmasMode}
          onToggle={() => {
            setWish(null)
            setIsChristmasMode(active => !active)
          }}
        />
        <div className="home" inert={!!wish}>
          <Greeting isChristmasMode={isChristmasMode} />
          <Composer
            value={draft}
            onChange={setDraft}
            onSubmit={isChristmasMode ? submit : undefined}
            placeholder={isChristmasMode ? 'This Christmas, I wish for...' : 'Ask ChatGPT'}
          />
        </div>
        {wish && <WishCard wish={wish} onDismiss={() => setWish(null)} />}
      </main>
    </>
  )
}
