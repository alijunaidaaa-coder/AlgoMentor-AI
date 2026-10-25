import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './styles.css'
import './styles/shell.css'
import './styles/home.css'
import './features/bubble-sort/bubbleSort.css'
import './features/algorithms/lessons.css'
import './features/assistant/assistant.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
