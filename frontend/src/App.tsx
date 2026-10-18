import { useEffect, useState } from 'react'
import { checkHealth } from './services/api'
import BubbleSortLesson from './features/bubble-sort/BubbleSortLesson'
import AlgorithmLesson from './features/algorithms/AlgorithmLesson'
import AssistantPage from './features/assistant/AssistantPage'

type Connection = 'checking' | 'connected' | 'unavailable'

export default function App() {
  const [assistantOpen, setAssistantOpen] = useState(() => window.location.hash === '#assistant')
  const [connection, setConnection] = useState<Connection>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const navigate = () => setAssistantOpen(window.location.hash === '#assistant')
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (!assistantOpen && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [assistantOpen])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), 5000)

    checkHealth(controller.signal)
      .then(() => { if (active) setConnection('connected') })
      .catch(() => { if (active) setConnection('unavailable') })
      .finally(() => window.clearTimeout(timeout))

    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  const status = {
    checking: 'Checking backend…',
    connected: 'Backend connected',
    unavailable: 'Backend unavailable',
  }[connection]

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#" aria-label="AlgoMentor AI home">
          <span className="brand-icon" aria-hidden="true">a<span>m</span></span>
          AlgoMentor <span className="ai-label">AI</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#algorithm-lessons">Algorithms</a>
          <a href="#assistant" aria-current={assistantOpen ? 'page' : undefined}>C++ AI Assistant</a>
        </nav>
        <span className="phase-label">Three interactive lessons</span>
      </header>

      <main id="main" className="container">
        <div hidden={assistantOpen}>
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <p className="eyebrow"><span aria-hidden="true">✦</span> YOUR NEXT CHAPTER IN C++</p>
            <h1 id="hero-title">Build intuition.<br />Write <span>better code.</span></h1>
            <p className="hero-copy">A clearer path to data structures and algorithms. Explore the ideas behind the code, one thoughtful step at a time.</p>
            <a className="primary-link" href="#workspace">Explore your workspace <span aria-hidden="true">↗</span></a>
            <p className="hero-note">Made for curious minds. Built around C++.</p>
          </div>
          <aside className="intro-card" aria-label="Our approach to learning">
            <div className="card-topline"><span className="mini-label">THE LEARNING LOOP</span><span aria-hidden="true">↗</span></div>
            <ol className="learning-loop">
              <li><span className="step-number">01</span><div><strong>Understand the idea</strong><p>Start with the why behind each algorithm.</p></div></li>
              <li><span className="step-number">02</span><div><strong>Connect it to C++</strong><p>Turn concepts into readable, deliberate code.</p></div></li>
              <li><span className="step-number">03</span><div><strong>Keep improving</strong><p>Ask questions. Find patterns. Build confidence.</p></div></li>
            </ol>
            <div className="card-footer"><span aria-hidden="true">{ '< / >' }</span> Small steps. Strong foundations.</div>
          </aside>
        </section>

        <section id="workspace" className="workspace" aria-labelledby="workspace-title">
          <div className="section-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h2 id="workspace-title">Two ways to grow.</h2></div><p>Explore sorting and searching, step by step.</p></div>
          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-top"><span className="feature-icon" aria-hidden="true">[ ]</span><span className="badge">Three lessons available</span></div>
              <h3>See algorithms take shape.</h3>
              <p>Explore Bubble Sort, Selection Sort, and Binary Search with playback controls, C++ highlighting, and complexity insights.</p>
              <a className="feature-label" href="#algorithms">Open Bubble Sort lesson <span aria-hidden="true">↗</span></a>
              <a className="feature-label" href="#selection-sort">Open Selection Sort lesson <span aria-hidden="true">↗</span></a>
              <a className="feature-label" href="#binary-search">Open Binary Search lesson <span aria-hidden="true">↗</span></a>
            </article>
            <article className="feature-card">
              <div className="feature-top"><span className="feature-icon purple" aria-hidden="true">C++</span><span className="badge">Demo available</span></div>
              <h3>Make sense of your C++.</h3>
              <p>Submit C++ for explanations, debugging guidance, or improvements. Offline demo responses are clearly labeled.</p>
              <a className="feature-label" href="#assistant">Open C++ AI Assistant <span aria-hidden="true">↗</span></a>
            </article>
          </div>
        </section>

        <nav id="algorithm-lessons" className="algorithm-links" aria-label="Algorithm lessons">
          <a href="#algorithms">Bubble Sort</a><a href="#selection-sort">Selection Sort</a><a href="#binary-search">Binary Search</a>
        </nav>
        <BubbleSortLesson />
        <AlgorithmLesson algorithm="selection" />
        <AlgorithmLesson algorithm="binary" />
        </div>
        {assistantOpen && <AssistantPage />}

        <section className="connection-panel" aria-label="Backend connection">
          <div><p className={`connection-status ${connection}`} role="status" aria-live="polite"><span className="status-dot" aria-hidden="true" />{status}</p>
          <p className="connection-help">{connection === 'connected' ? 'Your workspace can reach the API.' : connection === 'checking' ? 'Contacting the local API.' : 'Start the backend on port 8000, then check again.'}</p></div>
          <button type="button" disabled={connection === 'checking'} onClick={() => { setConnection('checking'); setAttempt(value => value + 1) }}>Check connection <span aria-hidden="true">↻</span></button>
        </section>
      </main>
      <footer className="site-footer"><span>AlgoMentor AI</span><span>A little understanding goes a long way.</span></footer>
    </>
  )
}
