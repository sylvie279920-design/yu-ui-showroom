import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/noto-serif-sc/500.css'
import './styles/mimi-ji.css'
import MimiJi from './components/showcase/mimi-ji'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MimiJi photoBase={`${import.meta.env.BASE_URL}mimi-ji/`} />
  </StrictMode>,
)
