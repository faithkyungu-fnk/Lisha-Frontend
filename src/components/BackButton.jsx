import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function BackButton() {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  if (pathname === '/') return null

  // "default" means this is the first page of the visit, so there is nothing to go back to.
  const goBack = () => (key === 'default' ? navigate('/') : navigate(-1))

  return (
    <button type="button" className="back-button" onClick={goBack}>
      <ArrowLeft size={16} aria-hidden="true" /> Back
    </button>
  )
}
