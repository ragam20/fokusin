import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import './app/style.css'
import { createRoot } from 'react-dom/client'
import { App } from './app/app'
createRoot(document.getElementById('root')!).render(<App />)
