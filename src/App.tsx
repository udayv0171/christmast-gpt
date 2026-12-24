import { useState } from 'react'
import ChristmasEnvironment from "./environment/ChristmasEnvironment"
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Greeting from './components/Greeting'
import Composer from './components/Composer'
import './styles/globals.css'

export default function App() {
  const [isChristmasMode, setIsChristmasMode] = useState(false)

  return (
    <>
      <Sidebar />
      <main>
        {isChristmasMode && <ChristmasEnvironment />}
        <Header
          isChristmasMode={isChristmasMode}
          onToggle={() => setIsChristmasMode(active => !active)}
        />
        <div className="home">
          <Greeting isChristmasMode={isChristmasMode} />
          <Composer placeholder={isChristmasMode ? 'This Christmas, I wish for...' : 'Ask ChatGPT'} />
        </div>
      </main>
    </>
  )
}
