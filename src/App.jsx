import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './App.css'

function PagePlaceholder({ title }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>This page is being built.</p>
      <Link to="/">Return home</Link>
    </main>
  )
}

function Home() {
  return (
    <main>
      <h1>Lisha Agrovet</h1>
      <p>Your farm inputs, animal health services, and farmer training.</p>

      <nav aria-label="Main navigation">
        <Link to="/shop">Shop</Link>
        {' | '}
        <Link to="/services">Services</Link>
        {' | '}
        <Link to="/training">Training</Link>
        {' | '}
        <Link to="/contact">Contact</Link>
        {' | '}
        <Link to="/login">Sign in</Link>
      </nav>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<PagePlaceholder title="Shop" />} />
        <Route path="/services" element={<PagePlaceholder title="Services" />} />
        <Route path="/training" element={<PagePlaceholder title="Training" />} />
        <Route path="/contact" element={<PagePlaceholder title="Contact" />} />
        <Route path="/login" element={<PagePlaceholder title="Sign in" />} />
        <Route path="*" element={<PagePlaceholder title="Page not found" />} />
      </Routes>
    </BrowserRouter>
  )
}
