import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/gabarito'
import '@fontsource-variable/source-sans-3'
import '@fontsource-variable/source-serif-4'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter>)
