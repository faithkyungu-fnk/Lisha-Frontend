import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function BackButton() {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  if (pathname === '/') return null

  // "default" is the first page of a visit, so there is nothing to go back to.
  return (
    <button type="button" className="back-button" onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}>
      <ArrowLeft size={16} aria-hidden="true" /> Back
    </button>
  )
}
