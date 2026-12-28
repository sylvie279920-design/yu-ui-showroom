import { createRoot } from 'react-dom/client'
import './styles/mimi-ji.css'
import MimiJi from './components/showcase/mimi-ji'

// Keep the sample photos in the file, never in the browser's storage quota.
const bundled = import.meta.glob<string>('/public/mimi-ji/*.jpg', {
  eager: true,
  import: 'default',
  query: '?inline',
})
const photos = Object.fromEntries(
  Object.entries(bundled).map(([file, url]) => [file.slice(file.lastIndexOf('/') + 1), url]),
)

document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href = photos['home.jpg']
createRoot(document.getElementById('root')!).render(<MimiJi photoBase={photos} />)
