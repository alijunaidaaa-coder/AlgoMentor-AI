import Mascot from '../ui/Mascot'

export default function HomeView() {
  return (
    <div className="home">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy-block">
          <p className="eyebrow">C++ data structures and algorithms</p>
          <h1 id="home-title" tabIndex={-1}>See the step before you write the line.</h1>
          <p className="lede">AlgoMentor AI is an interactive C++ data-structures-and-algorithms learning workspace with step-by-step visualizers and an AI code assistant.</p>
          <div className="hero-actions">
            <a className="btn-primary" href="#algorithms">Start learning</a>
            <a className="btn-secondary" href="#assistant">Try the AI Assistant</a>
          </div>
        </div>
        <div className="hero-stage">
          <div className="hero-bars" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i />
          </div>
          <div className="hero-mascot">
            <Mascot />
            <p>Algo keeps you company between swaps.</p>
          </div>
        </div>
      </section>

      <section id="algorithm-lessons" className="home-section" aria-labelledby="lessons-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Algorithm visualizers</p>
            <h2 id="lessons-heading">Step playback, C++ line highlighting, and complexity insights.</h2>
          </div>
        </div>
        <div className="card-grid">
          <article className="home-card">
            <p className="meta-pill">O(n²) · stable</p>
            <h3>Bubble Sort</h3>
            <p>Compare neighbors and watch each pass lock the next largest value into place, with an early exit when a pass makes no swaps.</p>
            <a href="#algorithms">Open Bubble Sort</a>
          </article>
          <article className="home-card">
            <p className="meta-pill">O(n²) · in place</p>
            <h3>Selection Sort</h3>
            <p>Scan the unsorted region for the minimum, then swap it into the growing sorted prefix.</p>
            <a href="#selection-sort">Open Selection Sort</a>
          </article>
          <article className="home-card">
            <p className="meta-pill">O(log n) · sorted input</p>
            <h3>Binary Search</h3>
            <p>Keep low, mid, and high in view while half of the remaining range is discarded on every probe.</p>
            <a href="#binary-search">Open Binary Search</a>
          </article>
          <article className="home-card">
            <p className="meta-pill">Same input · two sorts</p>
            <h3>Compare</h3>
            <p>Run Bubble Sort and Selection Sort together. One control scrubs both, and the stats show where their work diverges.</p>
            <a href="#compare">Open Compare</a>
          </article>
        </div>
      </section>

      <section className="home-section" aria-labelledby="assistant-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">C++ AI Assistant</p>
            <h2 id="assistant-heading">Explain, debug, or improve — Gemini-capable, with a clearly labeled offline demo mode.</h2>
          </div>
        </div>
        <article className="home-card assistant-blurb">
          <p>Submit C++ as text. It is reviewed, never compiled or run. Powered by Google Gemini when the backend is configured for it; otherwise it runs in a clearly labeled demo mode.</p>
          <a className="btn-secondary" href="#assistant">Open the AI Assistant</a>
        </article>
      </section>

      <section id="workspace" className="home-section" aria-labelledby="loop-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="loop-heading">The learning loop</h2>
          </div>
        </div>
        <ol className="learning-loop">
          <li><span className="step-number">01</span><div><strong>Understand the idea</strong><p>Start with the why behind each algorithm.</p></div></li>
          <li><span className="step-number">02</span><div><strong>Connect it to C++</strong><p>Turn concepts into readable, deliberate code.</p></div></li>
          <li><span className="step-number">03</span><div><strong>Keep improving</strong><p>Ask questions. Find patterns. Build confidence.</p></div></li>
        </ol>
        <p className="hackathon">Built for the Nebius x NVIDIA Global AI Hackathon</p>
      </section>
    </div>
  )
}
