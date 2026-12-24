import { createRoot } from 'react-dom/client'
import '../src/styles/design-system.css'
import './spec.css'
import Spec from './Spec.jsx'

createRoot(document.getElementById('spec')).render(<Spec />)
